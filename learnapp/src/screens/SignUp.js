// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate } from 'react-router-dom';

// const QUOTES = [
//    { text: 'Education is the kindling of a flame, not the filling of a vessel.', by: 'Socrates' },
//    { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', by: 'Mahatma Gandhi' },
//    { text: 'The beautiful thing about learning is that nobody can take it away from you.', by: 'B.B. King' },
//    { text: 'Tell me and I forget. Teach me and I remember. Involve me and I learn.', by: 'Benjamin Franklin' }
// ];

// const css = `
// @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700&family=Figtree:wght@400;500;600&display=swap');

// .lg { --ink:#14201a; --muted:#5d6b63; --line:#d9e1dc; --paper:#f6f8f6; --brand:#158c43; --brand-deep:#0a3d20; --danger:#b3261e;
//   min-height:100vh; display:grid; grid-template-columns: 1.05fr 1fr; font-family:'Figtree',system-ui,sans-serif; color:var(--ink); background:#fff; }
// .lg *, .lg *::before, .lg *::after { box-sizing:border-box; }

// /* Left: quote panel */
// .lg-side { position:relative; background:#111113; color:#eaf5ee; padding:48px 56px; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; }
// .lg-side::after { content:''; position:absolute; right:-140px; bottom:-140px; width:420px; height:420px; border-radius:50%; border:1px solid rgba(255,255,255,.14); box-shadow:0 0 0 60px rgba(255,255,255,.04), 0 0 0 120px rgba(255,255,255,.025); pointer-events:none; }
// .lg-logo { --logo-text:#fff; font-family:'Bricolage Grotesque',sans-serif; font-weight:700; font-size:1.6rem; letter-spacing:-.01em; color:var(--logo-text); display:inline-flex; gap:.4em; line-height:1; text-decoration:none; }
// .lg-logo b { color:#ff5a14; font-weight:700; }
// .lg-logo-mobile { display:none; --logo-text:var(--ink); }
// .lg-back { display:inline-flex; align-items:center; gap:8px; border:0; background:transparent; padding:8px 10px 8px 6px; margin:0 0 1.5rem -6px; font:inherit; font-weight:600; color:var(--muted); border-radius:8px; cursor:pointer; }
// .lg-back:hover { color:var(--ink); background:#e9eeea; }
// .lg-back:focus-visible { outline:2px solid var(--brand); outline-offset:2px; }
// .lg-back svg { transition:transform .15s; }
// .lg-back:hover svg { transform:translateX(-3px); }
// .lg-quote { position:relative; z-index:1; max-width:30ch; min-height:15rem; }
// .lg-quote blockquote { margin:0; font-family:'Bricolage Grotesque',sans-serif; font-weight:500; font-size:clamp(1.7rem,2.6vw,2.4rem); line-height:1.2; letter-spacing:-.01em; animation:lg-in .7s ease both; }
// .lg-quote cite { display:block; margin-top:1.25rem; font-style:normal; font-size:.95rem; color:#9fd0b0; animation:lg-in .7s .1s ease both; }
// .lg-dots { display:flex; gap:8px; position:relative; z-index:1; }
// .lg-dot { width:26px; height:3px; border:0; padding:0; border-radius:2px; background:rgba(255,255,255,.25); cursor:pointer; transition:background .2s; }
// .lg-dot[aria-current="true"] { background:#fff; }
// .lg-dot:focus-visible { outline:2px solid #fff; outline-offset:4px; }
// @keyframes lg-in { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }

// /* Right: form */
// .lg-main { display:flex; align-items:center; justify-content:center; padding:32px 24px; background:var(--paper); }
// .lg-panel { width:100%; max-width:420px; }
// .lg-title { font-family:'Bricolage Grotesque',sans-serif; font-size:2rem; font-weight:700; margin:0 0 .35rem; letter-spacing:-.015em; }
// .lg-sub { margin:0 0 1.75rem; color:var(--muted); }

// .lg-seg { display:grid; grid-template-columns:1fr 1fr; padding:4px; background:#e6ece8; border-radius:12px; margin-bottom:1.75rem; position:relative; }
// .lg-seg button { position:relative; z-index:1; border:0; background:transparent; padding:10px; border-radius:9px; font:inherit; font-weight:600; color:var(--muted); cursor:pointer; transition:color .2s; }
// .lg-seg button[aria-pressed="true"] { color:var(--ink); }
// .lg-seg::before { content:''; position:absolute; top:4px; bottom:4px; left:4px; width:calc(50% - 4px); background:#fff; border-radius:9px; box-shadow:0 1px 3px rgba(20,32,26,.15); transition:transform .25s cubic-bezier(.4,0,.2,1); transform:translateX(var(--shift,0)); }
// .lg-seg[data-role="instructor"] { --shift:100%; }
// .lg-seg button:focus-visible { outline:2px solid var(--brand); outline-offset:2px; }

