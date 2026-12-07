import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import Footer from '../component/Footer';
import NavBar from '../screens/NavBar';

// Change these if your routes differ
const BLOGS_URL = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/blogs`; // POST
const postRoute = (post) => `/blogs/${post.slug}`;
const FETCH_LIMIT = 50; // how many posts to ask the server for
const PAGE_SIZE = 6; // cards shown before "Load more"

/* Motion: only transform and opacity are animated. MotionConfig below respects prefers-reduced-motion. */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

// Fonts apply to this page only, so the site NavBar and Footer keep their own
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700&display=swap');
.lms-page { font-family:'DM Sans',system-ui,sans-serif; line-height:1.6; }
.lms-page h1, .lms-page h2, .lms-page h3 { font-family:'Plus Jakarta Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
.lms-mono { font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-variant-numeric:tabular-nums; }
`;

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : '';

function Cover({ post }) {
    if (post.image) {
        return (
            <img
                src={post.image}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
            />
        );
    }
    // No image: show a quiet branded placeholder
    return (
        <div className="flex h-full w-full items-center justify-center bg-[#F4F4F5]">
            <span className="text-4xl font-bold tracking-tight text-[#2563EB]/25">SS</span>
        </div>
    );
}

const chipCls = 'rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#18181B]';
const arrowCls = 'transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none';

// Big post: image on the left, details on the right
function FeaturedPost({ post }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING}
        >
            <Link
                to={postRoute(post)}
                className="group grid overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-150 hover:border-[#D4D4D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA] md:grid-cols-2"
            >
                <div className="aspect-[16/10] overflow-hidden bg-[#F4F4F5] md:aspect-auto md:min-h-[320px]">
                    <Cover post={post} />
                </div>

                <div className="flex flex-col justify-center p-6 md:p-10">
                    <div className="flex flex-wrap items-center gap-3">
                        {post.category && <span className={chipCls}>{post.category}</span>}
                        <span className="lms-mono text-xs text-[#71717A]">{formatDate(post.createdAt)}</span>
                    </div>

                    <h2 className="mt-4 text-3xl font-bold leading-tight transition-colors duration-150 group-hover:text-[#2563EB] md:text-4xl">
                        {post.title}
                    </h2>

                    <p className="mt-4 line-clamp-4 leading-relaxed text-[#71717A]">{post.excerpt}</p>

                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB]">
                        Read article
                        <span aria-hidden="true" className={arrowCls}>→</span>
                    </span>
                </div>
            </Link>
        </motion.div>
    );
}

