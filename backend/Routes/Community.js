const express = require('express');
const mongoose = require('mongoose');
const Router = express.Router();
const Post = require('../model/Post');
const Comment = require('../model/Comment');
const Subject = require('../model/Subject');
const { optionalAuth, requireAuth } = require('../utils/communityAuth');

const PUBLIC_CHANNELS = ['general', 'qa', 'intro', 'feedback', 'showcase'];
const isId = (v) => mongoose.Types.ObjectId.isValid(v);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fail = (res, code, error) => res.status(code).json({ success: false, error });

// Instructors can open every cohort group. Learners only the courses they bought.
const canSeeCourse = (user, code) =>
    !!user && (user.role === 'instructor' || user.courses.includes(Number(code)));

// What the browser gets. User ids and the voter lists never leave the server.
const shape = (p, uid) => ({
    _id: p._id, channel: p.channel, course: p.course, title: p.title, body: p.body,
    question: p.question, authorName: p.authorName, authorRole: p.authorRole,
    createdAt: p.createdAt, pinned: p.pinned, locked: p.locked, solvedId: p.solvedId,
    commentCount: p.commentCount, votes: p.voters.length,
    mine: !!uid && p.authorId === uid,
    voted: !!uid && p.voters.includes(uid),
    saved: !!uid && p.savedBy.includes(uid),
    reported: !!uid && p.reportedBy.includes(uid)
});

// Loads a post and checks the user may see it. Sends the error itself and returns null if not.
async function getPost(req, res) {
    const { postId } = req.body || {};
    if (!isId(postId)) { fail(res, 400, 'Invalid post'); return null; }
    const post = await Post.findById(postId);
    if (!post) { fail(res, 404, 'Post not found'); return null; }
    if (post.course !== null && !canSeeCourse(req.user, post.course)) {
        fail(res, 403, 'Enrolled students only'); return null;
    }
    return post;
}