// .lg-field { margin-bottom:1.1rem; }
// .lg-field label { display:flex; justify-content:space-between; font-size:.9rem; font-weight:600; margin-bottom:6px; }
// .lg-field label span { font-weight:400; color:var(--muted); }
// .lg-input { position:relative; }
// .lg-input input { width:100%; height:48px; padding:0 14px; font:inherit; color:var(--ink); background:#fff; border:1.5px solid var(--line); border-radius:10px; transition:border-color .15s, box-shadow .15s; }
// .lg-input input::placeholder { color:#97a39c; }
// .lg-input input:hover { border-color:#b7c4bc; }
// .lg-input input:focus { outline:none; border-color:var(--brand); box-shadow:0 0 0 4px rgba(21,140,67,.15); }
// .lg-input input.has-toggle { padding-right:64px; }
// .lg-toggle { position:absolute; right:6px; top:6px; height:36px; padding:0 10px; border:0; background:transparent; color:var(--muted); font:inherit; font-size:.85rem; font-weight:600; border-radius:8px; cursor:pointer; }
// .lg-toggle:hover { color:var(--ink); background:#eef2ef; }
// .lg-toggle:focus-visible { outline:2px solid var(--brand); }

// .lg-error { background:#fdecea; color:var(--danger); border-radius:10px; padding:10px 14px; font-size:.9rem; margin-bottom:1rem; }

// .lg-submit { width:100%; height:50px; border:0; border-radius:10px; font:inherit; font-weight:600; font-size:1rem; color:#fff; cursor:pointer; background:linear-gradient(45deg,#158c43,#0a5a2b); transition:transform .1s, box-shadow .2s, opacity .2s; margin-top:.4rem; }
// .lg-submit:hover:not(:disabled) { box-shadow:0 6px 18px rgba(21,140,67,.35); }
// .lg-submit:active:not(:disabled) { transform:translateY(1px); }
// .lg-submit:disabled { opacity:.7; cursor:progress; }
// .lg-submit:focus-visible { outline:3px solid rgba(21,140,67,.4); outline-offset:2px; }

// .lg-foot { text-align:center; margin-top:1.5rem; color:var(--muted); font-size:.95rem; }
// .lg-foot a { color:var(--brand); font-weight:600; text-decoration:none; }
// .lg-foot a:hover { text-decoration:underline; }

// @media (max-width: 900px) {
//   .lg { grid-template-columns:1fr; }
//   .lg-side { display:none; }
//   .lg-main { background:#fff; align-items:flex-start; padding-top:32px; }
//   .lg-logo-mobile { display:inline-flex; margin-bottom:1.5rem; }
// }
// @media (prefers-reduced-motion: reduce) {
//   .lg *, .lg *::before { animation:none !important; transition:none !important; }
// }

// /* Sign up additions */
// .lg-side { position:sticky; top:0; height:100vh; align-self:start; }
// .lg-main { padding-top:40px; padding-bottom:40px; }
// .lg-row { display:grid; grid-template-columns:1fr 110px; gap:12px; }
// .lg-input textarea { width:100%; min-height:96px; padding:12px 14px; font:inherit; color:var(--ink); background:#fff; border:1.5px solid var(--line); border-radius:10px; resize:vertical; transition:border-color .15s, box-shadow .15s; }
// .lg-input textarea::placeholder { color:#97a39c; }
// .lg-input textarea:hover { border-color:#b7c4bc; }
// .lg-input textarea:focus { outline:none; border-color:var(--brand); box-shadow:0 0 0 4px rgba(21,140,67,.15); }
// @media (max-width: 900px) { .lg-main { padding-top:24px; } }
// `;

// export default function SignUp() {
//    const [newUser, setNewUser] = useState({
//       name: '', email: '', password: '', nickname: '', age: '', description: ''
//    });
//    const [showPassword, setShowPassword] = useState(false);
//    const [loading, setLoading] = useState(false);
//    const [error, setError] = useState('');
//    const [quoteIndex, setQuoteIndex] = useState(0);

//    const navigate = useNavigate();

//    // Quotes change on their own every 8 seconds (timer restarts if someone clicks a dot)
//    useEffect(() => {
//       const id = setInterval(() => setQuoteIndex((i) => (i + 1) % QUOTES.length), 2200);
//       return () => clearInterval(id);
//    }, [quoteIndex]);

//    const handleSubmit = async (event) => {
//       event.preventDefault();
//       setError('');
//       setLoading(true);

//       try {
//          const response = await fetch('http://localhost:5000/lms/signup', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(newUser)
//          });
//          const jsonData = await response.json();

