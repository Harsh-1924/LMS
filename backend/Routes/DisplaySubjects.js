const express = require('express');
const jwt = require('jsonwebtoken');
const Router = express.Router();
const Subject = require('../model/Subject');
const User = require('../model/User');
const { toPublicSubject } = require('../utils/PublicSubject');


// Read a class title from a string or an object
const titleOf = (item, i) => {
    if (typeof item === 'string') return item;
    if (item && typeof item === 'object') {
        return item.title || item.name || item.topic || item.className || `Class ${i + 1}`;
    }
    return `Class ${i + 1}`;
};

// List of all courses (unchanged)
Router.post('/subjects', async (req, res) => {
    try {
        const subjects = await Subject.find({}).lean();
        res.json([subjects]);   // keeps the [rows] shape your Home.js already handles
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
});

// One course for the details page: POST /lms/subject/:code
// Only open courses are returned, and classes are sent as titles only (locked content stays on the server)
Router.post('/subject/:code', async (req, res) => {
    try {
        const code = Number(req.params.code);
        if (Number.isNaN(code)) {
            return res.status(400).json({ success: false, error: 'Invalid course code' });
        }

        const subject = await Subject.findOne({ code }).lean();
        if (!subject) {
            return res.status(404).json({ success: false, error: 'Course not found' });
        }
        if (subject.isAvailable !== true) {
            return res.status(403).json({ success: false, error: 'Course not available yet', name: subject.name });
        }

        let hasAccess = false;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ') && process.env.JWT_SECRET) {
            try {
                const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
                const user = await User.findById(decoded.user._id).select('courses').lean();
                if (user && Array.isArray(user.courses) && user.courses.includes(code)) {
                    hasAccess = true;
                }
            } catch (_) {
                /* invalid/expired token -> treat as no access */
            }
        }

        res.json({
            success: true,
            hasAccess,
            subject: toPublicSubject(subject, { hasAccess })
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = Router;