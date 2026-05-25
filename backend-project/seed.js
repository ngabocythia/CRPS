const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in .env');
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  });

  const existing = await User.findOne({ username: 'admin' });
  if (!existing) {
    await User.create({ username: 'admin', password: 'Admin@1234' });
    console.log('Admin user created: admin / Admin@1234');
  } else {
    console.log('Admin user already exists.');
  }
}

seed()
  .catch(error => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await Promise.race([
        mongoose.disconnect(),
        new Promise(resolve => setTimeout(resolve, 1000))
      ]);
    }
    process.exit(process.exitCode || 0);
  });
