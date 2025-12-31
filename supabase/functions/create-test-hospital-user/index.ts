import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const email = 'test@hospital.com'
    const password = 'test123'

    console.log('Creating test hospital user...')

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
    const existingUser = existingUsers?.users?.find(u => u.email === email)

    let userId: string

    if (existingUser) {
      userId = existingUser.id
      console.log('User already exists:', userId)
    } else {
      // Create the user
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: 'Test Hospital Admin' }
      })

      if (authError) throw authError
      userId = authData.user.id
      console.log('Created user:', userId)
    }

    // Add hospital role
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .upsert({ user_id: userId, role: 'hospital' }, { onConflict: 'user_id,role' })

    if (roleError) {
      console.error('Role error:', roleError)
      throw roleError
    }
    console.log('Hospital role assigned')

    // Check if hospital profile exists, create/update if needed
    const { data: existingProfile } = await supabaseAdmin
      .from('hospital_profiles')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle()

    if (existingProfile) {
      // Update to approved status
      const { error: updateError } = await supabaseAdmin
        .from('hospital_profiles')
        .update({ approval_status: 'approved' })
        .eq('user_id', userId)

      if (updateError) throw updateError
      console.log('Hospital profile updated to approved')
    } else {
      // Create hospital profile
      const { error: profileError } = await supabaseAdmin
        .from('hospital_profiles')
        .insert({
          user_id: userId,
          hospital_name: 'Test General Hospital',
          registration_number: 'TEST-HOSP-001',
          email: email,
          phone: '+1-555-0200',
          address: '123 Medical Center Drive',
          city: 'New York',
          country: 'United States',
          departments: ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Pediatrics'],
          description: 'A test hospital for development and testing purposes',
          approval_status: 'approved'
        })

      if (profileError) {
        console.error('Profile error:', profileError)
        throw profileError
      }
      console.log('Hospital profile created')
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Test hospital user created successfully',
        credentials: { email, password }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error: unknown) {
    console.error('Error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
