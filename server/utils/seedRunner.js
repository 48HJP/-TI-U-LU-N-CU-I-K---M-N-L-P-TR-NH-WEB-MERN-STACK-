require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabase } = require('./seedData');

async function runSeed() {
  try {
    await connectDB();
    await seedDatabase({ force: true, silent: false });
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed dữ liệu thất bại:', error);
    process.exit(1);
  }
}

runSeed();
