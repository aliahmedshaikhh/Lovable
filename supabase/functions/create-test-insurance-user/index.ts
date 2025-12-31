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

    const email = 'test@insurance.com'
    const password = 'test123'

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
        user_metadata: { full_name: 'Test Insurance User' }
      })

      if (authError) throw authError
      userId = authData.user.id
      console.log('Created user:', userId)
    }

    // Check if organization exists, create if not
    let orgId: string
    const { data: existingOrg } = await supabaseAdmin
      .from('insurance_organizations')
      .select('id')
      .eq('registration_number', 'TEST-INS-001')
      .maybeSingle()

    if (existingOrg) {
      orgId = existingOrg.id
    } else {
      const { data: newOrg, error: orgError } = await supabaseAdmin
        .from('insurance_organizations')
        .insert({
          organization_name: 'Test Insurance Company',
          registration_number: 'TEST-INS-001',
          country: 'United States',
          compliance_status: 'verified',
          email: 'contact@testinsurance.com',
          phone: '+1-555-0100'
        })
        .select('id')
        .single()

      if (orgError) throw orgError
      orgId = newOrg.id
    }

    // Add insurance role
    await supabaseAdmin
      .from('user_roles')
      .upsert({ user_id: userId, role: 'insurance' }, { onConflict: 'user_id,role' })

    // Add insurance user record
    const { error: insUserError } = await supabaseAdmin
      .from('insurance_users')
      .upsert({
        user_id: userId,
        organization_id: orgId,
        email,
        full_name: 'Test Insurance User',
        insurance_role: 'admin',
        verification_status: 'verified'
      }, { onConflict: 'user_id' })

    if (insUserError) throw insUserError

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Test insurance user created',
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
