import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavBar from '../screens/NavBar';               // adjust paths to match your project
import Footer from '../component/Footer';

const API = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/community`; // change if your router is mounted elsewhere

const PUBLIC_CHANNELS = [
    { id: 'all', label: 'All posts' },
    { id: 'general', label: 'General' },
    { id: 'qa', label: 'Course Q&A' },
    { id: 'intro', label: 'Introductions' },
    { id: 'feedback', label: 'Feedback' },
    { id: 'showcase', label: 'Project Showcase' },
];
const FILTERS = [['latest', 'Latest'], ['top', 'Top'], ['unanswered', 'Unanswered'], ['saved', 'Saved']];

// Sample sidebar content until events and the leaderboard get their own backend
// const EVENTS = [
//     { id: 1, title: 'Live Q&A: Java collections', when: 'Sat, 7 Dec · 6:00 PM', going: 38 },
//     { id: 2, title: 'C++ study group', when: 'Mon, 9 Dec · 7:30 PM', going: 21 },
//     { id: 3, title: 'AMA with an instructor', when: 'Fri, 13 Dec · 5:00 PM', going: 64 },
// ];
// const LEADERS = [['Rohan', 480], ['Meera', 355], ['Aarav', 290], ['Kabir', 240]];

async function api(path, body = {}) {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { 'auth-token': token } : {}) },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) {
        const err = new Error(data.error || 'Something went wrong');
        err.status = res.status;
        throw err;
    }
    return data;
}

const ago = (iso) => {
    const s = Math.max(1, Math.floor((Date.now() - new Date(iso)) / 1000));
    if (s < 60) return 'Just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const Avatar = ({ name }) => (
    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[#0a0a0a] text-xs font-bold text-white">
        {(name || '?')[0]}
    </span>
);
const Role = ({ role }) => (
    <span className={`text-xs ${role === 'Learner' ? 'text-black/50' : 'font-semibold text-[#f04800]'}`}>{role}</span>
);
const btn = 'text-sm text-black/60 transition hover:text-[#f04800] disabled:opacity-50';
const input = 'w-full border border-black/15 px-3 py-2 text-sm focus:border-[#f04800] focus:outline-none';

function Comment({ post, list, c, depth, canAccept, onReply, onAccept }) {
    const [open, setOpen] = useState(false);
    const [text, setText] = useState('');
    const solved = post.solvedId === c._id;
    const kids = list.filter((k) => k.parentId === c._id);

    const send = async () => {
        if (!text.trim()) return;
        await onReply(c._id, text.trim());
        setText('');
        setOpen(false);
    };

    return (
        <div className={depth ? 'ml-4 border-l border-black/10 pl-4' : ''}>
            <div className={`mt-4 ${solved ? 'border-l-2 border-green-600 bg-green-50 p-3' : ''}`}>
                <div className="flex items-center gap-2">
                    <Avatar name={c.authorName} />
                    <span className="text-sm font-semibold">{c.authorName}</span>
                    <Role role={c.authorRole} />
                    <span className="text-xs text-black/40">{ago(c.createdAt)}</span>
                    {solved && <span className="ml-auto text-xs font-semibold text-green-700">✓ Accepted answer</span>}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{c.text}</p>
                <div className="mt-2 flex gap-4">
                    {!post.locked && <button className={btn} onClick={() => setOpen(!open)}>Reply</button>}
                    {canAccept && !solved && <button className={btn} onClick={() => onAccept(c._id)}>Mark as answer</button>}
                </div>
                {open && (
                    <div className="mt-2 flex gap-2">
                        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Reply to ${c.authorName}`}
                            className="min-w-0 flex-1 border border-black/15 px-3 py-2 text-sm focus:border-[#f04800] focus:outline-none" />
                        <button onClick={send} className="bg-[#f04800] px-4 text-sm font-semibold text-white">Send</button>
                    </div>
                )}
            </div>
            {depth < 3 && kids.map((k) => (
                <Comment key={k._id} post={post} list={list} c={k} depth={depth + 1} canAccept={canAccept} onReply={onReply} onAccept={onAccept} />
            ))}
        </div>
    );
}

