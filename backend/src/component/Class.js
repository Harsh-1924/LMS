import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Class.css';

export default function Class() {
   const subjectCode = localStorage.getItem('subjectCode');
   const userId = localStorage.getItem('userId');
   const isTeacher = JSON.parse(localStorage.getItem('isLearner')) === false; // Check if the user is a teacher

   const [clickedIndex, setClickedIndex] = useState('');
   const [completedClasses, setCompletedClasses] = useState([]);
   const [subjectData, setSubjectsData] = useState({
      subjectName: '',
      subjectCode: '',
      description: '',
      classes: '',
      changes: ''
   });
   const [newTopic, setNewTopic] = useState({ title: '', content: '' });
   const [showModal, setShowModal] = useState(false); // State to control modal visibility

   useEffect(() => {
      const fetchData = async () => {
         try {
            const response = await fetch('http://localhost:5000/lms/getSubject', {
               method: 'GET',
               headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${subjectCode}`,
               },
            });
            if (!response.ok) {
               throw new Error('Failed to fetch user data');
            }

            const data = await response.json();
            if (data === null) {
               sendCompletionStatus();
            }
            console.log('data is ', data);
            setSubjectsData({
               subjectName: data.name,
               subjectCode: data.code,
               description: data.description,
               classes: data.classes,
               changes: data.changes
            });
         } catch (error) {
            console.error('Error fetching user data:', error.message);
         }
      };

      const getCompletionData = async () => {
         try {
            const response = await fetch('http://localhost:5000/lms/completstatus', {
               method: 'GET',
               headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${userId}`,
               },
            })

            if (!response.ok) {
               console.log('Failed to fetch user data');
            }

            const data = await response.json();
            console.log(data);
            setCompletedClasses(data.completion);
            console.log('value is ', data.completion);
         } catch (error) {
            sendCompletionStatus();
            console.log(error.message);
         }
      }
      fetchData();
      sendCompletionStatus();
      getCompletionData();
   }, [subjectCode, userId]);

   const classesList = Array.isArray(subjectData.classes) ? subjectData.classes : Object.values(subjectData.classes);

   const sendCompletionStatus = async (updatedClasses) => {
      try {
         console.log('entered the function ', completedClasses.length);
         const sendingData = await { userid: userId, subjectcode: subjectCode, completion: updatedClasses !== null ? updatedClasses : [0] };
         console.log(sendingData.completion);
         const response = await fetch('http://localhost:5000/lms/addstatus', {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${userId}`,
            },
            body: JSON.stringify(sendingData),
         })
      } catch (error) {
         console.log(error.message);
      }
   }

   const saveClickedIndex = (idx) => {
      setClickedIndex(idx);
   };

   const toggleCompletion = (idx) => {
      const updatedClasses = completedClasses.includes(idx)
         ? completedClasses.filter((item) => item !== idx)
         : [...completedClasses, idx];

      setCompletedClasses(updatedClasses); // Update the state immediately
      sendCompletionStatus(updatedClasses);
   };

   const [searchTerm, setSearchTerm] = useState('');

   const filteredClasses = classesList.filter((className) =>
      className[0].toLowerCase().includes(searchTerm.toLowerCase())
   );

   const handleEditTopic = (index, field, value) => {
      const updatedClasses = [...subjectData.classes];
      updatedClasses[index][field] = value;
      setSubjectsData({ ...subjectData, classes: updatedClasses });
      resizeTextArea(index, field, value); // Adjust text area size when content changes
   };

   
   const handleSaveEdits = async () => {
      try {
         const response = await fetch('http://localhost:5000/lms/updateSubject', {
            method: 'POST',
            headers: {
               'Content-Type': 'application/json',
               'Authorization': `Bearer ${userId}`,
            },
            body: JSON.stringify({ subjectCode, classes: subjectData.classes, changes: subjectData.changes }),
         });
         if (!response.ok) {
            throw new Error('Failed to update subject data');
         }
      } catch (error) {
         console.log('Error updating subject data:', error.message);
      }
   };

   const handleAddTopic = () => {
      const updatedClasses = [...subjectData.classes, [newTopic.title, newTopic.content]];
      setSubjectsData({ ...subjectData, classes: updatedClasses });
      setNewTopic({ title: '', content: '' });
      handleSaveEdits(); // Save the new topic to the server
      setShowModal(false); // Close the modal
   };

   const resizeTextArea = (index, field, value) => {
      const textarea = document.querySelector(`textarea[data-index="${index}"][data-field="${field}"]`);
      if (textarea) {
         textarea.style.height = 'auto';
         textarea.style.height = `${textarea.scrollHeight}px`;
      }
   };

   useEffect(() => {
      classesList.forEach((className, index) => {
         resizeTextArea(index, 1, className[1]);
      });
   }, [classesList]);

   return (
      <div className="container-fluid">
         <Link to={`/subject/${subjectCode}`} type="button" className="btn btn-outline-light btn-sm position-absolute top-0 start-0 mt-2 ms-2">
            ← Back   
         </Link>
         <div className="row">
            {/* Left side (Vertical Navbar for Classes) */}
            <div className="col-lg-3 bg-dark vh-100 overflow-auto d-flex flex-column align-items-center justify-content-center" style={{ paddingTop: '300px' }}>
               <div className="d-flex flex-column align-items-center ">
                  <ul className="list-group mb-2 mt-5" style={{ marginTop: '150px' }}>
                     {filteredClasses.map((className, index) => (
                        <li
                           key={index}
                           className={`list-group-item text-black ${completedClasses.includes(index) ? 'bg-success' : ''
                              }`}
                           onClick={() => saveClickedIndex(index)}
                           style={{
                              width: '100%',
                              marginBottom: '8px',
                              backgroundColor: 'rgb(221, 233, 243)',
                              cursor: 'pointer'
                           }}
                        >
                           {className[0]} Topic
                        </li>
                     ))}
                  </ul>
               </div>
               {isTeacher && (
                  <div className="mt-3 mb-5 ml-5">
                     <button className="btn btn-success" onClick={() => setShowModal(true)}>Add New Topic</button>
                  </div>
               )}
            </div>


            {/* Right side (List of Classes) */}
            <div className="col-lg-9">
               <div className="d-flex flex-column align-items-center bg-dark vh-100 overflow-auto">
                  <div className="input-group mb-3 mt-2">
                     <input
                        type="text"
                        className="form-control"
                        placeholder="Search topics..."
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ maxWidth: '200px', marginLeft: '900px' }}
                     />
                  </div>
                  <h6 className='text-light'>Page : {clickedIndex + 1}</h6>
                  <h2 className="text-center mb-4 text-white mt-5">Topic Details </h2>
                  <div className="mx-auto w-75 overflow-auto">
                     {clickedIndex === '' ? (
                        <ul
                           className="list-group mb-2"
                           style={{ maxHeight: '400px', overflowY: 'auto', color : 'white' }}
                        >
                           {/* {classesList.map((className, index) => (
                              <li key={index} className="list-group-item rounded">
                                 {className}
                              </li>
                           ))} */}
                           {classesList[0]}
                        </ul>
                     ) : (
                        <>
                           {isTeacher ? (
                              <div className='textarea-container'>
                                 <input
                                    type="text"
                                    className="form-control mb-3 transparent-textarea"
                                    value={subjectData.classes[clickedIndex][0]}
                                    onChange={(e) => handleEditTopic(clickedIndex, 0, e.target.value)}
                                 />
                                 <textarea
                                    className="form-control mb-3 transparent-textarea"
                                    value={subjectData.classes[clickedIndex][1]}
                                    onChange={(e) => handleEditTopic(clickedIndex, 1, e.target.value)}
                                    data-index={clickedIndex}
                                    data-field={1}
                                    rows={16} 
                                    style={{ minHeight: '150px', height: 'auto', resize: 'vertical'}} // Enable smooth scrolling in WebKit browsers }} // Set minimum height
                                 />
                                 <button className="btn btn-primary mb-3" onClick={handleSaveEdits}>Save Edits</button>
                              </div>
                           ) : (
                              <>
                                 {/* <textarea
                                    className="form-control mb-3 transparent-textarea"
                                    value={subjectData.classes[clickedIndex][1]}
                                    readOnly
                                    data-index={clickedIndex}
                                    data-field={1}
                                    rows={10} // Set an initial number of rows to display
                                    style={{ minHeight: '150px' }} // Set minimum height
                                 /> */}
                                 <p style={{color : 'white'}}>{subjectData.classes[clickedIndex][1]}</p>
                              </>
                           )}
                           <button
                              className="btn btn-success"
                              onClick={() => toggleCompletion(clickedIndex)}
                              style={{ marginBottom: '16px', marginLeft: '5px' }}
                           >
                              {!completedClasses.includes(clickedIndex) ?
                                 "Mark as Done ✓"
                                 : "Mark as Not Done X"
                              }
                           </button>
                        </>
                     )}
                  </div>
               </div>
            </div>
         </div>

         {/* Modal for adding a new topic */}
         {showModal && (
            <div className="modal show d-block" tabIndex="-1">
               <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content">
                     <div className="modal-header bg-dark text-white">
                        <h5 className="modal-title">Add New Topic</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                     </div>
                     <div className="modal-body">
                        <form>
                           <div className="mb-3">
                              <label htmlFor="topicTitle" className="form-label">Topic Title</label>
                              <input
                                 type="text"
                                 id="topicTitle"
                                 className="form-control"
                                 placeholder="Enter New Topic Title"
                                 value={newTopic.title}
                                 onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                              />
                           </div>
                           <div className="mb-3">
                              <label htmlFor="topicContent" className="form-label">Topic Content</label>
                              <textarea
                                 id="topicContent"
                                 className="form-control"
                                 placeholder="Enter New Topic Content"
                                 value={newTopic.content}
                                 onChange={(e) => setNewTopic({ ...newTopic, content: e.target.value })}
                                 rows={4} // Set an initial number of rows to display
                                 style={{ minHeight: '150px' }} // Set minimum height
                              />
                           </div>
                        </form>
                     </div>
                     <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                        <button type="button" className="btn btn-primary" onClick={handleAddTopic}>Add Topic</button>
                     </div>
                  </div>
               </div>
            </div>

         )}
      </div>
   );
}

