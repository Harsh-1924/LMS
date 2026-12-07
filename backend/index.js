const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const connection = require('./db');

const SignUpUser = require('./Routes/SignUpUser');
const LogInUser = require('./Routes/LogInUser');
const GetUserData = require('./Routes/GetUserData');
const communityRoutes = require('./Routes/Community');
// const UpdateUserData = require('./Routes/UpdateUserData');
const DisplaySubjects = require('./Routes/DisplaySubjects');
const GetSubject = require('./Routes/GetSubjects');
// const GetCompletionStatus = require('./Routes/GetCompletionStatus');
// const UpdateStatus = require('./Routes/UpdateStatus');
const ContactRoute = require('./Routes/ContactRoute');
const DisplayBlogs = require('./Routes/DisplayBlogs');
// const GetAllUsersData = require('./Routes/GetAllUsers');
const GetInstructorData = require('./Routes/GetInstructorData');
const GetInstructorProfile = require('./Routes/GetInstructorProfile');
const Orders = require('./Routes/Orders');
const SetPassword = require('./Routes/SetPassword');
const AdminAuth = require('./Routes/AdminAuth');
const Dashboard = require('./Routes/Dashboard');
// const UpdateInstructorData = require('./Routes/UpdateInstructorData');
// const UpdateSubjectData = require('./Routes/UpdateSubjectData');

const app = express();
const PORT = process.env.PORT || 5000;

connection();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many authentication attempts, please try again later.' },
});

const allowedOrigins = [
  'http://localhost:3000',
  'https://vercel.app',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman/curl) or matching allowed origins / any .vercel.app preview URL
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);


// const { createCrawlerGuard } = require('./crawlGuard');

// app.use(
//   createCrawlerGuard({
//     apiKey: 'cg_live_d382dca84995c58387073ce76eace754',
//     signingSecret: 'GJ1bCzXJQrTxV7o/9lKPuOJAE9oaYcKpsH9vUS/+Usc=',
//     endpoint: 'http://localhost:3001/api/v1',
//   })
// );

app.use('/lms/login', authLimiter);
app.use('/lms/signup', authLimiter);

app.use('/lms', SignUpUser);
app.use('/lms', LogInUser);
app.use('/lms', GetUserData);
// app.use('/lms', UpdateUserData);
app.use('/lms', DisplaySubjects);
app.use('/lms', communityRoutes);
app.use('/lms', GetSubject);
app.use('/lms/auth/set-password', authLimiter);
app.use('/lms/auth/forgot-password', authLimiter);
app.use('/lms/admin-login', authLimiter);
app.use('/lms', AdminAuth);
app.use('/lms', Dashboard);
app.use('/lms', Orders);
app.use('/lms', SetPassword);
app.use('/lms', ContactRoute);
app.use('/lms', DisplayBlogs);
// app.use('/lms', GetCompletionStatus);
// app.use('/lms', UpdateStatus);
// app.use('/lms', GetAllUsersData);
app.use('/lms', GetInstructorData);
app.use('/lms', GetInstructorProfile);
// app.use('/lms', UpdateInstructorData);
// app.use('/lms', UpdateSubjectData);

app.get('/', (req, res) => {
  res.send('LMS API is running');
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
