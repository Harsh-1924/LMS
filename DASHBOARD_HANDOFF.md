# Sneak Smart — Personalized User Dashboard Handoff (Updated 4 Dec 2026)

## 1. Dashboard Navigation & Core Features
1. **Home (Overview):** Greeting, enrolled/completed/in-progress counts, overall progress, recent activity, and "Continue learning" shortcut.
2. **My Courses:** Enrolled courses only (`User.courses`), progress bar, last accessed lesson, and **Course Completion Certificate** download/view when 100% complete.
3. **Community (Course-Filtered):** Discussions filtered by enrolled course (`courseCode`), plus user's own posts/comments.
4. **Live Notes & Code Workspace (Split View):** Left side video player (`ClassPlayer`), right side rich/markdown notes + language-specific code scratchpad (Java/C++) auto-saved per lesson.
5. **Saved Notes View:** Searchable, course/lesson-grouped view of all notes & code snippets saved by the user.
6. **To-Do List / Study Planner:** Personal tasks linked optionally to a course/lesson (due dates, priority, completion state).
7. **User Profile:** Name, nickname, age, bio, avatar, and earned certificates.
8. **Settings & Preferences:** Light/dark theme, notification preferences, password change.

### Recommended Additions
* **Notifications Center:** Real-time bell + unread count for community replies, course approvals, and certificate unlocks.
* **Learning Streak & Weekly Goal:** Daily/weekly active learning tracker (backed by `LearningSession` heartbeats).
* **Bookmarks / Quick Resume:** Pin specific lessons or timestamps to jump back in with one click.

---

## 2. AI Performance Coach (Beyond Q&A)
Instead of a generic chatbot, build a **context-aware AI Performance Coach** powered by the user's real MongoDB data:
* **Inputs sent to AI (server-side):** Enrolled courses, `LessonProgress` completion %, time gaps between sessions, `LearningSession` durations, and `Todo` backlog.
* **What it outputs:**
  * **Pace & Consistency Insights:** e.g., *"You completed 4 Java lessons last week but paused for 5 days — a 20-minute review of Lesson 5 will keep you on track."*
  * **Smart Next-Step Plan:** Suggests the next 2–3 lessons or a micro-goal for today's session.
  * **Code & Notes Review:** Summarizes the user's saved lesson notes into key takeaways or suggests practice exercises for topics they marked as tricky.

---

## 3. Course Completion Certificates
* **Trigger:** When `LessonProgress` shows 100% of required lessons completed for an enrolled `courseCode`.
* **Backend (`Certificate` model + `GET /lms/certificates/:courseCode`):**
  * Stores `{ userId, courseCode, certificateId (unique), issuedAt }`.
  * Server-side verification ensures only 100%-completed courses generate a certificate.
* **Frontend:** Printable/PDF certificate view (e.g., `html2canvas` / `jsPDF` or browser print-to-PDF) with learner name, course title, completion date, and unique verification ID.

---

## 4. New Backend Models Needed
* `LessonProgress` (`userId`, `courseId`, `lessonId`, `status`, `completedAt`)
* `LessonNote` (`userId`, `courseCode`, `lessonIndex`, `notes`, `codeSnippet`, `language`, `updatedAt`)
* `TodoItem` (`userId`, `title`, `courseCode`, `dueDate`, `completed`, `createdAt`)
* `Certificate` (`userId`, `courseCode`, `certificateId`, `issuedAt`)
* `Notification` (`recipientId`, `type`, `title`, `message`, `isRead`, `createdAt`)
* `UserPreferences` (`userId`, `theme`, `emailNotifications`, `pushNotifications`)
* `LearningSession` (`userId`, `courseId`, `startedAt`, `lastHeartbeatAt`, `durationSeconds`)
