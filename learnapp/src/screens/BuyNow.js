import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export default function BuyNow() {
  const { courseid } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  useEffect(() => {
    let active = true;
    apiFetch(`/lms/subject/${courseid}`, { method: 'POST' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Course not found'))))
      .then((data) => {
        if (active) setCourse(data.subject || null);
      })
      .catch(() => {
        if (active) setError('Could not load this course.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseid]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = isAuthenticated
        ? { courseCode: Number(courseid) }
        : { ...form, courseCode: Number(courseid) };

      const res = await apiFetch('/lms/orders/create', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Could not submit your request.');
      } else {
        setDone(true);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
        <p className="text-white/70">Loading course...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold mb-2">Course unavailable</h1>
        <p className="text-white/70 mb-6">{error || 'This course could not be found.'}</p>
        <Link to="/courses" className="px-5 py-2.5 rounded-lg bg-[#f04800] text-white font-semibold">
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-lg border border-white/10 rounded-2xl p-8 bg-white/[0.03]">
        <button
          type="button"
          onClick={() => navigate(`/course/${courseid}`)}
          className="text-sm text-white/60 hover:text-white mb-6 inline-block"
        >
          ← Back to {course.name}
        </button>

        <h1 className="text-2xl font-bold mb-1">Request access: {course.name}</h1>
        {course.price && <p className="text-[#f04800] font-semibold mb-4">{course.price}</p>}

        {done ? (
          <div className="border border-white/10 rounded-xl p-5 bg-white/[0.04]">
            <h2 className="text-lg font-semibold mb-2">Request received</h2>
            <p className="text-white/70 text-sm mb-4">
              {isAuthenticated
                ? 'Your request has been sent. Once approved, this course will appear in your dashboard.'
                : 'Your request has been sent. Once approved, we will email you a link to set your password and log in.'}
            </p>
            <Link
              to={isAuthenticated ? '/home' : '/courses'}
              className="inline-block px-5 py-2.5 rounded-lg bg-[#f04800] text-white font-semibold text-sm"
            >
              {isAuthenticated ? 'Go to dashboard' : 'Browse courses'}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-red-200 text-sm">
                {error}
              </div>
            )}

            {isAuthenticated ? (
              <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] text-sm text-white/80">
                Requesting as <strong className="text-white">{user?.name}</strong> ({user?.email}).
                No need to re-enter your details.
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1">Full name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full h-11 px-3 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-[#f04800]"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full h-11 px-3 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-[#f04800]"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone (optional)</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full h-11 px-3 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-[#f04800]"
                    placeholder="+91 ..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Message (optional)</label>
                  <textarea
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full p-3 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-[#f04800]"
                    placeholder="Any questions or preferred batch?"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-lg bg-[#f04800] hover:brightness-110 text-white font-semibold disabled:opacity-60"
            >
              {submitting ? 'Sending request...' : isAuthenticated ? 'Request course (one tap)' : 'Send request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
