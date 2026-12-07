import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';

// Change these if your routes differ
const BLOGS_URL = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/blogs`; // POST
const ALL_BLOGS_ROUTE = '/blogs';
const postRoute = (post) => `/blogs/${post.slug}`;

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : '';

/* ---------- Motion tokens ---------- */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };
const CURVE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

const grid = {
    hidden: {},
    show: { transition: { staggerChildren: 0.04 } },
};
const rise = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

const FOCUS =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA]';

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700&display=swap');

.bl { font-family:'DM Sans',system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
.bl-head { font-family:'Plus Jakarta Sans','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.bl-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,monospace; font-variant-numeric:tabular-nums; }
`;

function Cover({ post }) {
    if (post.image) {
        return (
            <img
                src={post.image}
                alt=""
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-500 ${CURVE} group-hover:scale-[1.03] motion-reduce:transition-none`}
            />
        );
    }
    // No image: show a branded placeholder
    return (
        <div className="flex h-full w-full items-center justify-center bg-zinc-100">
            <span className="bl-head text-4xl font-extrabold text-[#f04800]">SS</span>
        </div>
    );
}

function BlogCard({ post, last }) {
    const meta = [formatDate(post.createdAt), post.readTime ? `${post.readTime} min read` : ''].filter(Boolean);

    return (
        <motion.div variants={rise} className="h-full" whileTap={{ scale: 0.99 }} transition={SPRING}>
            <Link
                to={postRoute(post)}
                className={`group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-colors duration-150 hover:border-zinc-300 md:p-8 ${FOCUS}`}
            >
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                    <Cover post={post} />
                </div>

                {post.category && <span className="mt-6 text-sm font-medium text-blue-600">{post.category}</span>}

                <h3 className="bl-head mt-2 text-xl font-bold leading-snug transition-colors duration-150 group-hover:text-blue-600 md:text-[1.4rem]">
                    {post.title}
                </h3>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-500">{post.excerpt}</p>

                {meta.length > 0 && (
                    <p className="bl-mono mt-auto flex items-center gap-3 pt-6 text-xs text-zinc-500">
                        {meta.map((m, i) => (
                            <React.Fragment key={m}>
                                {i > 0 && <span aria-hidden="true" className="h-3 w-px bg-zinc-200" />}
                                <span>{m}</span>
                            </React.Fragment>
                        ))}
                    </p>
                )}
            </Link>
        </motion.div>
    );
}

function Skeleton({ last }) {
    return (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 md:p-8">
            <div className="aspect-[16/10] animate-pulse rounded-xl bg-zinc-200" />
            <div className="mt-6 h-4 w-1/4 animate-pulse rounded bg-zinc-200" />
            <div className="mt-3 h-6 w-4/5 animate-pulse rounded bg-zinc-200" />
            <div className="mt-3 h-4 w-full animate-pulse rounded bg-zinc-200" />
        </div>
    );
}

// Use on the landing page:  <BlogsSection />   (shows 3 posts; <BlogsSection limit={6} /> for more)
export default function BlogsSection({ limit = 3 }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError(false);
        try {
            const response = await fetch(BLOGS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ limit }),
            });
            if (!response.ok) throw new Error('Request failed');
            const data = await response.json();
            setPosts(Array.isArray(data.blogs) ? data.blogs.slice(0, limit) : []);
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => { load(); }, [load]);

    // Nothing to show yet: leave the section out of the landing page
    if (!loading && !error && posts.length === 0) return null;

    return (
        <MotionConfig reducedMotion="user">
            <section id="blogs" className="bl bg-[#F8F9FA] px-4 py-20 text-zinc-900 md:px-6 md:py-28">
                <style>{css}</style>

                <div className="mx-auto max-w-8xl">

                    <div className="mb-10 grid items-center gap-6 md:grid-cols-3">
                        <div className="hidden md:block" aria-hidden="true" />

                        <h2 className="bl-head text-center text-3xl font-bold leading-[1.1] md:text-5xl">
                            From the blog
                        </h2>

                        <motion.span
                            className="inline-block justify-self-center md:justify-self-end"
                            whileTap={{ scale: 0.98 }}
                            transition={SPRING}
                        >
                            <Link
                                to={ALL_BLOGS_ROUTE}
                                className={`inline-flex h-11 items-center rounded-lg border border-zinc-200 bg-white px-5 text-sm font-semibold transition-colors duration-150 hover:bg-zinc-100 ${FOCUS}`}
                            >
                                View all posts
                            </Link>
                        </motion.span>
                    </div>

                    {error ? (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center md:p-10" role="alert">
                            <p className="text-zinc-500">We couldn't load the blog posts.</p>
                            <motion.button
                                type="button"
                                onClick={load}
                                whileTap={{ scale: 0.98 }}
                                transition={SPRING}
                                className={`mt-4 inline-flex h-11 items-center rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 ${FOCUS}`}
                            >
                                Try again
                            </motion.button>
                        </div>
                    ) : loading ? (
                        <div className="grid gap-6 md:grid-cols-3" aria-busy="true">
                            {Array.from({ length: limit }).map((_, i) => <Skeleton key={i} last={i === limit - 1} />)}
                        </div>
                    ) : (
                        <motion.div
                            className="grid gap-6 md:grid-cols-3"
                            aria-busy="false"
                            variants={grid}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: '-40px' }}
                        >
                            {posts.map((post, i) => (
                                <BlogCard key={post._id || post.slug} post={post} last={i === posts.length - 1} />
                            ))}
                        </motion.div>
                    )}
                </div>
            </section>
        </MotionConfig>
    );
}