// Small card for the grid
function PostCard({ post, index }) {
    return (
        <motion.div
            className="h-full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE, delay: Math.min(index % PAGE_SIZE, 8) * 0.04 } }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING}
        >
            <Link
                to={postRoute(post)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-150 hover:border-[#D4D4D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA]"
            >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#F4F4F5]">
                    <Cover post={post} />
                    {post.category && (
                        <span className="absolute bottom-3 left-3 rounded-full border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#18181B]">
                            {post.category}
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                    <p className="lms-mono text-xs text-[#71717A]">
                        {[formatDate(post.createdAt), post.readTime ? `${post.readTime} min read` : '']
                            .filter(Boolean)
                            .join('  ·  ')}
                    </p>
                    <h3 className="mt-2 text-lg font-bold leading-snug transition-colors duration-150 group-hover:text-[#2563EB]">
                        {post.title}
                    </h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#71717A]">{post.excerpt}</p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#2563EB]">
                        Read more
                        <span aria-hidden="true" className={arrowCls}>→</span>
                    </span>
                </div>
            </Link>
        </motion.div>
    );
}

function Skeleton() {
    return (
        <div aria-hidden="true">
            <div className="grid overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white md:grid-cols-2">
                <div className="aspect-[16/10] animate-pulse bg-[#E4E4E7] md:aspect-auto md:min-h-[320px]" />
                <div className="self-center p-6 md:p-10">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-[#E4E4E7]" />
                    <div className="mt-4 h-9 w-4/5 animate-pulse rounded bg-[#E4E4E7]" />
                    <div className="mt-4 h-4 w-full animate-pulse rounded bg-[#E4E4E7]" />
                    <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-[#E4E4E7]" />
                </div>
            </div>
            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
                        <div className="aspect-[16/9] animate-pulse bg-[#E4E4E7]" />
                        <div className="space-y-3 p-6">
                            <div className="h-3 w-1/3 animate-pulse rounded bg-[#E4E4E7]" />
                            <div className="h-5 w-4/5 animate-pulse rounded bg-[#E4E4E7]" />
                            <div className="h-4 w-full animate-pulse rounded bg-[#E4E4E7]" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Blogs() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [visible, setVisible] = useState(PAGE_SIZE);

    const load = useCallback(async () => {
        setLoading(true);
        setError(false);
        try {
            const response = await fetch(BLOGS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ limit: FETCH_LIMIT }),
            });
            if (!response.ok) throw new Error('Request failed');
            const data = await response.json();
            setPosts(Array.isArray(data.blogs) ? data.blogs : []);
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    // Newest first: the newest becomes the big post, the rest go in the grid
    const sorted = useMemo(
        () => [...posts].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
        [posts]
    );
    const featured = sorted[0];
    const rest = sorted.slice(1);

    return (
        <MotionConfig reducedMotion="user">
            <NavBar />
            <div className="lms-page min-h-screen bg-[#F8F9FA] text-[#18181B]">
                <style>{css}</style>

                <header className="px-5 pb-10 pt-12 md:px-8 md:pb-12 md:pt-16">
                    <motion.div
                        className="mx-auto max-w-full"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                    >
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#2563EB]">Blog</p>
                        <h1 className="mt-3 text-3xl font-bold md:text-5xl">
                            Insights &amp; updates
                        </h1>
                        <p className="mt-4 max-w-2xl leading-relaxed text-[#71717A]">
                            Guides, tips and news on learning to code, building your career and what's new at Sneak Smart.
                        </p>
                    </motion.div>
                </header>

                <main className="mx-auto max-w-full px-5 pb-20 md:px-8 md:pb-24" aria-busy={loading}>
                    {loading ? (
                        <Skeleton />
                    ) : error ? (
                        <div className="py-16 text-center" role="alert">
                            <p className="text-[#71717A]">We couldn't load the blog posts.</p>
                            <motion.button
                                type="button"
                                onClick={load}
                                whileTap={{ scale: 0.98 }}
                                transition={SPRING}
                                className="mt-4 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                            >
                                Try again
                            </motion.button>
                        </div>
                    ) : !featured ? (
                        <p className="py-16 text-center text-[#71717A]">No posts yet. Check back soon.</p>
                    ) : (
                        <>
                            <FeaturedPost post={featured} />

                            {rest.length > 0 && (
                                <section className="mt-16 md:mt-20" aria-labelledby="latest-posts">
                                    <h2 id="latest-posts" className="text-xl font-semibold md:text-2xl">Latest posts</h2>

                                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {rest.slice(0, visible).map((post, i) => (
                                            <PostCard key={post._id || post.slug} post={post} index={i} />
                                        ))}
                                    </div>

                                    {rest.length > visible && (
                                        <div className="mt-10 text-center">
                                            <motion.button
                                                type="button"
                                                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                                                whileTap={{ scale: 0.98 }}
                                                transition={SPRING}
                                                className="rounded-xl border border-[#E4E4E7] bg-white px-6 py-3 text-sm font-semibold transition-colors duration-150 hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                                            >
                                                Load more
                                            </motion.button>
                                        </div>
                                    )}
                                </section>
                            )}
                        </>
                    )}
                </main>
            </div>
            <Footer />
        </MotionConfig>
    );
}