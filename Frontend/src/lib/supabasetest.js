
import { supabase } from './supabase';

export async function testSupabase() {
  console.log('Testing Supabase database...');

  const { data, error } = await supabase
    .from('clubs')
    .select('*')
    .limit(1);

  if (error) {
    console.error('DATABASE TEST FAILED:', error.message);
    return;
  }

  console.log('DATABASE CONNECTION SUCCESSFUL!');
  console.log('Result:', data);
}
