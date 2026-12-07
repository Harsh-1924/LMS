const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Router = express.Router();
const Instructor = require('../model/Instructor');
const Subject = require('../model/Subject'); // change the path/name if your course model differs

const secret = process.env.JWT_SECRET;

Router.use(cors());

// Private: the logged-in instructor's own data (dashboard).
// Send the authtoken from login as "Authorization: Bearer <authtoken>"
Router.get('/instructorData', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        let payload;
        try {
            payload = jwt.verify(authHeader.split(' ')[1], secret);
        } catch (err) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const userData = await Instructor.findById(payload.user._id).select('-password');
        if (!userData) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ userData });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ error: 'Server error' });
    }
});

// Public: what the instructor page shows. POST /lms/instructor/:id
Router.post('/instructor/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).json({ error: 'Instructor not found' });
        }

        const ins = await Instructor.findById(id)
            .select('-password -email -age -nickname -date -__v')
            .lean();
        if (!ins) {
            return res.status(404).json({ error: 'Instructor not found' });
        }

        const { description, courseCodes = [], ...rest } = ins;
        const courses = courseCodes.length
            ? await Subject.find({ code: { $in: courseCodes } }).select('code name description -_id').lean()
            : [];

        res.json({ instructor: { ...rest, bio: description, courses } });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ error: 'Server error' });
    }
});


module.exports = Router;
