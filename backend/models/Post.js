const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, default: '', maxlength: 1000 },
    image: { type: String, default: '' }, // base64 data URL
    likes: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, username: String, _id: false }],
    comments: [commentSchema],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 }); // fast newest-first pagination

module.exports = mongoose.model('Post', postSchema);