// Who is asking, and which cohort groups they can open
Router.post('/community/me', optionalAuth, async (req, res) => {
    try {
        const u = req.user;
        if (!u) return res.json({ success: true, loggedIn: false, role: null, name: '', groups: [] });
        const filter = u.role === 'instructor' ? {} : { code: { $in: u.courses } };
        const subjects = await Subject.find(filter).select('name code').lean();
        res.json({
            success: true, loggedIn: true, role: u.role, name: u.name,
            groups: subjects.map((s) => ({ id: `course-${s.code}`, label: `${s.name} cohort` }))
        });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

// List posts. Visitors can read the public channels.
Router.post('/community/posts', optionalAuth, async (req, res) => {
    try {
        const { channel = 'all', filter = 'latest', query = '' } = req.body || {};
        const user = req.user;
        const q = { $and: [] };

        if (channel.startsWith('course-')) {
            const code = Number(channel.slice(7));
            if (!canSeeCourse(user, code)) return fail(res, 403, 'Enrolled students only');
            q.course = code;
        } else if (channel === 'all') {
            // hide cohort posts the viewer cannot open
            if (!user) q.course = null;
            else if (user.role !== 'instructor') q.$and.push({ $or: [{ course: null }, { course: { $in: user.courses } }] });
        } else if (PUBLIC_CHANNELS.includes(channel)) {
            q.channel = channel;
        } else {
            return fail(res, 400, 'Unknown channel');
        }

        if (filter === 'unanswered') { q.question = true; q.solvedId = null; }
        if (filter === 'saved') {
            if (!user) return res.json({ success: true, posts: [] });
            q.savedBy = user.id;
        }
        const text = String(query).trim().slice(0, 80);
        if (text) {
            const rx = new RegExp(esc(text), 'i');
            q.$and.push({ $or: [{ title: rx }, { body: rx }] });
        }
        if (q.$and.length === 0) delete q.$and;

        const rows = await Post.find(q).sort({ createdAt: -1 }).limit(100).lean();
        let posts = rows.map((p) => shape(p, user && user.id));
        if (filter === 'top') posts.sort((a, b) => b.votes - a.votes);
        posts.sort((a, b) => Number(b.pinned) - Number(a.pinned));
        res.json({ success: true, posts });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

Router.post('/community/post/create', requireAuth, async (req, res) => {
    try {
        const { title = '', body = '', channel = 'general', question = false } = req.body || {};
        if (!title.trim() || !body.trim()) return fail(res, 400, 'Add a title and some text');

        let course = null;
        if (channel.startsWith('course-')) {
            course = Number(channel.slice(7));
            if (!canSeeCourse(req.user, course)) return fail(res, 403, 'Enrolled students only');
        } else if (!PUBLIC_CHANNELS.includes(channel)) {
            return fail(res, 400, 'Unknown channel');
        }

        const post = await Post.create({
            channel, course, question: !!question,
            title: title.trim().slice(0, 150), body: body.trim().slice(0, 5000),
            authorId: req.user.id, authorName: req.user.name,
            authorRole: req.user.role === 'instructor' ? 'Instructor' : 'Learner'
        });
        res.json({ success: true, post: shape(post.toObject(), req.user.id) });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

Router.post('/community/post/comments', optionalAuth, async (req, res) => {
    try {
        const post = await getPost(req, res);
        if (!post) return;
        const rows = await Comment.find({ post: post._id }).sort({ createdAt: 1 }).lean();
        res.json({
            success: true, comments: rows.map((c) => ({
                _id: c._id, parentId: c.parentId, authorName: c.authorName,
                authorRole: c.authorRole, text: c.text, createdAt: c.createdAt
            }))
        });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

Router.post('/community/comment/create', requireAuth, async (req, res) => {
    try {
        const post = await getPost(req, res);
        if (!post) return;
        if (post.locked) return fail(res, 403, 'This thread is locked');

        const { parentId = null } = req.body;
        const text = String(req.body.text || '').trim().slice(0, 2000);
        if (!text) return fail(res, 400, 'Write something first');
        if (parentId !== null) {
            if (!isId(parentId) || !(await Comment.exists({ _id: parentId, post: post._id }))) {
                return fail(res, 400, 'That reply is not part of this post');
            }
        }

        const c = await Comment.create({
            post: post._id, parentId, text, authorId: req.user.id, authorName: req.user.name,
            authorRole: req.user.role === 'instructor' ? 'Instructor' : 'Learner'
        });
        await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } });
        res.json({
            success: true, comment: {
                _id: c._id, parentId: c.parentId, authorName: c.authorName,
                authorRole: c.authorRole, text: c.text, createdAt: c.createdAt
            }
        });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

// Toggle helper for vote / save
const toggle = (field, flag) => async (req, res) => {
    try {
        const post = await getPost(req, res);
        if (!post) return;
        const on = post[field].includes(req.user.id);
        await Post.updateOne({ _id: post._id }, on ? { $pull: { [field]: req.user.id } } : { $addToSet: { [field]: req.user.id } });
        res.json({ success: true, [flag]: !on });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
};
Router.post('/community/post/vote', requireAuth, toggle('voters', 'voted'));
Router.post('/community/post/save', requireAuth, toggle('savedBy', 'saved'));

Router.post('/community/post/report', requireAuth, async (req, res) => {
    try {
        const post = await getPost(req, res);
        if (!post) return;
        await Post.updateOne({ _id: post._id }, { $addToSet: { reportedBy: req.user.id } });
        res.json({ success: true });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

// Accepted answer: only the person who asked, or an instructor
Router.post('/community/post/accept', requireAuth, async (req, res) => {
    try {
        const post = await getPost(req, res);
        if (!post) return;
        if (!post.question) return fail(res, 400, 'Only questions can have an accepted answer');
        if (post.authorId !== req.user.id && req.user.role !== 'instructor') return fail(res, 403, 'Not allowed');
        const { commentId } = req.body;
        if (!isId(commentId) || !(await Comment.exists({ _id: commentId, post: post._id }))) {
            return fail(res, 400, 'Invalid answer');
        }
        await Post.updateOne({ _id: post._id }, { solvedId: commentId });
        res.json({ success: true });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

// Instructors: pin, unpin, lock, unlock, delete
Router.post('/community/post/moderate', requireAuth, async (req, res) => {
    try {
        if (req.user.role !== 'instructor') return fail(res, 403, 'Instructors only');
        const post = await getPost(req, res);
        if (!post) return;
        const changes = { pin: { pinned: true }, unpin: { pinned: false }, lock: { locked: true }, unlock: { locked: false } };
        const { action } = req.body;
        if (action === 'delete') {
            await Comment.deleteMany({ post: post._id });
            await Post.deleteOne({ _id: post._id });
        } else if (changes[action]) {
            await Post.updateOne({ _id: post._id }, changes[action]);
        } else {
            return fail(res, 400, 'Unknown action');
        }
        res.json({ success: true });
    } catch (e) { console.error(e.message); fail(res, 500, e.message); }
});

module.exports = Router;