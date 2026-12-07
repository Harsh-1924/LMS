const mongoose = require('mongoose');

const todoItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'lmsUser',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    courseCode: {
      type: Number,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

todoItemSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('todoItem', todoItemSchema);
