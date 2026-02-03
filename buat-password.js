const bcrypt = require('bcryptjs');

async function createHash() {
  const password = 'admin123';
  
  console.log('\n🔐 Generating hash for password:', password);
  console.log('Please wait...\n');
  
  // Generate hash
  const hash = await bcrypt.hash(password, 10);
  
  console.log('✅ Hash generated successfully!\n');
  console.log('===========================================');
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('===========================================\n');
  
  // Verify immediately
  console.log('🧪 Verifying hash...');
  const isValid = await bcrypt.compare(password, hash);
  console.log('Verification:', isValid ? '✅ VALID' : '❌ INVALID');
  
  console.log('\n📋 Copy hash di atas dan update ke Supabase!\n');
  console.log('SQL Command:');
  console.log(`UPDATE users SET password = '${hash}' WHERE email = 'admin@diskominfo.go.id';`);
  console.log('\n');
}

createHash();