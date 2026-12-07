const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
    role: { type: String, required: true, trim: true },
    company: { type: String, default: '', trim: true },
    period: { type: String, default: '', trim: true },
    note: { type: String, default: '', trim: true }
}, { _id: false });

const testimonialSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    course: { type: String, default: '', trim: true },
    text: { type: String, required: true, trim: true }
}, { _id: false });

const instructorSchema = new mongoose.Schema({
    // Login and private fields. These are never sent to the public instructor page
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    nickname: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },

    // Public profile. `description` is shown as the bio
    description: {
        type: String,
        required: true
    },
    title: { type: String, default: '', trim: true },
    photo: { type: String, default: '' },
    experience_years: { type: String, default: '' },
    students: { type: Number, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    skills: { type: [String], default: [] },
    links: {
        linkedin: { type: String, default: '' },
        github: { type: String, default: '' },
        website: { type: String, default: '' }
    },
    introVideo: { type: String, default: '' },
    experienceList: { type: [experienceSchema], default: [] },
    testimonials: { type: [testimonialSchema], default: [] },
    courseCodes: { type: [String], default: [] },
    officeHours: { type: String, default: '' },
    languages: { type: String, default: '' },
    location: { type: String, default: '' },

    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('lmsinstructor', instructorSchema);