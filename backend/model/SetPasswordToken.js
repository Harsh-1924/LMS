const crypto = require('crypto');
const mongoose = require('mongoose');

// Only a hash of the token is stored, so a database leak cannot be used to take over accounts.
const schema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'lmsUser', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
});

// MongoDB removes expired tokens by itself
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

schema.statics.hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

module.exports = mongoose.model('setPasswordToken', schema);