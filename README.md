Sneak Smart Learning Management System

Sneak Smart is a course-learning web application with a React frontend and an Express/MongoDB API. Learners can browse courses, request enrollment, watch lesson videos, track completion, save notes, run code snippets, and take part in course discussions.

Repository layout

Path
Purpose
learnapp/
React 18 single-page app (Create React App)
backend/
Express API, MongoDB models, authentication, and email integrations
DASHBOARD_HANDOFF.md
Historical dashboard handoff and product-planning notes; proposed items there are not necessarily implemented
docs/IMPLEMENTED_FEATURES.md
Current feature, API, architecture, and known-limitations guide

Requirements

Node.js 18 or newer and npm
A MongoDB database reachable by the backend
The local crawler-guard SDK dependency described under Backend setup

Run locally

Backend setup

The backend reads backend/.env. Create that file with your local MongoDB connection string and a private JWT signing key:

MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
JWT_SECRET=<long-random-secret>
PORT=5000
CLIENT_URL=http://localhost:3000

In a terminal:

cd backend
npm install
node index.js

The API listens on port 5000 by default; http://localhost:5000/ returns a basic health response. backend/package.json currently defines npm run serve with server.js, but that file is not present; index.js is the actual server entry point.

Dependency limitation: backend/package.json and its lockfile refer to @crawler-guard/sdk at file:../crawler-guard-ai/packages/sdk. That sibling package is not included in this repository, so a fresh backend dependency install requires that local SDK to be supplied at the expected relative path. The crawler-guard middleware hookup in backend/index.js is currently commented out, but the dependency remains declared.

Frontend setup

In a second terminal:

cd learnapp
npm install
npm start

The app opens at http://localhost:3000. The shared API client defaults to http://localhost:5000; it can also read REACT_APP_API_URL. Some page modules still use the localhost URL directly, so changing only that environment variable does not reconfigure every API request.

Tests and production build

Run these commands from learnapp/:

npm test -- --watchAll=false
npm run build

The frontend test command uses Create React App/Jest. Its checked-in test is still the Create React App starter assertion and does not cover LMS workflows. The backend npm test script is a placeholder that exits with an error; no backend test suite is configured.

Configuration and data

The minimum backend configuration is MONGO_URI and JWT_SECRET. PORT and CLIENT_URL have local defaults. Email delivery is optional and uses provider-specific settings; see configuration and integrations.

Course, instructor, blog, and administrator records are read from MongoDB. This repository does not include database seed scripts or a documented administrator bootstrap flow. Learner access is supported through the course-request and administrator-approval flow; although a signup API endpoint exists, the React signup page is not currently connected to an application route.

Documentation

Start with Implemented features and architecture for a code-grounded feature map, API overview, data models, and current implementation boundaries.
