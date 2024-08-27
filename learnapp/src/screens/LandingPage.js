import React, { useState } from 'react';
import styled from 'styled-components';
import NavBar from './NavBar';
import CircleCompo from '../component/circle/CircleCompo';
import 'react-fancy-circular-carousel/FancyCarousel.css';

const LandingPageWrapper = styled.div`
  font-family: 'Gabarito', sans-serif;
  background-color: #e4f2e7;
  margin: 0;
  padding: 0;
  position: relative;
`;

const HeroSection = styled.header`
  background: linear-gradient(to right, #158c43, #023616);
  color: white;
  padding: 60px 20px;
  text-align: center;
`;

const HeroContent = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const HeroButton = styled.button`
  background-color: #8cc084;
  border: none;
  color: white;
  padding: 10px 20px;
  font-size: 18px;
  cursor: pointer;
  border-radius: 5px;
  margin-top: 20px;
`;

const FeaturesSection = styled.section`
  padding: 40px 20px;
  text-align: center;
`;

const Features = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
`;

const Feature = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  max-width: 300px;
  text-align: center;
`;

const TestimonialsSection = styled.section`
  background-color: #f9f9f9;
  padding: 40px 20px;
  text-align: center;
`;

const Testimonials = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
`;

const Testimonial = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  max-width: 300px;
  text-align: center;
`;

const Footer = styled.footer`
  background-color: #023616;
  color: white;
  padding: 20px;
  text-align: center;
`;

const FooterContent = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const ToggleButton = styled.button`
  position: fixed;
  top: 16px;
  right: 6px;
  border: none;
  font-size: 30px;
  background-color: transparent;
  cursor: pointer;
  color: white;
  z-index: 20;
  transition: transform 0.7s ease-in-out; 

  &:hover {
    transform: scale(1.1); 
  }
`;

const NavWrapper = styled.div`
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 10;
  transform: ${({ isVisible }) => (isVisible ? 'translateY(0)' : 'translateY(-100%)')};
  transition: transform 0.3s ease-in-out;
`;

export default function LandingPage() {
  const [isNavVisible, setNavVisibility] = useState(false);

  const toggleNav = () => {
    setNavVisibility(!isNavVisible);
  };

  return (
    <LandingPageWrapper>
      <ToggleButton  onClick={toggleNav}>
        {isNavVisible ? <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" class="bi bi-arrow-up" viewBox="0 0 16 16">
          <path fill-rule="evenodd" d="M8 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 1 0 .708.708L7.5 2.707V14.5a.5.5 0 0 0 .5.5" />
        </svg> : <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" class="bi bi-arrow-down" viewBox="0 0 16 16">
          <path fill-rule="evenodd" d="M8 1a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L7.5 13.293V1.5A.5.5 0 0 1 8 1" />
        </svg>}
      </ToggleButton>

      <NavWrapper isVisible={isNavVisible}>
        <NavBar />
      </NavWrapper>

      <HeroSection>
        <HeroContent>
          <h2 className="text-center mt-3" style={{ fontFamily: 'cursive', fontSize: '2.5em', fontWeight: 'bold', color: 'white', textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)' }}>
            Welcome to <span style={{ color: "gray" }}>SNEAK</span> <span style={{ color: "green" }}>SMART</span>
          </h2>
          <p>Enhance your learning experience with cutting-edge tools and resources.</p>
          <HeroButton>Get Started</HeroButton>
        </HeroContent>
      </HeroSection>

      <FeaturesSection>
        <h2>Our Features</h2>
        <Features>
          <Feature>
            <h3>Interactive Lessons</h3>
            <p>Engage with interactive and immersive lessons designed to make learning fun.</p>
          </Feature>
          <Feature>
            <h3>Expert Tutors</h3>
            <p>Learn from the best with access to experienced and knowledgeable tutors.</p>
          </Feature>
          <Feature>
            <h3>Community Support</h3>
            <p>Join a community of learners and get support from peers and educators.</p>
          </Feature>
        </Features>
      </FeaturesSection>

      <CircleCompo />

      <TestimonialsSection>
        <h2>What Our Users Say</h2>
        <Testimonials>
          <Testimonial>
            <p>"Sneak Smart has transformed my learning experience! The interactive lessons are amazing."</p>
            <h4>- Jane Doe</h4>
          </Testimonial>
          <Testimonial>
            <p>"I love the community support. It’s great to have a place where I can ask questions and get help."</p>
            <h4>- John Smith</h4>
          </Testimonial>
        </Testimonials>
      </TestimonialsSection>

      <Footer>
        <FooterContent>
          <p>&copy; 2024 Sneak Smart. All rights reserved.</p>
          <p>Contact us: info@sneaksmart.com</p>
        </FooterContent>
      </Footer>
    </LandingPageWrapper>
  );
}
