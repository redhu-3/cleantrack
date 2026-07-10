import React, { useState, useEffect } from "react";
import { FiMapPin, FiDroplet, FiUsers, FiTrash2, FiChevronDown } from "react-icons/fi";
import { FaLeaf, FaRecycle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Login from "../Auth/Login";
import AboutUs from "../../pages/AboutUs/AboutUs";
import "./HeroSection.css";

function HeroSection({ onLoginSuccess, onScrollNext }) {
  const [showLogin, setShowLogin] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const navigate = useNavigate();

  
  const images = [
    "/assert/sw1.jpg",
    "/assert/sw2.jpg",
    "/assert/takewaste.jpg",
    "/assert/Slider1pic-1.jpg",
  ];

  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="hero">
      {}
      {images.map((img, index) => (
        <div
          key={index}
          className="hero-image"
          style={{
            backgroundImage: `url(${img})`,
            opacity: index === currentImage ? 1 : 0,
          }}
        />
      ))}

      {}
      <div className="hero-topbar">
        <button className="top-btn about" onClick={() => setShowAbout(true)}>
          About Us
        </button>
        <button className="top-btn login" onClick={() => setShowLogin(true)}>
          Login
        </button>
      </div>

      {}
      <div className="hero-content">
        <div className="logo">
          <img
            src="/assert/Clogo.png"
            alt="CleanTrack Logo"
            className="logo-img"
          />
          <div className="hello">
            <span className="logo-text">CleanTrack</span>
          </div>
        </div>

        <div className="hero-text">
          <h1 className="hero-heading">
            <span className="gradient-text">Empowering Citizens,</span>
            <br />
            <span className="gradient-text">Making Cities Clean</span>
          </h1>

          <p>
            Join thousands of citizens making a real difference in their
            communities through technology-powered civic engagement.
          </p>

          <div className="btn-group">
            <button className="primary-btn" onClick={() => setShowLogin(true)}>
              Start Cleaning Today
            </button>
            <button className="secondary-btn" onClick={() => navigate("/demo")}>
              Watch Demo
            </button>
          </div>
        </div>
      </div>

      {}
      <div className="floating icon1"><FaLeaf /></div>
      <div className="floating icon2"><FaRecycle /></div>
      <div className="floating icon3"><FiDroplet /></div>
      <div className="floating icon4"><FiUsers /></div>
      <div className="floating icon5"><FiTrash2 /></div>
      <div className="floating icon6"><FiMapPin /></div>

      {}
      <button className="scroll-down-btn" onClick={onScrollNext}>
        <FiChevronDown />
      </button>

      {}
      {showLogin && (
        <div className="hero-overlay">
          <Login
            onClose={() => setShowLogin(false)}
            onLoginSuccess={({ token, user }) => {
              onLoginSuccess({ token, user }); 
              setShowLogin(false);
            }}
          />
        </div>
      )}

      {}
      {showAbout && (
        <div className="hero-overlay">
          <AboutUs onClose={() => setShowAbout(false)} />
        </div>
      )}
    </section>
  );
}

export default HeroSection;