//          if (!jsonData.success) {
//             setError('We could not create your account. Check your details and try again.');
//          } else {
//             navigate('/login');
//          }
//       } catch (err) {
//          setError("Can't reach the server. Check your connection and try again.");
//       } finally {
//          setLoading(false);
//       }
//    };

//    const changeValue = (event) => {
//       setNewUser({ ...newUser, [event.target.name]: event.target.value });
//       if (error) setError('');
//    };

//    const goBack = () => {
//       if (window.history.length > 1) navigate(-1);
//       else navigate('/');
//    };

//    const q = QUOTES[quoteIndex];

//    return (
//       <div className="lg">
//          <style>{css}</style>

//          <aside className="lg-side" aria-label="Inspiration">
//             <Link to="/" className="lg-logo" aria-label="Sneak Smart home">
//                <b>SS</b> Sneak Smart
//             </Link>

//             <div className="lg-quote" aria-live="off">
//                <blockquote key={quoteIndex}>“{q.text}”</blockquote>
//                <cite key={`c${quoteIndex}`}>{q.by}</cite>
//             </div>

//             <div className="lg-dots">
//                {QUOTES.map((item, i) => (
//                   <button
//                      key={item.by}
//                      type="button"
//                      className="lg-dot"
//                      aria-label={`Show quote by ${item.by}`}
//                      aria-current={i === quoteIndex}
//                      onClick={() => setQuoteIndex(i)}
//                   />
//                ))}
//             </div>
//          </aside>

//          <main className="lg-main">
//             <div className="lg-panel">
//                <Link to="/" className="lg-logo lg-logo-mobile" aria-label="Sneak Smart home">
//                   <b>SS</b> Sneak Smart
//                </Link>

//                <div>
//                   <button type="button" className="lg-back" onClick={goBack}>
//                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
//                         <path d="M19 12H5M12 19l-7-7 7-7" />
//                      </svg>
//                      Back
//                   </button>
//                </div>

//                <h1 className="lg-title">Create your account</h1>
//                <p className="lg-sub">Sign up to start learning. It takes a minute.</p>

//                <form onSubmit={handleSubmit}>
//                   {error && <div className="lg-error" role="alert">{error}</div>}

//                   <div className="lg-field">
//                      <label htmlFor="name">Full name</label>
//                      <div className="lg-input">
//                         <input id="name" type="text" name="name" autoComplete="name" placeholder="Your full name"
//                            value={newUser.name} onChange={changeValue} required />
//                      </div>
//                   </div>

//                   <div className="lg-field">
//                      <label htmlFor="email">Email</label>
//                      <div className="lg-input">
//                         <input id="email" type="email" name="email" autoComplete="email" placeholder="you@example.com"
//                            value={newUser.email} onChange={changeValue} required />
//                      </div>
//                   </div>

//                   <div className="lg-field">
//                      <label htmlFor="password">Password</label>
//                      <div className="lg-input">
//                         <input id="password" className="has-toggle" type={showPassword ? 'text' : 'password'} name="password"
//                            autoComplete="new-password" placeholder="Create a password"
//                            value={newUser.password} onChange={changeValue} required />
//                         <button type="button" className="lg-toggle" onClick={() => setShowPassword((s) => !s)}
//                            aria-label={showPassword ? 'Hide password' : 'Show password'}>
//                            {showPassword ? 'Hide' : 'Show'}
//                         </button>
//                      </div>
//                   </div>

//                   <div className="lg-row">
//                      <div className="lg-field">
//                         <label htmlFor="nickname">Username</label>
//                         <div className="lg-input">
//                            <input id="nickname" type="text" name="nickname" autoComplete="username" placeholder="Pick a username"
//                               value={newUser.nickname} onChange={changeValue} required />
//                         </div>
//                      </div>
//                      <div className="lg-field">
//                         <label htmlFor="age">Age</label>
//                         <div className="lg-input">
//                            <input id="age" type="number" min="1" name="age" placeholder="18"
//                               value={newUser.age} onChange={changeValue} required />
//                         </div>
//                      </div>
//                   </div>

//                   <div className="lg-field">
//                      <label htmlFor="description">About me <span>Optional</span></label>
//                      <div className="lg-input">
//                         <textarea id="description" name="description" placeholder="Tell us a little about yourself"
//                            value={newUser.description} onChange={changeValue} />
//                      </div>
//                   </div>

//                   <button type="submit" className="lg-submit" disabled={loading}>
//                      {loading ? 'Creating account…' : 'Create account'}
//                   </button>
//                </form>

//                <p className="lg-foot">
//                   Already have an account? <Link to="/login">Log in</Link>
//                </p>
//             </div>
//          </main>
//       </div>
//    );
// }