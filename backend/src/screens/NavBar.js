import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Loading from '../component/Loading';

export default function NavBar() {
   const [loading, setLoadingStatus] = useState(false);
   let navigate = useNavigate();

   const handleLogout = () => {
      setLoadingStatus(true);
      setTimeout(() => {
         localStorage.clear();
         setLoadingStatus(false);
         navigate('/');
      }, 2000);
   };

   const handleProfile = () => {
      setLoadingStatus(true);
      setTimeout(() => {
         setLoadingStatus(false);
         navigate('/userprofile');
      }, 2000);
   };

   const handleHome = () => {
      setLoadingStatus(true);
      setTimeout(() => {
         setLoadingStatus(false);
         navigate( localStorage.getItem('isLearner') === "true" ?  '/home' : "/instructorhome");
      }, 2000);
   };

   const handlePricing = () => {
      setLoadingStatus(true);
      setTimeout(() => {
         setLoadingStatus(false);
         navigate('/pricing');
      }, 2000);
   };

   const handleOnlineCommunity = () => {
      setLoadingStatus(true);
      setTimeout(() => {
         setLoadingStatus(false);
         navigate('/online');
      }, 2000);
   }

   return (
      <NavWrapper>
         {
            !loading ?
               <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
                  <div className="container-fluid">
                     <Link to='/' className="navbar-brand">
                        <span className="brand-part1">SS </span>
                        <span className="brand-part2">SNEAK</span>
                        <span className="brand-part3"> SMART</span>
                     </Link>
                     <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavDropdown" aria-controls="navbarNavDropdown" aria-expanded="false" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                     </button>
                     <div className="collapse navbar-collapse" id="navbarNavDropdown">
                        <ul className="navbar-nav ms-auto">
                           {
                              !localStorage.getItem("authToken") ?
                                 <>
                                    <li className="nav-item">
                                       <button className="nav-link btn btn-light" onClick={handlePricing} style={buttonStyle}>
                                          Pricing
                                       </button>
                                    </li>
                                    <li className="nav-item">
                                       <Link className="nav-link btn btn-light" to='/signup' style={buttonStyle}>SignUp</Link>
                                    </li>
                                    <li className="nav-item">
                                       <Link className="nav-link btn btn-light" to='/login' style={buttonStyle}>Login</Link>
                                    </li>
                                 </>
                                 : ""
                           }
                           {
                              localStorage.getItem("authToken") ?
                                 <>
                                    <li className="nav-item">
                                       <button className="nav-link btn btn-light" onClick={handleHome} style={buttonStyle}>
                                          {loading ? <Loading /> : 'Home'}
                                       </button>
                                    </li>
                                    <li className="nav-item">
                                       <button className="nav-link btn btn-light" onClick={handleProfile} style={buttonStyle}>Your Profile</button>
                                    </li>
                                    <li className="nav-item">
                                       <button className="nav-link btn btn-light" onClick={handleLogout} style={buttonStyle}>
                                          {loading ? <Loading /> : 'Logout'}
                                       </button>
                                    </li>
                                 </>
                                 : ""
                           }
                        </ul>
                     </div>
                  </div>
               </nav>
               : <Loading />
         }
      </NavWrapper>
   );
}

const NavWrapper = styled.div`
   .navbar {
      background: rgba(21, 140, 67, 0.8);
      backdrop-filter: blur(20px);
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
      transition: all 0.3s ease-in-out;
   }
   
   .navbar-brand {
      font-size: 24px;
      font-weight: bold;
      text-decoration: none;
   }

   .brand-part1 {
      color: #8cc084;
   }

   .brand-part2 {
      border-bottom: 2px solid black;
   }

   .brand-part3 {
      color: #000000;
      border-bottom: 2px solid #fff;
   }

   .nav-link {
      color: #000000 !important;
      background-color: rgba(221, 233, 243, 0.8);
      border-radius: 5px;
      transition: all 0.3s ease-in-out;
      margin: 0 5px;
   }

   .nav-link:hover {
      background-color: rgba(221, 233, 243, 1);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
      transform: translateY(-2px);
   }

   .navbar-toggler {
      border: none;
   }

   .navbar-toggler-icon {
      background-image: url('data:image/svg+xml;charset=utf8,%3Csvg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath stroke="rgba%28168, 175, 181, 0.7%29" stroke-width="2" stroke-linecap="round" stroke-miterlimit="10" d="M4 7h22M4 15h22M4 23h22"/%3E%3C/svg%3E');
   }
`;

const buttonStyle = {
   backgroundColor: 'rgb(221, 233, 243)',
   border: 'none',
   padding: '10px 20px',
   fontSize: '16px',
   cursor: 'pointer',
   borderRadius: '5px'
};
