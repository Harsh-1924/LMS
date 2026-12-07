const mongoose = require('mongoose');

const lessonProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'lmsUser',
      required: true,
    },
    courseCode: {
      type: Number,
      required: true,
    },
    lessonIndex: {
      type: Number,
      required: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

lessonProgressSchema.index({ userId: 1, courseCode: 1, lessonIndex: 1 }, { unique: true });

module.exports = mongoose.model('lessonProgress', lessonProgressSchema);
