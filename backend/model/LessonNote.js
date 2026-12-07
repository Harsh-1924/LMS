const mongoose = require('mongoose');

const lessonNoteSchema = new mongoose.Schema(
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
      default: 0,
    },
    notes: {
      type: String,
      default: '',
    },
    codeSnippet: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'java',
    },
  },
  { timestamps: true }
);

lessonNoteSchema.index({ userId: 1, courseCode: 1, lessonIndex: 1 }, { unique: true });

module.exports = mongoose.model('lessonNote', lessonNoteSchema);
