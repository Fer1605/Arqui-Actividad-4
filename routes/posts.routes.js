const express = require('express');
const router = express.Router();
const controller = require('../controllers/posts.controller');
const auth = require('../middleware/auth.middleware');

// proteger todas las rutas de posts
router.post('/', auth, controller.createPost);
router.get('/', auth, controller.getAllPosts);
router.get('/:id', auth, controller.getPostById);
router.patch('/:id', auth, controller.updatePost);
router.delete('/:id', auth, controller.deletePost);

module.exports = router;