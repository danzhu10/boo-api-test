const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;
let connectingPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 2 && connectingPromise) {
    await connectingPromise;
    return mongoose.connection;
  }

  connectingPromise = (async () => {
    if (!mongoServer) {
      mongoServer = await MongoMemoryServer.create();
    }

    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri, {
      dbName: process.env.DB_NAME || 'boo-personality',
    });
  })();

  try {
    await connectingPromise;
  } finally {
    connectingPromise = null;
  }

  return mongoose.connection;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}

async function clearDatabase() {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  const { collections } = mongoose.connection;
  const deletionPromises = Object.values(collections).map((collection) =>
    collection.deleteMany({})
  );

  await Promise.all(deletionPromises);
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  clearDatabase,
};

