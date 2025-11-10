const {
  connectDatabase,
  clearDatabase,
  disconnectDatabase,
} = require('../src/config/database');

process.env.DB_NAME = 'boo-personality-test';

jest.setTimeout(30000);

beforeAll(async () => {
  await connectDatabase();
});

afterEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await disconnectDatabase();
});

