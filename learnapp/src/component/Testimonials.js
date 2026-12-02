import React from 'react';

// Placeholder reviews. Replace names and quotes with real student feedback.
const reviews = [
    { name: 'Aarav Sharma', role: 'Class 12 student', quote: 'Topics turn green when I mark them done, so I always know what is left before exams.' },
    { name: 'Priya Nair', role: 'B.Sc. Physics student', quote: 'The notes are split into short topics. I finish one at a time instead of putting off a whole chapter.' },
    { name: 'Rohan Mehta', role: 'BCA student', quote: 'My instructor fixed a mistake in a topic and I saw the corrected version the same day.' },
    { name: 'Sneha Kapoor', role: 'Class 10 student', quote: 'I study at night after school, at my own speed, and my progress is saved when I come back.' },
    { name: 'Imran Khan', role: 'B.Com student', quote: 'Searching for a topic by name saves me a lot of scrolling through the whole subject.' },
    { name: 'Ananya Bisht', role: 'Class 11 student', quote: 'I asked a question in the community and a classmate answered within the hour.' },
    { name: 'Karan Joshi', role: 'Diploma student', quote: 'Every subject looks the same, so I never waste time working out where to start.' },
    { name: 'Meera Pillai', role: 'M.A. English student', quote: 'Reading one topic at a time makes long subjects feel manageable.' },
    { name: 'Vikram Rawat', role: 'Class 12 student', quote: 'I can see which topics I skipped and go back to them before the test.' },
    { name: 'Divya Singh', role: 'B.Tech student', quote: 'The instructors keep adding topics, so the course does not feel outdated.' },
    { name: 'Arjun Patel', role: 'Class 9 student', quote: 'It works fine on my phone, so I can revise on the bus.' },
    { name: 'Fatima Sheikh', role: 'B.Sc. Chemistry student', quote: 'Having my classmates listed in one place made it easy to form a study group.' },
];

const rowA = reviews.slice(0, 6);
const rowB = reviews.slice(6);

const fade = 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)';

function Card({ r, hidden }) {
    return (
        <figure
            aria-hidden={hidden || undefined}
            className="mr-6 w-[300px] shrink-0 border border-black/10 bg-white p-6 md:w-[380px]"
        >
            <blockquote className="text-base leading-relaxed text-black/70">“{r.quote}”</blockquote>
            <figcaption className="mt-5">
                <span className="block text-sm font-semibold text-[#f04800]">{r.name}</span>
                <span className="block text-xs text-black/50">{r.role}</span>
            </figcaption>
        </figure>
    );
}

// Each row holds its list twice. The track slides left by exactly one copy
// (-50%), then restarts, which looks like it never ends.
function Row({ list, reverse = false, duration }) {
    return (
        <div className="tm-row overflow-hidden" style={{ maskImage: fade, WebkitMaskImage: fade }}>
            <div className={`tm-track flex w-max ${reverse ? 'tm-right' : ''}`} style={{ '--dur': duration }}>
                {list.map((r) => <Card key={r.name} r={r} />)}
                {list.map((r) => <Card key={`${r.name}-copy`} r={r} hidden />)}
            </div>
        </div>
    );
}

export default function Testimonials() {
    return (
        <section className=" bg-white text-[#0a0a0a]">
            <style>{`
            @keyframes tm-left  { from { transform: translateX(0); }    to { transform: translateX(-50%); } }
            @keyframes tm-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }
            .tm-track { animation: tm-left var(--dur, 60s) linear infinite; }
            .tm-track.tm-right { animation-name: tm-right; }
            .tm-row:hover .tm-track { animation-play-state: paused; }
            @media (prefers-reduced-motion: reduce) {
               .tm-track { animation: none; }
               .tm-row { overflow-x: auto; }
            }
         `}</style>

            <div className="md:mx-6 md:border-x md:border-black/10">
                <h2 className="px-6 py-10 text-3xl font-bold md:px-10 md:text-4xl text-center">What learners say</h2>

                <div className="space-y-6 overflow-hidden  py-8">
                    <Row list={rowA} duration="55s" />
                    <Row list={rowB} reverse duration="65s" />
                </div>
            </div>
        </section>
    );
}