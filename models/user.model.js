const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'] },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Email is invalid']
  },
  password: { type: String, required: [true, 'Password is required'] },
  bio: { type: String, default: '' },
  active: { type: Boolean, default: false }
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.password; // nunca devolver la contraseña
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
    }
  }
});

module.exports = mongoose.model('User', userSchema);