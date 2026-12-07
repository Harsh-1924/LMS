import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, MotionConfig, useScroll, useSpring, useReducedMotion } from 'framer-motion';

// Change these if your routes differ
const BLOGS_URL = `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/lms/blogs`; // POST /lms/blogs/:slug for one post, POST /lms/blogs for the list
const ALL_BLOGS_ROUTE = '/blogs';
const postRoute = (post) => `/blogs/${post.slug}`;

/* Motion: only transform and opacity are animated. MotionConfig below respects prefers-reduced-motion. */
const EASE = [0.22, 1, 0.36, 1];
const SPRING = { type: 'spring', stiffness: 500, damping: 30 };

const rise = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};
const group = {
    hidden: {},
    show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
};

// Fonts apply to this page only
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

const chipCls = 'rounded-full border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2563EB]';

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
    return (
        <div className="flex h-full w-full items-center justify-center bg-[#F4F4F5]">
            <span className="text-4xl font-bold tracking-tight text-[#2563EB]/25">SS</span>
        </div>
    );
}

// Plain text only (no HTML is rendered, so post content can't inject scripts).
// A blank line starts a new paragraph. A line starting with "## " is a heading.
function Body({ text }) {
    const blocks = String(text || '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    return blocks.map((block, i) =>
        block.startsWith('## ') ? (
            <h2 key={i} className="mt-12 text-2xl font-bold leading-snug first:mt-0 md:text-3xl">{block.slice(3)}</h2>
        ) : (
            <p key={i} className="mt-5 whitespace-pre-line text-lg leading-8 text-[#18181B]/90 first:mt-0">{block}</p>
        )
    );
}

