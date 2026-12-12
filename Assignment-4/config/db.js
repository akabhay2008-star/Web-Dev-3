const mongoose = require('mongoose');

/**
 * Establishes a MongoDB connection using MONGO_URI from environment variables.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is not configured in environment variables');
  }

  await mongoose.connect(uri);
  console.log('[db] Connected to MongoDB');
  return mongoose.connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDB,
  disconnectDB,
};
