const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, default: null }, // null = top-level reply
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, enum: ['Learner', 'Instructor'], default: 'Learner' },
    text: { type: String, required: true, maxlength: 2000 }
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);