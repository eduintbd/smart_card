import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('TEAM_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    if (!apiKey) {
      console.error('TEAM_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: 'TEAM_API_KEY is not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    console.log(
      `Fetching team data from external API (TEAM_API_KEY length: ${apiKey.length}, prefix: ${apiKey.slice(0, 4)}...)`,
    );

    // Fetch from external API (supports both Supabase-style and generic API key header)
    const response = await fetch('https://iuiyykwfzuhlfdzrcvfm.supabase.co/functions/v1/smart-biz-cards-api', {
      method: 'GET',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('External API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: `External API returned ${response.status}: ${errorText}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const data = await response.json();
    console.log('Received data:', JSON.stringify(data).substring(0, 500));

    // Initialize Supabase client with service role for inserting
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Handle different response formats
    let employees = [];
    if (Array.isArray(data)) {
      employees = data;
    } else if (data.employees && Array.isArray(data.employees)) {
      employees = data.employees;
    } else if (data.team && Array.isArray(data.team)) {
      employees = data.team;
    } else if (data.members && Array.isArray(data.members)) {
      employees = data.members;
    } else if (data.data && Array.isArray(data.data)) {
      employees = data.data;
    } else {
      console.error('Unexpected data format:', data);
      throw new Error('Unexpected data format from API');
    }

    console.log(`Processing ${employees.length} employees...`);

    let imported = 0;
    let skipped = 0;

    for (const emp of employees) {
      // Map fields flexibly to handle different naming conventions
      const firstName = emp.first_name || emp.firstName || emp.name?.split(' ')[0] || 'Unknown';
      const lastName = emp.last_name || emp.lastName || emp.name?.split(' ').slice(1).join(' ') || '';
      const email = emp.email || emp.email_address || '';
      const phone = emp.phone || emp.phone_number || emp.mobile || '';
      const jobTitle = emp.job_title || emp.jobTitle || emp.title || emp.position || emp.role || '';
      const department = emp.department || emp.dept || emp.team || '';
      const company = emp.company || emp.organization || 'EDUINTBD';
      const website = emp.website || emp.url || null;
      const linkedin = emp.linkedin || emp.linkedin_url || null;
      const twitter = emp.twitter || emp.twitter_url || null;
      const photoUrl = emp.photo_url || emp.photoUrl || emp.avatar || emp.image || null;

      // Check if employee already exists by email
      if (email) {
        const { data: existing } = await supabase
          .from('employees')
          .select('id')
          .eq('email', email)
          .maybeSingle();

        if (existing) {
          console.log(`Skipping duplicate: ${email}`);
          skipped++;
          continue;
        }
      }

      const { error } = await supabase.from('employees').insert({
        first_name: firstName,
        last_name: lastName,
        email: email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
        phone: phone || 'N/A',
        job_title: jobTitle || 'Team Member',
        department: department || 'General',
        company: company,
        website: website,
        linkedin: linkedin,
        twitter: twitter,
        photo_url: photoUrl,
      });

      if (error) {
        console.error('Error inserting employee:', error);
      } else {
        imported++;
      }
    }

    console.log(`Import complete: ${imported} imported, ${skipped} skipped`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        imported, 
        skipped,
        total: employees.length 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in import-team function:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
