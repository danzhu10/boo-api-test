const path = require('path');
const express = require('express');
const { connectDatabase } = require('./config/database');
const { seedDefaultProfiles } = require('./seed/profileSeeder');
const profileRoutes = require('./routes/profileRoutes');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', apiRoutes);
app.use('/', profileRoutes);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  if (req.path.startsWith('/api')) {
    return res.status(status).json({ error: message });
  }

  return res.status(status).send(message);
});

async function start() {
  await connectDatabase();
  await seedDefaultProfiles();

  const server = app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log('Express started. Listening on %s', port);
  });

  return server;
}

module.exports = {
  app,
  start,
};

