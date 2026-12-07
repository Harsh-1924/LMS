const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    channel: { type: String, required: true },      // general, qa, intro, feedback, showcase, or course-<code>
    course: { type: Number, default: null },        // set for cohort-group posts (the course code)
    title: { type: String, required: true, maxlength: 150 },
    body: { type: String, required: true, maxlength: 5000 },
    question: { type: Boolean, default: false },

    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRole: { type: String, enum: ['Learner', 'Instructor'], default: 'Learner' },

    pinned: { type: Boolean, default: false },
    locked: { type: Boolean, default: false },
    solvedId: { type: mongoose.Schema.Types.ObjectId, default: null }, // accepted answer (comment id)
    commentCount: { type: Number, default: 0 },

    voters: { type: [String], default: [] },        // user ids who upvoted
    savedBy: { type: [String], default: [] },       // user ids who bookmarked
    reportedBy: { type: [String], default: [] }     // user ids who reported
}, { timestamps: true });

postSchema.index({ channel: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);