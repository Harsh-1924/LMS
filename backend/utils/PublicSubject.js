// utils/publicSubject.js
// Turns a Subject document into what the course page is allowed to see.
// A locked class never gets its video URL (or its lesson text) sent to the browser,
// so nobody can dig it out of the Network tab.
const FREE_CLASSES = 2; // the first 2 classes are free. Change it here, nowhere else.

const titleOf = (item, i) => {
    if (typeof item === 'string') return item;
    if (Array.isArray(item)) return item[0] || `Class ${i + 1}`;
    if (item && typeof item === 'object') return item.title || item.name || item.topic || item.className || `Class ${i + 1}`;
    return `Class ${i + 1}`;
};

// hasAccess = this visitor bought the course. Nobody can buy yet, so pass false for now.
function toPublicSubject(subject, { hasAccess = false } = {}) {
    const s = typeof subject.toObject === 'function' ? subject.toObject() : { ...subject };
    const classes = Array.isArray(s.classes) ? s.classes : Object.values(s.classes || {});
    const lessons = Array.isArray(s.lessons) ? s.lessons : []; // lessons[i] belongs to classes[i]

    // leave out the raw class text and raw lessons, then rebuild classes safely below
    const { classes: _classes, lessons: _lessons, changes: _changes, ...rest } = s;

    return {
        ...rest,
        freeClasses: FREE_CLASSES,
        classes: classes.map((item, i) => {
            const lesson = lessons[i] || {};
            const free = i < FREE_CLASSES;
            const canWatch = free || hasAccess;
            return {
                index: i,
                title: titleOf(item, i),
                free,
                locked: !canWatch,
                duration: lesson.duration || '',
                summary: lesson.summary || '',
                topics: Array.isArray(lesson.topics) ? lesson.topics : [],
                videoUrl: canWatch ? lesson.videoUrl || '' : '',
            };
        }),
    };
}

module.exports = { toPublicSubject, FREE_CLASSES };