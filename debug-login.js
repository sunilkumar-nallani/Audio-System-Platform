const bcrypt = require('bcryptjs');
const fs = require('fs');

// Read the enterprise users
const users = JSON.parse(fs.readFileSync('./backend-api/data/enterprise_users.json', 'utf8'));

console.log('Available enterprise users:');
users.forEach(user => {
    console.log(`- Email: ${user.email}, Role: ${user.role}, Active: ${user.is_active}`);
});

// Test password for the debug user
const debugUser = users.find(u => u.email === 'admin@debugcompany.com');
if (debugUser) {
    console.log('\nTesting password for admin@debugcompany.com...');
    const isValid = bcrypt.compareSync('password123', debugUser.password_hash);
    console.log('Password valid:', isValid);
    console.log('User details:', {
        email: debugUser.email,
        role: debugUser.role,
        is_active: debugUser.is_active,
        enterprise_id: debugUser.enterprise_id
    });
} else {
    console.log('Debug user not found!');
}