// test-password.js (buat di root project)
const bcrypt = require('bcryptjs');

async function testPassword() {
  const plainPassword = 'admin123';
  const hashedFromDB = '$2a$10$rOJ1qlF5L.mKP3p3N.8B3OqKqC/yGx8zKvH8Y9nE3fKPL6WQJM.qS';
  
  const isMatch = await bcrypt.compare(plainPassword, hashedFromDB);
  console.log('Password match:', isMatch);
  
  // Test dengan password lain
  const testPasswords = ['admin123', 'Admin123', 'ADMIN123', 'admin'];
  
  for (const pwd of testPasswords) {
    const match = await bcrypt.compare(pwd, hashedFromDB);
    console.log(`"${pwd}" => ${match}`);
  }
}

testPassword();