const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    minlength: [6, 'Title must be at least 6 characters']
  },
  text: {
    type: String,
    required: [true, 'Text is required'],
    minlength: [6, 'Text must be at least 6 characters']
  },
  author: {
    type: String,
    required: [true, 'Author is required']
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
    }
  },
  toObject: { virtuals: true }
});

// virtual id (string)
postSchema.virtual('id').get(function() {
  return this._id.toString();
});

module.exports = mongoose.model('Post', postSchema);