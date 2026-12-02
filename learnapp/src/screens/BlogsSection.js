import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

// Change these if your routes differ
const BLOGS_URL = 'http://localhost:5000/lms/blogs'; // POST
const ALL_BLOGS_ROUTE = '/blogs';
const postRoute = (post) => `/blogs/${post.slug}`;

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
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
        );
    }
    // No image: show a branded placeholder
    return (
        <div className="flex h-full w-full items-center justify-center bg-[#0a0a0a]">
            <span className="text-4xl font-extrabold tracking-tight text-[#f04800]">SS</span>
        </div>
    );
}

function BlogCard({ post, last }) {
    return (
        <Link
            to={postRoute(post)}
            className={`group flex flex-col p-6 md:p-10 ${last ? '' : 'border-b border-black/10 md:border-b-0 md:border-r'}`}
        >
            <div className="aspect-[16/10] overflow-hidden bg-black/5">
                <Cover post={post} />
            </div>

            {post.category && <span className="mt-6 text-sm text-[#f04800]">{post.category}</span>}

            <h3 className="mt-2 text-xl font-bold leading-snug transition group-hover:text-[#f04800] md:text-2xl">
                {post.title}
            </h3>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-black/70">{post.excerpt}</p>

            <p className="mt-auto pt-6 text-xs text-black/50">
                {[formatDate(post.createdAt), post.readTime ? `${post.readTime} min read` : '']
                    .filter(Boolean)
                    .join('  ·  ')}
            </p>
        </Link>
    );
}

function Skeleton({ last }) {
    return (
        <div className={`p-6 md:p-10 ${last ? '' : 'border-b border-black/10 md:border-b-0 md:border-r'}`}>
            <div className="aspect-[16/10] animate-pulse bg-black/10" />
            <div className="mt-6 h-4 w-1/4 animate-pulse bg-black/10" />
            <div className="mt-3 h-6 w-4/5 animate-pulse bg-black/10" />
            <div className="mt-3 h-4 w-full animate-pulse bg-black/10" />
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
        <section id="blogs" className="bg-white py-20 text-black">
            <div className="md:mx-6 ">
                <div className="flex flex-wrap items-end justify-between gap-4  p-6 md:p-10">
                    <h2 className="text-3xl font-bold leading-tight md:text-5xl">
                        From the
                        <br />
                        blog
                    </h2>
                    <Link
                        to={ALL_BLOGS_ROUTE}
                        className="border border-black/20 px-6 py-3 text-sm font-semibold transition hover:border-[#f04800] hover:bg-[#f04800] hover:text-white"
                    >
                        View all posts
                    </Link>
                </div>

                {error ? (
                    <div className="p-6 text-center md:p-10" role="alert">
                        <p className="text-black/70">We couldn't load the blog posts.</p>
                        <button
                            type="button"
                            onClick={load}
                            className="mt-4 bg-[#f04800] px-6 py-3 text-sm font-semibold text-white hover:brightness-110"
                        >
                            Try again
                        </button>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3" aria-busy={loading}>
                        {loading
                            ? Array.from({ length: limit }).map((_, i) => <Skeleton key={i} last={i === limit - 1} />)
                            : posts.map((post, i) => (
                                <BlogCard key={post._id || post.slug} post={post} last={i === posts.length - 1} />
                            ))}
                    </div>
                )}
            </div>
        </section>
    );
}