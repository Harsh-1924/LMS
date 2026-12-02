import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Loading from '../component/Loading';
import './Home.css';

export default function Home() {
   const [loading, setLoading] = useState(true);
   const [subjects, setSubjects] = useState([]);
   const [error, setError] = useState('');
   const navigate = useNavigate();

   useEffect(() => {
      const loadSubjectsData = async () => {
         try {
            const res = await fetch("http://localhost:5000/lms/subjects", {
               method: "POST",
               headers: { 'Content-type': 'application/json' }
            });

            if (!res.ok) {
               throw new Error(`Server error: ${res.status}`);
            }

            const data = await res.json();

            // Accepts [[...rows]] or [...rows]
            const list = Array.isArray(data?.[0]) ? data[0] : data;
            const clean = Array.isArray(list) ? list.filter(Boolean) : [];

            if (clean.length === 0) {
               setError('No subjects found. Check that the backend returns data.');
            }
            setSubjects(clean);
         } catch (err) {
            console.error("Error loading subjects:", err);
            setError(err.message || 'Failed to load subjects');
            setSubjects([]);
         } finally {
            setLoading(false);
         }
      };

      loadSubjectsData();
   }, []);

   const handleLogout = () => {
      localStorage.clear();
      navigate('/login');
   };

   const handleProfile = () => navigate('/userprofile');

   const handleClassRoute = (code) => {
      localStorage.setItem("subjectCode", code);
      navigate(`/subject/${code}`);
   };

   const handleClassmates = () => navigate('/classmates');

   if (loading) {
      return <Loading />;
   }

   return (
      <div>
         <nav
            className="navbar navbar-expand-lg bg-body-tertiary navbar-dark bg-dark"
            style={{
               background: 'linear-gradient(to right, #c2bcbc, #3b3838)',
               padding: '20px',
               color: 'white',
               textAlign: 'center',
               borderRadius: '10px',
               boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
            }}
         >
            <div className="container-fluid">
               <Link
                  to='/'
                  className="navbar-brand text-dark"
                  style={{ textDecoration: 'none', fontSize: '24px', fontWeight: 'bold' }}
               >
                  <span style={{ color: '#0f572a' }}>SS </span>
                  <span style={{ borderBottom: '2px solid black' }}>SNEAK</span>
                  <span style={{ color: '#000000', borderBottom: '2px solid #fff' }}> SMART</span>
               </Link>

               <button
                  className="navbar-toggler"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#navbarNavDropdown"
                  aria-controls="navbarNavDropdown"
                  aria-expanded="false"
                  aria-label="Toggle navigation"
               >
                  <span className="navbar-toggler-icon"></span>
               </button>

               <div className="collapse navbar-collapse" id="navbarNavDropdown">
                  <ul className="navbar-nav ms-auto">
                     {!localStorage.getItem("authToken") ? (
                        <>
                           <li className="nav-item">
                              <Link className="nav-link btn btn-light text-dark ms-4 mx-2" to='/signup' style={{ backgroundColor: '#e4f2e7' }}>
                                 SignUp
                              </Link>
                           </li>
                           <li className="nav-item">
                              <Link className="nav-link btn btn-light text-dark ms-4 mx-2" to='/login' style={{ backgroundColor: '#e4f2e7' }}>
                                 Login
                              </Link>
                           </li>
                        </>
                     ) : (
                        <>
                           <li className="nav-item ms-auto">
                              <button className="nav-link btn btn-light text-dark mx-4" onClick={handleClassmates} style={{ backgroundColor: '#e4f2e7' }}>
                                 Your Classmates
                              </button>
                           </li>
                           <li className="nav-item ms-auto">
                              <button className="nav-link btn btn-light text-dark" onClick={handleProfile} style={{ backgroundColor: '#e4f2e7' }}>
                                 Your Profile
                              </button>
                           </li>
                           <li className="nav-item ms-auto">
                              <button className="nav-link btn btn-light text-dark ms-4 mx-2" onClick={handleLogout} style={{ backgroundColor: '#e4f2e7' }}>
                                 Logout
                              </button>
                           </li>
                        </>
                     )}
                  </ul>
               </div>
            </div>
         </nav>

         <div className='container mt-4'>
            {error && <div className='alert alert-warning'>{error}</div>}

            <div className='row'>
               {subjects.map((subject, index) => (
                  <div key={subject.subjectcode ?? index} className='col-lg-4 mb-4'>
                     <div className='card'>
                        <div className='card-body'>
                           <h5 className='card-title'>{subject.subjectname}</h5>
                           <p className='card-text'>Subject Code: {subject.subjectcode}</p>
                           <button
                              className='btn btn-success'
                              onClick={() => handleClassRoute(subject.subjectcode)}
                           >
                              Open Class
                           </button>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </div>
   );
}