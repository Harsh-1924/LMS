import React from 'react';
import NavBar from './NavBar';             // adjust paths to match your project
import Footer from '../component/Footer';

// sections: [{ id, heading, body: [ 'paragraph', ['bullet', 'bullet'], 'paragraph' ] }]
export default function LegalLayout({ title, updated, intro, sections }) {
    return (
        <>
            <NavBar />
            <main className="bg-white text-black">
                <header className="border-b border-black/10 px-6 py-16 md:px-16 md:py-24">
                    <h1 className="text-4xl font-bold leading-tight md:text-6xl">{title}</h1>
                    <p className="mt-4 text-sm text-black/60">Last updated: {updated}</p>
                    {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed">{intro}</p>}
                </header>

                <div className="grid md:mx-6 md:grid-cols-12 md:border-x md:border-black/10">
                    {/* Table of contents */}
                    <aside className="border-b border-black/10 p-6 md:col-span-4 md:border-b-0 md:border-r md:p-10">
                        <nav className="md:sticky md:top-24" aria-label="On this page">
                            <p className="mb-4 text-sm text-black/50">On this page</p>
                            <ol className="space-y-3 text-sm">
                                {sections.map((s, i) => (
                                    <li key={s.id}>
                                        <a href={`#${s.id}`} className="text-black/80 transition hover:text-[#f04800]">
                                            {i + 1}. {s.heading}
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        </nav>
                    </aside>

                    {/* Content */}
                    <div className="space-y-12 p-6 pb-20 md:col-span-8 md:p-10 md:pb-24">
                        {sections.map((s, i) => (
                            <section key={s.id} id={s.id} className="scroll-mt-24">
                                <h2 className="mb-4 text-2xl font-bold">{i + 1}. {s.heading}</h2>
                                <div className="space-y-4 leading-relaxed text-[#0a0a0a]">
                                    {s.body.map((item, j) =>
                                        Array.isArray(item) ? (
                                            <ul key={j} className="list-disc space-y-2 pl-6">
                                                {item.map((li) => <li key={li}>{li}</li>)}
                                            </ul>
                                        ) : (
                                            <p key={j}>{item}</p>
                                        )
                                    )}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}