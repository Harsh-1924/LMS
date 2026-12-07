const mongoose = require('mongoose');

// Changed: added `courses`, and nickname / age / description are no longer required,
// because accounts are now created from an approved Buy now request (name + email only).
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['learner', 'instructor', 'admin'],
        default: 'learner'
    },
    nickname: {
        type: String,
        default: '',
        trim: true
    },
    age: {
        type: Number,
        default: null
    },
    description: {
        type: String,
        default: ''
    },

    // Course codes this user owns. Matches Subject.code (Number).
    courses: {
        type: [Number],
        default: []
    },

    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('lmsUser', userSchema);