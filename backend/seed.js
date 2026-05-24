// backend/seed.js — Run once to create admin account
// Usage: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB...');

  // Create admin user
  const adminEmail = 'admin@cloudbrief.com';
  const existing = await User.findOne({ email: adminEmail });

  if (existing) {
    console.log('✅ Admin user already exists:', adminEmail);
  } else {
    await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: 'password123',
      role: 'admin',
      preferences: { categories: ['technology', 'business', 'science'] }
    });
    console.log('✅ Admin created!');
    console.log('   Email:    admin@cloudbrief.com');
    console.log('   Password: password123');
  }

  // Create test user
  const testEmail = 'user@cloudbrief.com';
  const existingUser = await User.findOne({ email: testEmail });
  if (!existingUser) {
    await User.create({
      name: 'Test User',
      email: testEmail,
      password: 'password123',
      role: 'user',
      preferences: { categories: ['technology', 'sports', 'entertainment'] }
    });
    console.log('✅ Test user created!');
    console.log('   Email:    user@cloudbrief.com');
    console.log('   Password: password123');
  }

  console.log('\n🎉 Seed complete! Start server with: npm run dev');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
