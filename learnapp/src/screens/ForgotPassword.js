import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const res = await apiFetch('/lms/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not send reset link.');
      } else {
        setMessage(data.message || 'If an account exists for that email, a reset link has been sent.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-white/10 rounded-2xl p-8 bg-white/[0.03]">
        <Link to="/login" className="text-sm text-white/60 hover:text-white inline-block mb-4">
          ← Back to login
        </Link>
        <h1 className="text-2xl font-bold mb-2">Forgot password</h1>
        <p className="text-white/70 text-sm mb-6">
          Enter your registered email and we'll send you a link to set a new password.
        </p>

        {message ? (
          <div className="p-4 rounded-xl border border-white/10 bg-white/[0.04] text-sm text-white/90">
            {message}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/30 text-red-200 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-black/40 border border-white/15 text-white focus:outline-none focus:border-[#f04800]"
                placeholder="you@example.com"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-lg bg-[#f04800] hover:brightness-110 text-white font-semibold disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
