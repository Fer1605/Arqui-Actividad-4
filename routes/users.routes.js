const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');
const multer = require('multer');
const path = require('path');

// storage (guarda en /uploads)
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function(req, file, cb) {
    const ext = path.extname(file.originalname);
    const basename = 'avatar-' + Date.now() + ext;
    cb(null, basename);
  }
});
const upload = multer({ storage });

// Ruta de registro: acepta avatar (campo 'avatar')
router.post('/', upload.single('avatar'), usersController.createUser);

// Activación por token (GET)
router.get('/activate/:token', usersController.activateUser);

// Obtener usuario por id (para mostrar avatar)
router.get('/:id', usersController.getUserById);

module.exports = router;