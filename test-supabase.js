// test-supabase.js
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load .env.local
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('URL:', supabaseUrl)
console.log('Key:', supabaseKey ? 'EXISTS (length: ' + supabaseKey.length + ')' : 'MISSING')

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase credentials missing!')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  console.log('\n🔍 Testing Supabase connection...\n')
  
  try {
    const { data, error } = await supabase
      .from('users')
      .select('email')
      .limit(1)
    
    if (error) {
      console.error('❌ Query error:', error)
    } else {
      console.log('✅ Connection successful!')
      console.log('Data:', data)
    }
  } catch (err) {
    console.error('❌ Connection failed:', err.message)
  }
}

testConnection()