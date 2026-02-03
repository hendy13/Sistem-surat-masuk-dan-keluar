// lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase URL or Key missing!')
  console.error('URL:', supabaseUrl)
  console.error('Key:', supabaseKey ? 'EXISTS' : 'MISSING')
}

export const supabase = createClient(supabaseUrl, supabaseKey)