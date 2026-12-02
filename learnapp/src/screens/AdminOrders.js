import React, { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../utils/api';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const body = status === 'all' ? {} : { status };
      const res = await apiFetch('/lms/orders/admin/list', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const act = async (endpoint, id) => {
    setBusyId(id);
    setNotice('');
    try {
      const res = await apiFetch(`/lms/orders/admin/${endpoint}`, {
        method: 'POST',
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setNotice(data.error || `Failed to ${endpoint} order.`);
      } else {
        if (data.setPasswordUrl) {
          setNotice(
            data.emailSent
              ? `Order ${endpoint}d and email sent. Backup link: ${data.setPasswordUrl}`
              : `Order ${endpoint}d (email not sent). Copy this set-password link for the learner: ${data.setPasswordUrl}`
          );
        } else {
          setNotice(`Order ${endpoint}d.`);
        }
        await loadOrders();
      }
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold">Course Orders</h1>
          <div className="flex gap-2">
            {['pending', 'approved', 'rejected', 'all'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium border ${
                  status === s
                    ? 'bg-[#f04800] border-[#f04800] text-white'
                    : 'border-white/15 text-white/70 hover:text-white'
                }`}
              >
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="mb-4 p-3 rounded-lg border border-white/15 bg-white/[0.05] text-sm">
            {notice}
          </div>
        )}

        {loading ? (
          <p className="text-white/60">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="text-white/60">No {status} orders.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o._id}
                className="border border-white/10 rounded-xl p-4 bg-white/[0.03] flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-semibold">
                    {o.name} <span className="text-white/60 font-normal">({o.email})</span>
                  </div>
                  <div className="text-sm text-white/70">
                    {o.courseName} (Code {o.courseCode}) · Status: {o.status}
                  </div>
                  {o.message && <div className="text-xs text-white/50 mt-1">{o.message}</div>}
                </div>

                <div className="flex gap-2">
                  {o.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === o._id}
                        onClick={() => act('approve', o._id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#158c43] text-white text-sm font-semibold disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === o._id}
                        onClick={() => act('reject', o._id)}
                        className="px-3.5 py-1.5 rounded-lg border border-white/20 text-white/80 text-sm font-semibold disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {o.status === 'approved' && o.newAccount && (
                    <button
                      type="button"
                      disabled={busyId === o._id}
                      onClick={() => act('resend', o._id)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#f04800] text-white text-sm font-semibold disabled:opacity-50"
                    >
                      Resend link
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
