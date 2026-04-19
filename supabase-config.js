// supabase-config.js
// Replace these with your Supabase project URL and anon key
const SUPABASE_URL = 'https://jkgubnsivenyetpaqnho.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImprZ3VibnNpdmVueWV0cGFxbmhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1NzE5MTQsImV4cCI6MjA5MjE0NzkxNH0.cI2OrkWAB3QlqYE4VWxOBp7Y7qI4dLZ2Onfo2EBHVRQ';

if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    throw new Error('Supabase SDK not loaded. Make sure the CDN script is included before supabase-config.js.');
}

window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);