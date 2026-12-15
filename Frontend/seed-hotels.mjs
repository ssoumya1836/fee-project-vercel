import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const db = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

const json = JSON.parse(readFileSync('public/data/hotels.json', 'utf8'));
const list = Array.isArray(json) ? json : json.hotels;
const rows = list.map((h, i) => ({
  id: String(h.id ?? i + 1),
  data: h,
}));

const { error } = await db.from('hotels').upsert(rows);
console.log(error ?? `Uploaded ${rows.length} hotels`);