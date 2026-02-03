const bcrypt = require('bcryptjs');

async function testLogin() {
  const inputPassword = 'admin123';
  const hashFromDB = '$2b$10$MQLh3NsNFaf9y3YiDzoPlu1L5LaX/dbwYawRlwB4Er3JTtVOQFgNm'; // Copy full hash dari Supabase
  
  console.log('Testing password...');
  console.log('Input:', inputPassword);
  console.log('Hash:', hashFromDB.substring(0, 30) + '...');
  
  const isMatch = await bcrypt.compare(inputPassword, hashFromDB);
  console.log('\nResult:', isMatch ? '✅ MATCH' : '❌ NO MATCH');
  
  // Test dengan variasi password
  const testPasswords = ['admin123', 'Admin123', 'admin', '123'];
  console.log('\n--- Testing variations ---');
  for (const pwd of testPasswords) {
    const match = await bcrypt.compare(pwd, hashFromDB);
    console.log(`"${pwd}": ${match ? '✅' : '❌'}`);
  }
}

testLogin();