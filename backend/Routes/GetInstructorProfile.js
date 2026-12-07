const express = require('express');
const Router = express.Router();
const Instructor = require('../model/Instructor');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Put this in your .env file, e.g. JWT_SECRET=some-long-random-string
const secret = process.env.JWT_SECRET;
if (!secret) throw new Error('JWT_SECRET is not set');

const BAD_LOGIN = { anyError: "Incorrect credentials. Please try again !" };

Router.post('/instructor-login', [body('email', 'Incorrect Email').isEmail(), body('password', 'Incorrect Password').isLength({ min: 5 })], async (req, res) => {
    const anyError = validationResult(req);

    if (!anyError.isEmpty()) {
        return res.status(400).json({ anyError: anyError.array() });
    }

    try {
        const { email, password } = req.body;
        const user = await Instructor.findOne({ email });
        if (!user) {
            return res.status(400).json(BAD_LOGIN);
        }

        let ok = false;
        if (user.password.startsWith('$2')) {
            // already hashed
            ok = await bcrypt.compare(password, user.password);
        } else if (user.password === password) {
            // old plain-text password: accept it once, then store a hash instead
            ok = true;
            user.password = await bcrypt.hash(password, 10);
            await user.save();
        }

        if (!ok) {
            return res.status(400).json(BAD_LOGIN);
        }

        const authtoken = jwt.sign({ user: { _id: user._id, role: 'instructor' } }, secret, { expiresIn: '7d' });

        const { password: _removed, ...safeUser } = user.toObject();
        safeUser.role = 'instructor';

        return res.json({ success: true, authtoken, id: user._id, user: safeUser });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({ success: false });
    }
});

// Public list of all instructors: POST /lms/instructors
Router.post('/instructors', async (req, res) => {
    try {
        const instructors = await Instructor.find({}).select('-password -email').lean();
        return res.json({ success: true, instructors });
    } catch (error) {
        console.error('GetInstructors error:', error.message);
        return res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// Public instructor profile: POST /lms/instructor or POST /lms/instructor/:id
Router.post(['/instructor', '/instructor/:id'], async (req, res) => {
    try {
        const { id } = req.params;
        const instructor = id
            ? await Instructor.findById(id).select('-password -email').lean()
            : await Instructor.findOne({}).select('-password -email').lean();

        if (!instructor) {
            return res.status(404).json({ success: false, error: 'Instructor not found' });
        }
        return res.json({ success: true, instructor });
    } catch (error) {
        console.error('GetInstructorProfile error:', error.message);
        return res.status(404).json({ success: false, error: 'Instructor not found' });
    }
});

module.exports = Router;