export default function Community() {
    const navigate = useNavigate();
    const [me, setMe] = useState({ loggedIn: false, role: null, name: '', groups: [] });
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [channel, setChannel] = useState('all');
    const [filter, setFilter] = useState('latest');
    const [query, setQuery] = useState('');
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(null);
    const [comments, setComments] = useState({});
    const [reply, setReply] = useState('');
    const [composing, setComposing] = useState(false);
    const [draft, setDraft] = useState({ title: '', body: '', channel: 'general', question: false });
    const [rsvp, setRsvp] = useState({});

    const instructor = me.role === 'instructor';
    const goLogin = () => navigate('/login');

    // Who am I, and which cohort groups can I open?
    useEffect(() => { api('me').then(setMe).catch(() => { }); }, []);

    // Wait a moment after typing before searching
    useEffect(() => {
        const t = setTimeout(() => setSearch(query), 300);
        return () => clearTimeout(t);
    }, [query]);

    const loadPosts = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await api('posts', { channel, filter, query: search });
            setPosts(data.posts);
        } catch (e) {
            setPosts([]);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [channel, filter, search]);

    useEffect(() => { loadPosts(); }, [loadPosts, me.loggedIn]);

    const patch = (id, fn) => setPosts((ps) => ps.map((p) => (p._id === id ? { ...p, ...fn(p) } : p)));

    // Run an action that needs a login. Visitors are sent to the login page.
    const guarded = async (run) => {
        if (!me.loggedIn) return goLogin();
        setNotice('');
        try { await run(); } catch (e) { setNotice(e.message); loadPosts(); }
    };

    const vote = (p) => guarded(async () => {
        patch(p._id, (x) => ({ voted: !x.voted, votes: x.votes + (x.voted ? -1 : 1) }));
        await api('post/vote', { postId: p._id });
    });
    const save = (p) => guarded(async () => {
        patch(p._id, (x) => ({ saved: !x.saved }));
        await api('post/save', { postId: p._id });
    });
    const report = (p) => guarded(async () => {
        patch(p._id, () => ({ reported: true }));
        await api('post/report', { postId: p._id });
    });
    const moderate = (p, action) => guarded(async () => {
        await api('post/moderate', { postId: p._id, action });
        loadPosts();
    });
    const accept = (p, commentId) => guarded(async () => {
        await api('post/accept', { postId: p._id, commentId });
        patch(p._id, () => ({ solvedId: commentId }));
    });

    const toggleOpen = async (p) => {
        if (open === p._id) return setOpen(null);
        setOpen(p._id);
        setReply('');
        try {
            const data = await api('post/comments', { postId: p._id });
            setComments((c) => ({ ...c, [p._id]: data.comments }));
        } catch (e) { setNotice(e.message); }
    };

    const addComment = (p, parentId, text) => guarded(async () => {
        const data = await api('comment/create', { postId: p._id, parentId, text });
        setComments((c) => ({ ...c, [p._id]: [...(c[p._id] || []), data.comment] }));
        patch(p._id, (x) => ({ commentCount: x.commentCount + 1 }));
    });

    const publish = () => guarded(async () => {
        await api('post/create', draft);
        setDraft({ title: '', body: '', channel: 'general', question: false });
        setComposing(false);
        loadPosts();
    });

    const channelLabel = (id) =>
        [...PUBLIC_CHANNELS, ...me.groups].find((c) => c.id === id)?.label || id.replace('course-', 'Course ');
    const chip = (id) =>
        `px-3 py-2 text-left text-sm transition ${channel === id ? 'bg-[#0a0a0a] text-white' : 'hover:bg-black/5'}`;

    return (
        <>
            <NavBar />
            <main className="bg-white text-black">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 px-6 py-12 md:px-16 md:py-16">
                    <div>
                        <h1 className="text-4xl font-bold leading-tight md:text-6xl">Community</h1>
                        <p className="mt-3 max-w-xl text-black/70">Ask questions, share projects and learn together with other Sneak Smart students.</p>
                    </div>
                    <button onClick={() => (me.loggedIn ? setComposing(!composing) : goLogin())}
                        className="bg-[#f04800] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110">
                        {!me.loggedIn ? 'Log in to post' : composing ? 'Cancel' : 'Start a discussion'}
                    </button>
                </header>

                <div className="grid md:mx-6 md:border-x md:border-black/10 lg:grid-cols-12">
                    {/* Channels */}
                    <aside className="border-b border-black/10 p-6 lg:col-span-3 lg:border-b-0 lg:border-r lg:p-8">
                        <div className="lg:sticky lg:top-24">
                            <p className="mb-3 text-sm text-black/50">Channels</p>
                            <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                                {PUBLIC_CHANNELS.map((c) => (
                                    <button key={c.id} onClick={() => setChannel(c.id)} className={chip(c.id)}>{c.label}</button>
                                ))}
                            </div>

                            <p className="mb-3 mt-6 text-sm text-black/50">Course groups</p>
                            {me.groups.length > 0 ? (
                                <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                                    {me.groups.map((g) => (
                                        <button key={g.id} onClick={() => setChannel(g.id)} className={chip(g.id)}>🔒 {g.label}</button>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm leading-relaxed text-black/60">
                                    🔒 Private groups for students of each course.
                                    {!me.loggedIn && <> <button onClick={goLogin} className="font-semibold text-[#f04800] hover:underline">Log in</button> to see yours.</>}
                                </p>
                            )}
                        </div>
                    </aside>

                    {/* Feed */}
                    <section className="p-6 lg:col-span-9 lg:p-8">
                        {!me.loggedIn && (
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-black/10 bg-black/[0.03] p-4">
                                <p className="text-sm text-black/70">You're viewing as a guest. Log in to post, reply and vote.</p>
                                <button onClick={goLogin} className="bg-[#0a0a0a] px-4 py-2 text-sm font-semibold text-white">Log in</button>
                            </div>
                        )}
                        {notice && <p role="alert" className="mb-4 bg-red-50 px-4 py-3 text-sm text-red-700">{notice}</p>}

                        {composing && me.loggedIn && (
                            <div className="mb-6 space-y-3 border border-black/15 p-4">
                                <input className={input} placeholder="Title" maxLength={150} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                                <textarea className={`${input} min-h-[110px]`} placeholder="What do you want to discuss?" maxLength={5000}
                                    value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
                                <div className="flex flex-wrap items-center gap-4">
                                    <select className="border border-black/15 px-3 py-2 text-sm" value={draft.channel} onChange={(e) => setDraft({ ...draft, channel: e.target.value })}>
                                        {[...PUBLIC_CHANNELS.filter((c) => c.id !== 'all'), ...me.groups].map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                                    </select>
                                    <label className="flex items-center gap-2 text-sm">
                                        <input type="checkbox" checked={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.checked })} />
                                        This is a question
                                    </label>
                                    <button onClick={publish} className="ml-auto bg-[#f04800] px-5 py-2 text-sm font-semibold text-white">Post</button>
                                </div>
                            </div>
                        )}

                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <input className={`${input} max-w-xs`} placeholder="Search discussions" aria-label="Search discussions"
                                value={query} onChange={(e) => setQuery(e.target.value)} />
                            <div className="flex gap-1">
                                {FILTERS.map(([id, text]) => (
                                    <button key={id} onClick={() => (id === 'saved' && !me.loggedIn ? goLogin() : setFilter(id))}
                                        className={`px-3 py-2 text-sm transition ${filter === id ? 'border-b-2 border-[#f04800] font-semibold' : 'text-black/60 hover:text-black'}`}>
                                        {text}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading && <p className="py-16 text-center text-black/50" aria-busy="true">Loading discussions…</p>}
                        {!loading && error && (
                            <div className="py-16 text-center" role="alert">
                                <p className="text-black/70">{error}</p>
                                <button onClick={loadPosts} className="mt-4 bg-[#f04800] px-5 py-2 text-sm font-semibold text-white">Try again</button>
                            </div>
                        )}
                        {!loading && !error && posts.length === 0 && (
                            <p className="py-16 text-center text-black/60">No discussions here yet. Be the first to post.</p>
                        )}

                        <div className="space-y-4">
                            {!loading && !error && posts.map((p) => {
                                const list = comments[p._id] || [];
                                return (
                                    <article key={p._id} className={`border p-5 ${p.pinned ? 'border-[#f04800]/40 bg-[#f04800]/5' : 'border-black/10'}`}>
                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                            {p.pinned && <span className="font-semibold text-[#f04800]">📌 Pinned</span>}
                                            {p.locked && <span className="text-black/60">🔒 Locked</span>}
                                            <span className="bg-black/5 px-2 py-1">{channelLabel(p.channel)}</span>
                                            {p.question && <span className={p.solvedId ? 'font-semibold text-green-700' : 'text-black/60'}>{p.solvedId ? '✓ Solved' : 'Question'}</span>}
                                        </div>
                                        <h2 className="mt-3 text-lg font-bold leading-snug">{p.title}</h2>
                                        <div className="mt-2 flex items-center gap-2">
                                            <Avatar name={p.authorName} /><span className="text-sm font-semibold">{p.authorName}</span><Role role={p.authorRole} />
                                            <span className="text-xs text-black/40">{ago(p.createdAt)}</span>
                                        </div>
                                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-black/80">{p.body}</p>

                                        <div className="mt-4 flex flex-wrap items-center gap-5">
                                            <button onClick={() => vote(p)} aria-pressed={p.voted}
                                                className={`text-sm font-semibold transition ${p.voted ? 'text-[#f04800]' : 'text-black/60 hover:text-[#f04800]'}`}>
                                                ▲ {p.votes}
                                            </button>
                                            <button className={btn} onClick={() => toggleOpen(p)}>
                                                💬 {p.commentCount} {p.commentCount === 1 ? 'reply' : 'replies'}
                                            </button>
                                            <button className={`${btn} ${p.saved ? '!text-[#f04800]' : ''}`} onClick={() => save(p)}>
                                                {p.saved ? '★ Saved' : '☆ Save'}
                                            </button>
                                            <button className={`${btn} ml-auto`} disabled={p.reported} onClick={() => report(p)}>
                                                {p.reported ? 'Reported' : 'Report'}
                                            </button>
                                        </div>

                                        {instructor && (
                                            <div className="mt-3 flex gap-4 border-t border-black/10 pt-3 text-xs">
                                                <span className="text-black/40">Instructor</span>
                                                <button className={btn} onClick={() => moderate(p, p.pinned ? 'unpin' : 'pin')}>{p.pinned ? 'Unpin' : 'Pin'}</button>
                                                <button className={btn} onClick={() => moderate(p, p.locked ? 'unlock' : 'lock')}>{p.locked ? 'Unlock' : 'Lock'}</button>
                                                <button className={btn} onClick={() => window.confirm('Delete this post and its replies?') && moderate(p, 'delete')}>Delete</button>
                                            </div>
                                        )}

                                        {open === p._id && (
                                            <div className="mt-4 border-t border-black/10 pt-2">
                                                {list.filter((c) => c.parentId === null).map((c) => (
                                                    <Comment key={c._id} post={p} list={list} c={c} depth={0}
                                                        canAccept={p.question && (p.mine || instructor)}
                                                        onReply={(parentId, text) => addComment(p, parentId, text)}
                                                        onAccept={(cid) => accept(p, cid)} />
                                                ))}
                                                {list.length === 0 && <p className="mt-4 text-sm text-black/50">No replies yet.</p>}
                                                {!p.locked && (
                                                    <div className="mt-4 flex gap-2">
                                                        <input className={`${input} flex-1`} placeholder={me.loggedIn ? 'Write a reply' : 'Log in to reply'}
                                                            value={reply} onChange={(e) => setReply(e.target.value)} onFocus={() => !me.loggedIn && goLogin()} />
                                                        <button className="bg-[#0a0a0a] px-4 text-sm font-semibold text-white"
                                                            onClick={async () => { if (reply.trim()) { await addComment(p, null, reply.trim()); setReply(''); } }}>Reply</button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    </section>

                    {/* Events + leaderboard (sample data for now) */}
                    {/* <aside className="border-t border-black/10 p-6 lg:col-span-3 lg:border-l lg:border-t-0 lg:p-8">
                        <div className="lg:sticky lg:top-24">
                            <p className="mb-3 text-sm text-black/50">Upcoming events</p>
                            <ul className="space-y-4">
                                {EVENTS.map((e) => (
                                    <li key={e.id} className="border border-black/10 p-4">
                                        <p className="text-sm font-semibold">{e.title}</p>
                                        <p className="mt-1 text-xs text-black/60">{e.when}</p>
                                        <div className="mt-3 flex items-center justify-between">
                                            <span className="text-xs text-black/50">{e.going + (rsvp[e.id] ? 1 : 0)} going</span>
                                            <button onClick={() => (me.loggedIn ? setRsvp({ ...rsvp, [e.id]: !rsvp[e.id] }) : goLogin())}
                                                className={`px-3 py-1 text-xs font-semibold transition ${rsvp[e.id] ? 'bg-[#0a0a0a] text-white' : 'border border-black/20 hover:border-[#f04800] hover:text-[#f04800]'}`}>
                                                {rsvp[e.id] ? "You're going" : me.loggedIn ? 'RSVP' : 'Log in to RSVP'}
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <p className="mb-3 mt-8 text-sm text-black/50">Top contributors</p>
                            <ol className="space-y-3">
                                {LEADERS.map(([name, pts], i) => (
                                    <li key={name} className="flex items-center gap-3 text-sm">
                                        <span className="w-4 text-black/40">{i + 1}</span><Avatar name={name} />
                                        <span className="flex-1 font-medium">{name}</span>
                                        <span className="font-semibold text-[#f04800]">{pts}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </aside> */}
                </div>
            </main>
            <Footer />
        </>
    );
}