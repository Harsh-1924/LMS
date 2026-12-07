const jwt = require('jsonwebtoken');
// ADJUST: point these at your real learner and instructor models
const Learner = require('../model/User');
const Instructor = require('../model/Instructor');

// ADJUST: use the same secret your login route signs tokens with
const JWT_SECRET = process.env.JWT_SECRET || 'CHANGE_ME';

// Reads the token the login page saved and works out who the user is.
// Assumes the token holds { user: { id } } (the common pattern). If yours differs, change the line marked ADJUST.
async function loadUser(req) {
    const token = req.header('auth-token');
    if (!token) return null;
    try {
        const data = jwt.verify(token, JWT_SECRET);
        const id = data.user ? data.user.id : data.id; // ADJUST if your payload is shaped differently

        let doc = await Learner.findById(id).lean();
        if (doc) {
            return {
                id: String(doc._id), name: doc.nickname || doc.name || 'Learner', role: 'learner',
                courses: (doc.courses || []).map(Number)
            };
        }
        doc = await Instructor.findById(id).lean();
        if (doc) {
            return {
                id: String(doc._id), name: doc.nickname || doc.name || 'Instructor', role: 'instructor',
                courses: (doc.courses || []).map(Number)
            };
        }
    } catch (e) { /* bad or expired token: treat as a visitor */ }
    return null;
}

// Visitors are allowed; req.user is null for them
exports.optionalAuth = async (req, res, next) => { req.user = await loadUser(req); next(); };

// Only logged-in users
exports.requireAuth = async (req, res, next) => {
    req.user = await loadUser(req);
    if (!req.user) return res.status(401).json({ success: false, error: 'Please log in to do that' });
    next();
};