import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Loading from '../component/Loading';
import  Navbar from '../screens/NavBar';
import '../screens/Home.css';

const InstructorHome = () => {

  const [loading, setLoading] = useState(true);
   const [subjects, setSubjects] = useState([]);
   const navigate = useNavigate();

   useEffect(() => {
      const loadSubjectsData = async () => {
         try {
            let response = await fetch("http://localhost:5000/lms/subjects", {
               method: "POST",
               headers: { 'Content-type': 'application/json' }
            });
            response = await response.json();
            setSubjects(response[0]);
            setLoading(false);
         } catch (error) {
            console.error("Error loading subjects:", error);
            setLoading(false);
         }
      };

      loadSubjectsData();
   }, []);

   const handleClassRoute = (code) => {
    setLoading(true);
    setTimeout(() => {
       localStorage.setItem("subjectCode", code);
       setLoading(false);
       navigate(`/subject/${code}`);
    }, 3000);
 };


  return (
    <>
        <Navbar />
        <div className='container mt-4'>
            <div className='row'>
               {subjects.map((subject, index) => (
                  <div key={index} className='col-lg-4 mb-4'>
                     <div className='card'>
                        <div className='card-body'>
                           <h5 className='card-title'>{subject.subjectname}</h5>
                           <p className='card-text'>Subject Code: {subject.subjectcode}</p>
                           <button className='btn btn-success' onClick={() => handleClassRoute(subject.subjectcode)}>
                              Open Class
                           </button>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
    </>
  )
}

export default InstructorHome