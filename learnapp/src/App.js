import './App.css';
import {
  BrowserRouter as Router,
  Routes,
  Route
} from 'react-router-dom';
import SignUp from './screens/SignUp';
import LandingPage from './screens/LandingPage';
import Login from './screens/Login';
import Home from './screens/Home';
import Loading from './component/Loading';
import Course from './component/Course';
import Class from './component/Class';
import Courses from './screens/courses';
import Terms from './component/Terms';
import Privacy from './component/Privacy';
import BlogsSection from './screens/BlogsSection';
import NotFound from './notFound';
import SubClass from './component/SubClass';
import ClassMates from './component/ClassMates';
import Pricing from './component/Pricing';
import Blogs from './component/Blogs';
import CourseDetails from './screens/courseDetail';


function App() {


  return (
    <Router>
      <div>
        <Routes>
          <Route exact path='/' element={<LandingPage />} />
          <Route exact path='/signup' element={<SignUp />} />
          <Route exact path='/login' element={<Login />} />
          <Route exact path='/home' element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route exact path='/loading' element={<Loading />} />
          {/* <Route exact path='/subject/:subjectid' element={<Course />} /> */}
          <Route path='/course/:courseid' element={<CourseDetails />} />
          <Route exact path='/class' element={<Class />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/blogs" element={<BlogsSection />} />
          <Route exact path='/subclass' element={<SubClass />} />
          <Route exact path='/classmates' element={<ClassMates />} />
          <Route exact path='/pricing' element={<Pricing />} />
          <Route exact path='/online' element={<Blogs />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
