import React, { useState, useEffect, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { apiFetch } from '../utils/api';

const LANGS = {
  java: {
    label: 'Java',
    starter:
      'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello");\n  }\n}\n',
  },
  cpp: {
    label: 'C++',
    starter: '#include <iostream>\nint main() {\n  std::cout << "Hello\\n";\n  return 0;\n}\n',
  },
  c: {
    label: 'C',
    starter: '#include <stdio.h>\nint main() {\n  printf("Hello\\n");\n  return 0;\n}\n',
  },
  python: { label: 'Python', starter: 'print("Hello")\n' },
  javascript: { label: 'JavaScript', starter: 'console.log("Hello");\n' },
};

const defaultLang = (courseCode) => (Number(courseCode) === 102 ? 'cpp' : 'java');

function getYoutubeEmbed(url) {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

// Follows the app theme so the editor matches light/dark.
// Adjust read() if your app toggles themes in a different way.
function useIsDark() {
  const read = () => {
    const el = document.documentElement;
    const attr = el.getAttribute('data-theme');
    if (attr) return attr === 'dark';
    if (el.classList.contains('dark')) return true;
    if (el.classList.contains('light')) return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  };
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setDark(read()));
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = () => setDark(read());
    mq?.addEventListener?.('change', onChange);
    return () => {
      obs.disconnect();
      mq?.removeEventListener?.('change', onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return dark;
}

const field =
  'w-full rounded-lg border border-[color:var(--d-line)] bg-transparent p-3 text-sm [color:inherit] placeholder:opacity-50';

export default function CourseWorkspace({ courseCode, onBack, onProgressUpdated }) {
  const isDark = useIsDark();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState(0);
  const [completedSet, setCompletedSet] = useState(new Set());
  const [marking, setMarking] = useState(false);

  // Live notes + code for the active lesson
  const [notes, setNotes] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [language, setLanguage] = useState(defaultLang(courseCode));
  const [savingNote, setSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState('');
  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch(`/lms/subject/${courseCode}`, { method: 'POST' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.subject) setCourse(data.subject);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseCode]);

  const loadNoteForLesson = useCallback(async () => {
    setNoteStatus('');
    setOutput('');
    setStdin('');
    const res = await apiFetch('/lms/notes');
    if (!res.ok) return;
    const data = await res.json();
    const match = (data.notes || []).find(
      (n) => n.courseCode === Number(courseCode) && n.lessonIndex === activeLesson
    );
    if (match) {
      setNotes(match.notes || '');
      setCodeSnippet(match.codeSnippet || '');
      setLanguage(LANGS[match.language] ? match.language : defaultLang(courseCode));
    } else {
      setNotes('');
      setCodeSnippet('');
    }
  }, [courseCode, activeLesson]);

  useEffect(() => {
    loadNoteForLesson();
  }, [loadNoteForLesson]);

  const handleLanguageChange = (e) => {
    const next = e.target.value;
    setLanguage(next);
    if (!codeSnippet.trim()) setCodeSnippet(LANGS[next].starter);
  };

  const handleMarkComplete = async () => {
    setMarking(true);
    try {
      const res = await apiFetch('/lms/lessons/complete', {
        method: 'POST',
        body: JSON.stringify({ courseCode: Number(courseCode), lessonIndex: activeLesson }),
      });
      if (res.ok) {
        setCompletedSet((prev) => new Set(prev).add(activeLesson));
        if (onProgressUpdated) onProgressUpdated();
      }
    } finally {
      setMarking(false);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    setSavingNote(true);
    setNoteStatus('');
    try {
      const res = await apiFetch('/lms/notes', {
        method: 'POST',
        body: JSON.stringify({
          courseCode: Number(courseCode),
          lessonIndex: activeLesson,
          notes,
          codeSnippet,
          language,
        }),
      });
      if (res.ok) setNoteStatus('Saved');
    } finally {
      setSavingNote(false);
    }
  };

  const handleRunCode = async () => {
    setRunning(true);
    setOutput('Running...');
    try {
      const res = await apiFetch('/lms/code/run', {
        method: 'POST',
        body: JSON.stringify({ language, code: codeSnippet, stdin }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setOutput(data.error || 'Execution failed');
      } else {
        setOutput([data.stdout, data.stderr].filter(Boolean).join('\n') || '(no output)');
      }
    } catch {
      setOutput('Could not reach code runner.');
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <p className="d-muted text-sm">Loading course workspace...</p>;
  }

  if (!course) {
    return (
      <div>
        <button
          type="button"
          onClick={onBack}
          className="mb-4 text-sm font-semibold text-[color:var(--d-brand)]"
        >
          ← Back to My Courses
        </button>
        <p className="d-muted">Could not load this course.</p>
      </div>
    );
  }

  const rawClasses = Array.isArray(course.classes) ? course.classes : [];
  const rawLessons = Array.isArray(course.lessons) ? course.lessons : [];

  // Normalize: items may be strings or lesson objects
  const lessonTitle = (item, idx) =>
    typeof item === 'string' ? item : item?.title || `Class ${idx + 1}`;

  const items = rawClasses.length ? rawClasses : rawLessons;
  const classes = items.map(lessonTitle);

  // Prefer object data wherever it lives
  const currentLesson =
    (typeof items[activeLesson] === 'object' && items[activeLesson]) ||
    (typeof rawLessons[activeLesson] === 'object' && rawLessons[activeLesson]) ||
    {};
  const embedUrl = getYoutubeEmbed(currentLesson.videoUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button type="button" onClick={onBack} className="d-muted mb-1 text-sm hover:underline">
            ← Back to My Courses
          </button>
          <h2 className="text-2xl font-bold">{course.name}</h2>
        </div>
        <button
          type="button"
          disabled={marking}
          onClick={handleMarkComplete}
          className="rounded-lg bg-[#158c43] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {completedSet.has(activeLesson)
            ? 'Completed ✓'
            : marking
              ? 'Saving...'
              : 'Mark Lesson Complete'}
        </button>
      </div>

      {/* Split View: Left Video + Details | Right Live Notes + Code */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-[color:var(--d-line)] bg-black">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={`Lesson ${activeLesson + 1}`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <p className="text-sm text-white/60">No video for this lesson yet.</p>
            )}
          </div>

          <div className="d-card p-4">
            <h3 className="mb-1 font-semibold">
              Lesson {activeLesson + 1}: {classes[activeLesson] || `Class ${activeLesson + 1}`}
            </h3>
            {currentLesson.summary && (
              <p className="d-muted mb-3 text-sm">{currentLesson.summary}</p>
            )}
            {Array.isArray(currentLesson.topics) && currentLesson.topics.length > 0 && (
              <ul className="d-muted space-y-1 text-xs">
                {currentLesson.topics.map((t, i) => (
                  <li key={i}>• {typeof t === 'string' ? t : t?.title || ''}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Lesson List */}
          <div className="d-card overflow-hidden">
            {classes.map((title, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveLesson(idx)}
                className={`flex w-full items-center justify-between border-b border-[color:var(--d-line)] px-4 py-3 text-left text-sm last:border-b-0 hover:bg-[#f04800]/10 ${activeLesson === idx ? 'bg-[#f04800]/15 font-semibold' : ''
                  }`}
              >
                <span>
                  {idx + 1}. {title}
                </span>
                {completedSet.has(idx) && <span className="text-xs text-[#158c43]">Done</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Live Notes & Code */}
        <form onSubmit={handleSaveNote} className="d-card flex h-fit flex-col gap-3 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Live Notes & Code</h3>
            <select
              value={language}
              onChange={handleLanguageChange}
              className="rounded border border-[color:var(--d-line)] bg-transparent px-2.5 py-1 text-xs [color:inherit]"
            >
              {Object.entries(LANGS).map(([key, l]) => (
                <option key={key} value={key} className="text-black">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={5}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Take notes for this lesson..."
            className={field}
          />

          <div className="overflow-hidden rounded-lg border border-[color:var(--d-line)]">
            <Editor
              height="300px"
              language={language}
              theme={isDark ? 'vs-dark' : 'light'}
              value={codeSnippet}
              onChange={(v) => setCodeSnippet(v ?? '')}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                tabSize: 2,
                automaticLayout: true,
                scrollBeyondLastLine: false,
              }}
            />
          </div>

          <textarea
            rows={2}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Custom input (stdin)..."
            className={`${field} font-mono text-xs`}
          />

          {output && (
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-[color:var(--d-line)] bg-black/80 p-3 font-mono text-xs text-white">
              {output}
            </pre>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#158c43]">{noteStatus}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={running || !codeSnippet.trim()}
                onClick={handleRunCode}
                className="rounded-lg bg-[#158c43] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {running ? 'Running...' : '▶ Run Code'}
              </button>
              <button
                type="submit"
                disabled={savingNote}
                className="rounded-lg bg-[#f04800] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {savingNote ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}