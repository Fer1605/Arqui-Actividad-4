const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config();
const connectDB = require('./config/db.config');
const postsRouter = require('./routes/posts.routes');
const usersRouter = require('./routes/users.routes');
const authRouter = require('./routes/auth.routes');

const app = express();
app.use(express.json());

// crear carpeta uploads si no existe
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// servir archivos estáticos desde /uploads
app.use('/uploads', express.static(uploadsDir));

// rutas
app.use('/api/posts', postsRouter);
app.use('/api/users', usersRouter);
app.use('/api/login', authRouter);

// manejador de errores (captura errores de mongoose y otros)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ errors });
  }
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 8000;

connectDB()
  .then(mongod => {
    app.locals.mongod = mongod;
    app.listen(PORT, () => {
      console.log(`Server started -> http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('DB connection failed', err);
    process.exit(1);
  });

// cerrar mongod al terminar (graceful shutdown)
process.on('SIGINT', async () => {
  console.log('SIGINT received, stopping in-memory mongo...');
  try {
    if (app.locals.mongod) await app.locals.mongod.stop();
    await require('mongoose').disconnect();
  } catch (err) {
    console.error(err);
  }
  process.exit(0);
});