require('dotenv').config();
const { connectDB, disconnectDB, isUsingMemoryDb } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();

    if (isUsingMemoryDb() || process.env.AUTO_SEED === 'true') {
      await seedDatabase({ force: false, silent: false });
    }

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('Đang tắt server...');
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Không thể khởi động server:', error);
    process.exit(1);
  }
}

startServer();
