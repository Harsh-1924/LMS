// Routes/Contact.js
// POST /lms/contact  { name, email, courseCode, learnerType, about }
// Success: 201 { message, id }     Error: 4xx/5xx { message }   (your Contact page reads `message`)
const express = require('express');
const Router = express.Router();
const Contact = require('../model/ContactModal');
const Subject = require('../model/Subject');
const { sendEnquiryEmails } = require('../utils/mailer');

// 10 enquiries per hour per IP, so the form can't be used to flood your database
const WINDOW_MS = 60 * 60 * 1000;
const LIMIT = 10;
const hits = new Map();
function limited(ip) {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > LIMIT;
}

// Only plain strings / numbers get through, so an object like { $ne: null } can never reach a query
const text = (v) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');

Router.post('/contact', async (req, res) => {
    try {
        if (limited(req.ip)) {
            return res.status(429).json({ message: 'You have sent several enquiries. Please try again later.' });
        }

        const body = req.body || {};
        const courseCode = text(body.courseCode).trim();

        // The course must exist and be available. `code` is a Mixed field, so match "101" and 101.
        const codes = [courseCode];
        if (courseCode && Number.isFinite(Number(courseCode))) codes.push(Number(courseCode));
        const course = courseCode
            ? await Subject.findOne({ code: { $in: codes }, isAvailable: true }).select('name').lean()
            : null;
        if (!course) {
            return res.status(400).json({ message: 'Please select an available course.' });
        }

        const enquiry = await Contact.create({
            name: text(body.name),
            email: text(body.email),
            courseCode,
            courseName: course.name,
            learnerType: text(body.learnerType),
            about: text(body.about),
        });

        // The enquiry is already saved, so an email problem must not make the form fail.
        // Not awaited: the visitor gets their answer straight away.
        sendEnquiryEmails(enquiry).catch((e) => console.error('Enquiry email error:', e.message));

        res.status(201).json({ message: 'Enquiry received.', id: enquiry._id });
    } catch (error) {
        // schema rules (required, email format, lengths) come back as a readable 400
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: Object.values(error.errors)[0].message });
        }
        console.error('Contact enquiry error:', error.message);
        res.status(500).json({ message: 'Something went wrong. Please try again.' });
    }
});

module.exports = Router;