const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: Number, required: true },
    description: { type: String, required: true },
    classes: { type: Array, required: true },
    changes: { type: Array, default: [] },

    // Course page details (new)
    isAvailable: {
        type: Boolean,
        default: false,
        facet: { label: 'Availability', valueLabels: { true: 'Available', false: 'Coming soon' } },
    }, // only true courses open on the site
    level: { type: String, default: 'Beginner level' },
    levelNote: { type: String, default: '' },
    schedule: { type: String, default: 'Flexible schedule' },
    scheduleNote: { type: String, default: 'Learn at your own pace' },
    price: { type: Number, default: 0 },
    learn: { type: [String], default: [] },    // What you'll learn
    skills: { type: [String], default: [] },   // Skills you'll gain
    tools: { type: [String], default: [] },    // Tools you'll learn
    audience: { type: [String], default: [] }, // Who this course is for
    category: { type: String, trim: true, default: '', facet: { label: 'Category' } },

    lessons: [{ _id: false, videoUrl: String, duration: String, summary: String, topics: [String] }],
});

module.exports = mongoose.model('subjectDesc', subjectSchema);