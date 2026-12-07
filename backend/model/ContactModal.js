// model/Contact.js
const mongoose = require('mongoose');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const contactSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please enter your name.'],
            trim: true,
            maxlength: [100, 'Your name is too long.'],
        },
        email: {
            type: String,
            required: [true, 'Please enter your email address.'],
            trim: true,
            lowercase: true,
            maxlength: [254, 'Your email address is too long.'],
            match: [EMAIL_RE, 'Please enter a valid email address.'],
        },
        // course code as the form sends it, plus the course name at the time of the enquiry
        courseCode: { type: String, required: [true, 'Please select a course.'], trim: true },
        courseName: { type: String, trim: true },
        learnerType: {
            type: String,
            required: [true, 'Please select whether you are an existing or new learner.'],
            enum: {
                values: ['existing', 'new'],
                message: 'Please select whether you are an existing or new learner.',
            },
        },
        about: { type: String, trim: true, maxlength: [2000, 'Your message is too long (2000 characters max).'], default: '' },
        // for you to track follow-ups in Atlas / Compass
        status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new', index: true },
    },
    { timestamps: true } // adds createdAt / updatedAt
);

contactSchema.index({ createdAt: -1 });

// "|| mongoose.model" avoids the OverwriteModelError when the server hot-reloads
module.exports = mongoose.models.contact || mongoose.model('contact', contactSchema);