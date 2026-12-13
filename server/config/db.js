const fs = require('fs');
const os = require('os');
const path = require('path');
const mongoose = require('mongoose');

let memoryServer = null;
let usingMemoryDb = false;

function findCachedMongodBinary() {
  const cacheDir = path.join(os.homedir(), '.cache', 'mongodb-binaries');
  if (!fs.existsSync(cacheDir)) return null;
  const files = fs.readdirSync(cacheDir);
  const exe = files.find(
    (name) => name.startsWith('mongod-') && !name.endsWith('.md5')
  );
  if (!exe) return null;
  const fullPath = path.join(cacheDir, exe);
  const stat = fs.statSync(fullPath);
  if (!stat.isFile() || stat.size < 1024 * 1024) return null;
  return fullPath;
}

/**
 * Connect to MongoDB using MONGODB_URI, falling back to mongodb-memory-server
 * when USE_MEMORY_DB=true or when local MongoDB is unreachable in auto mode.
 */
async function connectDB() {
  const useMemoryMode = (process.env.USE_MEMORY_DB || 'auto').toLowerCase();
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/online_classroom';

  if (useMemoryMode !== 'true') {
    try {
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: useMemoryMode === 'auto' ? 2500 : 10000,
      });
      usingMemoryDb = false;
      console.log(`MongoDB đã kết nối: ${conn.connection.host}`);
      return { conn, usingMemoryDb };
    } catch (error) {
      if (useMemoryMode !== 'auto') {
        throw error;
      }
      console.warn(
        `Không thể kết nối MongoDB tại "${mongoUri}" (${error.message}). Chuyển sang chế độ mongodb-memory-server...`
      );
    }
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  const cachedBinary = process.env.MONGOMS_SYSTEM_BINARY || findCachedMongodBinary();
  const options = { instance: { dbName: 'online_classroom' } };
  if (cachedBinary) {
    options.binary = { systemBinary: cachedBinary };
  }

  memoryServer = await MongoMemoryServer.create(options);
  const memUri = memoryServer.getUri();
  const conn = await mongoose.connect(memUri);
  usingMemoryDb = true;
  console.log(`Đã khởi chạy MongoDB Memory Server: ${memUri}`);
  return { conn, usingMemoryDb };
}

/**
 * Gracefully close Mongoose connection and stop any active memory server.
 */
async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function isUsingMemoryDb() {
  return usingMemoryDb;
}

module.exports = { connectDB, disconnectDB, isUsingMemoryDb };
