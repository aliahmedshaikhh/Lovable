import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ExtractedMedicalData {
  diagnoses: string[];
  medications: Array<{
    name: string;
    dosage?: string;
    frequency?: string;
  }>;
  vitals: {
    bloodPressure?: string;
    heartRate?: string;
    temperature?: string;
    weight?: string;
    height?: string;
    oxygenSaturation?: string;
    respiratoryRate?: string;
  };
  labResults: Array<{
    test: string;
    value: string;
    unit?: string;
    normalRange?: string;
    status?: 'normal' | 'high' | 'low' | 'abnormal';
  }>;
  doctorName?: string;
  patientName?: string;
  date?: string;
  summary: string;
}

// Convert ArrayBuffer to base64 in chunks to avoid stack overflow
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageUrl, recordId, filePath } = await req.json();

    if (!imageUrl && !filePath) {
      return new Response(
        JSON.stringify({ error: 'Image URL or file path is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Parsing medical record: ${recordId}, image: ${imageUrl || filePath}`);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let imageBuffer: ArrayBuffer;
    let mimeType = 'image/jpeg';

    // If we have a file path, use Supabase admin client to download from private bucket
    if (filePath) {
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
        { auth: { autoRefreshToken: false, persistSession: false } }
      );

      console.log(`Downloading from private bucket: ${filePath}`);
      
      const { data, error } = await supabaseAdmin.storage
        .from('medical-records')
        .download(filePath);

      if (error) {
        console.error('Storage download error:', error);
        throw new Error(`Failed to download file: ${error.message}`);
      }

      imageBuffer = await data.arrayBuffer();
      mimeType = data.type || 'image/jpeg';
    } else {
      // Fallback to fetching from URL (for public URLs)
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch image: ${imageResponse.status}`);
      }
      
      imageBuffer = await imageResponse.arrayBuffer();
      mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';
    }
    
    const base64Image = arrayBufferToBase64(imageBuffer);

    console.log(`Image fetched, size: ${imageBuffer.byteLength} bytes, type: ${mimeType}`);

    // Call Gemini vision model for OCR and extraction
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are a medical document OCR and parsing assistant. Analyze medical documents (lab reports, prescriptions, clinical notes, imaging reports) and extract structured information.

Always return a valid JSON object with this exact structure:
{
  "diagnoses": ["array of diagnosed conditions"],
  "medications": [{"name": "med name", "dosage": "if specified", "frequency": "if specified"}],
  "vitals": {
    "bloodPressure": "if found",
    "heartRate": "if found", 
    "temperature": "if found",
    "weight": "if found",
    "height": "if found",
    "oxygenSaturation": "if found",
    "respiratoryRate": "if found"
  },
  "labResults": [{"test": "test name", "value": "result value", "unit": "unit", "normalRange": "range if shown", "status": "normal/high/low/abnormal"}],
  "doctorName": "if found",
  "patientName": "if found (first name only for privacy)",
  "date": "document date if found",
  "summary": "Brief 2-3 sentence patient-friendly summary of the key findings"
}

Guidelines:
- Extract ALL visible text and data points
- For lab results, determine if values are normal, high, or low based on reference ranges shown
- Be thorough but only include what's actually visible in the document
- If a field has no data, use null or empty array
- Keep the summary simple and understandable for patients`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Please analyze this medical document and extract all relevant medical information. Return ONLY the JSON object, no markdown formatting.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`
                }
              }
            ]
          }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'extract_medical_data',
              description: 'Extract structured medical data from a document',
              parameters: {
                type: 'object',
                properties: {
                  diagnoses: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'List of diagnosed conditions'
                  },
                  medications: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        dosage: { type: 'string' },
                        frequency: { type: 'string' }
                      },
                      required: ['name']
                    }
                  },
                  vitals: {
                    type: 'object',
                    properties: {
                      bloodPressure: { type: 'string' },
                      heartRate: { type: 'string' },
                      temperature: { type: 'string' },
                      weight: { type: 'string' },
                      height: { type: 'string' },
                      oxygenSaturation: { type: 'string' },
                      respiratoryRate: { type: 'string' }
                    }
                  },
                  labResults: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        test: { type: 'string' },
                        value: { type: 'string' },
                        unit: { type: 'string' },
                        normalRange: { type: 'string' },
                        status: { type: 'string', enum: ['normal', 'high', 'low', 'abnormal'] }
                      },
                      required: ['test', 'value']
                    }
                  },
                  doctorName: { type: 'string' },
                  patientName: { type: 'string' },
                  date: { type: 'string' },
                  summary: { type: 'string' }
                },
                required: ['diagnoses', 'medications', 'vitals', 'labResults', 'summary']
              }
            }
          }
        ],
        tool_choice: { type: 'function', function: { name: 'extract_medical_data' } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI usage limit reached. Please add credits to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    console.log('AI Response received');

    // Extract the tool call result
    const toolCall = aiResponse.choices?.[0]?.message?.tool_calls?.[0];
    let extractedData: ExtractedMedicalData;

    if (toolCall?.function?.arguments) {
      extractedData = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback: try to parse from content
      const content = aiResponse.choices?.[0]?.message?.content || '';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        extractedData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to extract structured data from AI response');
      }
    }

    console.log('Extracted medical data:', JSON.stringify(extractedData, null, 2));

    return new Response(
      JSON.stringify({ 
        success: true,
        recordId,
        extractedData 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error parsing medical record:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Failed to parse medical record' 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
