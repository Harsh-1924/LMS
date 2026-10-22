import './App.css';
import {
  BrowserRouter as Router,
  Routes,
  Route
} from 'react-router-dom';
// import SignUp from './screens/SignUp';
import LandingPage from './screens/LandingPage';
import Login from './screens/Login';
import Courses from './screens/courses';
import Terms from './component/Terms';
import Privacy from './component/Privacy';
import Blogs from './Blogs/blogsListing';
import BlogsDetail from './Blogs/blogsDetail';
import NotFound from './notFound';
import AboutPage from './screens/AboutPage';
import Contact from './screens/ContactPage';
import CourseDetails from './screens/courseDetail';
import Home from './screens/Home';
import Community from './community/communityPage';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Instructor from './Instructors/InstructorPage';
import InstructorsList from './Instructors/InstructorsList';
import BuyNow from './screens/BuyNow';
import SetPassword from './screens/SetPassword';
import ForgotPassword from './screens/ForgotPassword';
import AdminOrders from './screens/AdminOrders';
import AdminLogin from './screens/AdminLogin';
import LenisProvider from './component/lenisProvider';
function App() {
  return (
    <AuthProvider>
      <Router>
        <div>
          <Routes>
            <Route exact path='/' element={<LandingPage />} />
            {/* <Route exact path='/signup' element={<SignUp />} /> */}
            <Route exact path='/login' element={<Login />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/aboutPage" element={<AboutPage />} />
            <Route path='/course/:courseid' element={<CourseDetails />} />
            <Route path='/buy/:courseid' element={<BuyNow />} />
            <Route path='/set-password' element={<SetPassword />} />
            <Route path='/forgot-password' element={<ForgotPassword />} />
            <Route path='/admin/login' element={<AdminLogin />} />
            <Route path='/admin/orders' element={<ProtectedRoute allowedRoles={['admin']}><AdminOrders /></ProtectedRoute>} />
            <Route path='/home' element={<ProtectedRoute allowedRoles={['learner', 'instructor', 'admin']}><Home /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:slug" element={<BlogsDetail />} />
            <Route exact path='/contact' element={<Contact />} />
            <Route exact path='/instructor' element={<InstructorsList />} />
            <Route exact path='/instructor/:instructorid' element={<Instructor />} />
            <Route path='/community' element={<Community />} />
            {/* <Route exact path='/instructorhome' element={<ProtectedRoute allowedRoles={['instructor', 'admin']}><Instructor /></ProtectedRoute>} /> */}
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
