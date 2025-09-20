const Post = require('../models/post.model');
const mongoose = require('mongoose');

exports.createPost = async (req, res, next) => {
  try {
    const { title, text, author } = req.body;
    const post = new Post({ title, text, author });
    const saved = await post.save();
    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
};

exports.getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find();
    return res.status(200).json(posts);
  } catch (err) {
    next(err);
  }
};

exports.getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Post not found' });
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    return res.status(200).json(post);
  } catch (err) {
    next(err);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Post not found' });

    // sólo permitimos estos campos
    const allowed = ['title', 'text', 'author'];
    const updateData = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const updated = await Post.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Post not found' });
    return res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Post not found' });
    const deleted = await Post.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Post not found' });
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};