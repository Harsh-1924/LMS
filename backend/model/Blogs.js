const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true }, // used in the link: /blogs/<slug>
    excerpt: { type: String, required: true },             // short summary shown on cards
    content: { type: String, default: '' },                // full post, for the blog detail page
    category: { type: String, default: '' },
    image: { type: String, default: '' },                  // cover image URL (optional)
    author: { type: String, default: 'Sneak Smart' },
    readTime: { type: Number, default: 3 },                // minutes
    published: { type: Boolean, default: true }
}, { timestamps: true });                                    // adds createdAt and updatedAt

module.exports = mongoose.model('Blog', blogSchema);