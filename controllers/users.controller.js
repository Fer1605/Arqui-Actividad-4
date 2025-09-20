const User = require('../models/user.model');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, bio } = req.body;
    // comprueba que no exista ya (mejor práctica)
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({ name, email, password: hashed, bio });
    const saved = await user.save();
    // saved.toJSON ya quita password por transform del schema
    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
};