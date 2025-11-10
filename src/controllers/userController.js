const User = require('../models/User');

async function createUser(req, res) {
  const name = req.body?.name?.trim();

  if (!name) {
    const error = new Error('name is required');
    error.status = 400;
    throw error;
  }

  const user = await User.create({ name });
  res.status(201).json(user.toJSON());
}

async function listUsers(_req, res) {
  const users = await User.find().sort({ createdAt: -1 }).exec();
  res.json({
    data: users.map((user) => user.toJSON()),
  });
}

module.exports = {
  createUser,
  listUsers,
};

