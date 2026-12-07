const express = require('express');
const Router = express.Router();
const Blog = require('../model/Blogs');

// POST /lms/blogs   body: { limit: 3 }  ->  { success, blogs }
// Newest published posts first. The full content is not sent in the list.
Router.post('/blogs', async (req, res) => {
    try {
        const requested = Number(req.body && req.body.limit);
        const limit = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), 20) : 3;

        const blogs = await Blog.find({ published: true })
            .sort({ createdAt: -1 })
            .limit(limit)
            .select('-content -__v')
            .lean();

        res.json({ success: true, blogs });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

Router.post('/blogs/:slug', async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug }).select('-__v').lean();
        if (!blog) return res.status(404).json({ error: 'Post not found' });
        res.json({ blog });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = Router;