function RelatedCard({ post }) {
    return (
        <motion.div className="h-full" variants={rise} whileTap={{ scale: 0.98 }} transition={SPRING}>
            <Link
                to={postRoute(post)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-150 hover:border-[#D4D4D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F9FA]"
            >
                <div className="aspect-[16/9] overflow-hidden bg-[#F4F4F5]">
                    <Cover post={post} />
                </div>
                <div className="flex flex-1 flex-col p-6">
                    <p className="lms-mono text-xs text-[#71717A]">{formatDate(post.createdAt)}</p>
                    <h3 className="mt-2 text-lg font-bold leading-snug transition-colors duration-150 group-hover:text-[#2563EB]">{post.title}</h3>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#2563EB]">
                        Read more
                        <span aria-hidden="true" className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                    </span>
                </div>
            </Link>
        </motion.div>
    );
}

function StateBox({ title, text, children }) {
    return (
        <div className="mx-auto max-w-xl px-5 py-24 text-center" role="alert">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="mt-3 text-[#71717A]">{text}</p>
            {children}
        </div>
    );
}

const primaryBtn =
    'mt-6 inline-block rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2';

// Thin bar at the top of the screen that fills as you read. It scales with transform, not width.
function ReadingProgress() {
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 400, damping: 40, restDelta: 0.001 });
    if (reduce) return null;
    return <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-[#2563EB]" style={{ scaleX }} />;
}

function Page({ children }) {
    return (
        <MotionConfig reducedMotion="user">
            <div className="lms-page min-h-screen bg-[#F8F9FA] text-[#18181B]">
                <style>{css}</style>
                {children}
            </div>
        </MotionConfig>
    );
}

export default function BlogDetail() {
    const { slug } = useParams();
    const [post, setPost] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [copied, setCopied] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError(false);
        setPost(null);
        setRelated([]);
        try {
            const response = await fetch(`${BLOGS_URL}/${encodeURIComponent(slug)}`, { method: 'POST' });
            if (response.status === 404) return;
            if (!response.ok) throw new Error('Request failed');
            const data = await response.json();
            setPost(data.blog || null);

            // More posts: failing here should not break the page
            try {
                const res = await fetch(BLOGS_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ limit: 4 }),
                });
                if (res.ok) {
                    const list = await res.json();
                    const others = Array.isArray(list.blogs) ? list.blogs.filter((b) => b.slug !== slug) : [];
                    setRelated(others.slice(0, 3));
                }
            } catch (e) {
                /* ignore */
            }
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [slug]);

    useEffect(() => { load(); }, [load]);

    // Tab title, and back to the top when moving between posts
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);
    useEffect(() => {
        if (!post) return undefined;
        const previous = document.title;
        document.title = `${post.title} | Sneak Smart`;
        return () => { document.title = previous; };
    }, [post]);

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            /* clipboard blocked: nothing to do */
        }
    };

    if (loading) {
        return (
            <Page>
                <div aria-busy="true">
                    <div className="mx-auto max-w-3xl px-5 pt-12 md:px-8">
                        <div className="h-4 w-24 animate-pulse rounded bg-[#E4E4E7]" />
                        <div className="mt-8 h-10 w-4/5 animate-pulse rounded bg-[#E4E4E7]" />
                        <div className="mt-3 h-10 w-2/3 animate-pulse rounded bg-[#E4E4E7]" />
                    </div>
                    <div className="mx-auto mt-10 max-w-3xl px-5 md:px-8">
                        <div className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-8 md:p-12">
                            <div className="h-5 w-full animate-pulse rounded bg-[#E4E4E7]" />
                            <div className="h-5 w-11/12 animate-pulse rounded bg-[#E4E4E7]" />
                            <div className="h-5 w-4/5 animate-pulse rounded bg-[#E4E4E7]" />
                        </div>
                    </div>
                </div>
            </Page>
        );
    }

    if (error) {
        return (
            <Page>
                <StateBox title="Something went wrong" text="We couldn't load this post. Check your connection and try again.">
                    <motion.button type="button" onClick={load} className={primaryBtn} whileTap={{ scale: 0.98 }} transition={SPRING}>Try again</motion.button>
                </StateBox>
            </Page>
        );
    }

    if (!post) {
        return (
            <Page>
                <StateBox title="We couldn't find this post" text="It may have been removed or the link is wrong.">
                    <motion.span className="inline-block" whileTap={{ scale: 0.98 }} transition={SPRING}>
                        <Link to={ALL_BLOGS_ROUTE} className={primaryBtn}>Back to all posts</Link>
                    </motion.span>
                </StateBox>
            </Page>
        );
    }

    const meta = [formatDate(post.createdAt), post.readTime ? `${post.readTime} min read` : '', post.author]
        .filter(Boolean)
        .join('  ·  ');

    return (
        <Page>
            <ReadingProgress />

            <motion.header
                className="mx-auto max-w-3xl px-5 pt-8 md:px-8 md:pt-12"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
            >
                <motion.span className="-ml-2 inline-flex" whileTap={{ scale: 0.98 }} transition={SPRING}>
                    <Link
                        to={ALL_BLOGS_ROUTE}
                        className="group inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-[#71717A] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                        <span aria-hidden="true" className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5 motion-reduce:transition-none">←</span> All posts
                    </Link>
                </motion.span>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                    {post.category && <span className={chipCls}>{post.category}</span>}
                    {meta && <span className="lms-mono text-xs text-[#71717A]">{meta}</span>}
                </div>

                <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">{post.title}</h1>
                {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-[#71717A]">{post.excerpt}</p>}
            </motion.header>

            <main>
                {post.image && (
                    <div className="mx-auto mt-10 max-w-4xl px-5 md:px-8">
                        <motion.div
                            className="aspect-[16/9] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: EASE, delay: 0.08 }}
                        >
                            <img src={post.image} alt="" className="h-full w-full object-cover" />
                        </motion.div>
                    </div>
                )}

                <article className="mx-auto mt-8 max-w-3xl px-5 pb-8 md:px-8">
                    <motion.div
                        className="rounded-2xl border border-[#E4E4E7] bg-white px-6 py-8 md:px-12 md:py-12"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: EASE, delay: 0.12 }}
                    >
                        <Body text={post.content || post.excerpt} />

                        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-6">
                            <Link
                                to={ALL_BLOGS_ROUTE}
                                className="text-sm font-semibold transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                            >
                                ← Back to all posts
                            </Link>
                            <motion.button
                                type="button"
                                onClick={copyLink}
                                whileTap={{ scale: 0.98 }}
                                transition={SPRING}
                                className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-2 text-sm font-semibold transition-colors duration-150 hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                            >
                                <motion.span
                                    key={copied ? 'copied' : 'idle'}
                                    className="inline-flex items-center gap-2"
                                    initial={{ scale: 0.85, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={SPRING}
                                >
                                    {copied && (
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
                                    )}
                                    {copied ? 'Link copied' : 'Copy link'}
                                </motion.span>
                            </motion.button>
                        </div>
                    </motion.div>
                </article>

                {related.length > 0 && (
                    <section className="mx-auto max-w-6xl px-5 pb-20 pt-10 md:px-8" aria-labelledby="more-posts">
                        <h2 id="more-posts" className="text-xl font-semibold md:text-2xl">More posts</h2>
                        <motion.div
                            className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                            variants={group}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, margin: '-48px' }}
                        >
                            {related.map((p) => <RelatedCard key={p._id || p.slug} post={p} />)}
                        </motion.div>
                    </section>
                )}
            </main>
        </Page>
    );
}