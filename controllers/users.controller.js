const User = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 10;
const ACTIVATION_SECRET = process.env.JWT_ACTIVATION_SECRET || process.env.JWT_SECRET;
const ACTIVATION_EXPIRES_IN = process.env.JWT_ACTIVATION_EXPIRES_IN || '1d';

exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, bio } = req.body;

    // avatar (si vino con multer)
    let avatarUrl = '';
    if (req.file) {
      // guardamos URL pública
      avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    // validar email único
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({ name, email, password: hashed, bio, avatar: avatarUrl, active: false });
    const saved = await user.save();

    // generar token de activación (no lo enviaremos por email, lo devolvemos para pruebas)
    const activationToken = jwt.sign({ sub: saved.id }, ACTIVATION_SECRET, { expiresIn: ACTIVATION_EXPIRES_IN });
    const activationUrl = `${req.protocol}://${req.get('host')}/api/users/activate/${activationToken}`;

    // devolvemos user (sin password gracias a toJSON) y activationUrl para probar
    return res.status(201).json({ user: saved, activationUrl });
  } catch (err) {
    next(err);
  }
};

exports.activateUser = async (req, res, next) => {
  const token = req.params.token;
  try {
    const payload = jwt.verify(token, ACTIVATION_SECRET);
    const userId = payload.sub;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.active) return res.status(200).json({ message: 'Account already activated' });

    user.active = true;
    await user.save();
    return res.status(200).json({ message: 'Account activated', user });
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(400).json({ error: 'Invalid or expired activation token' });
    }
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};