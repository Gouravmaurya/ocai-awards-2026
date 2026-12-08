const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI or an automatic in-memory server in dev/test.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();

  if (uri) {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGO_URI is required in production');
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  const conn = await mongoose.connect(memUri);
  console.log(`MongoDB in-memory connected: ${memUri}`);
  return conn;
}

/**
 * Disconnect Mongoose and stop any in-memory MongoDB server.
 */
async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
