// src/components/LandingPage/CTASection.js
import React from "react";
import { Link } from "react-router-dom";
import { FiMapPin, FiBookOpen, FiZap, FiUsers, FiCamera } from "react-icons/fi";
import "./CTASection.css";

function CTASection({ onLoginClick }) {
  return (
    <section className="cta">
      <h1 className="cta-title">Ready to Transform Your City?</h1>
      <p className="cta-subtitle">
        Join the movement of citizens making real change happen. <br />
        Your voice matters, your reports count.
      </p>

      <div className="cta-buttons">
        <Link to="#" onClick={onLoginClick} className="cta-btn filled">
          <FiMapPin className="btn-icon" />
          Report an Issue
        </Link>
        <a href="#tips" className="cta-btn outline">
          <FiBookOpen className="btn-icon" />
          Learn How to Keep Your City Clean
        </a>
      </div>

      <div className="cta-features">
        <div className="feature">
          <FiZap className="feature-icon" />
          <h3>Instant Impact</h3>
          <p>Your reports reach city officials immediately</p>
        </div>
        <div className="feature">
          <FiUsers className="feature-icon" />
          <h3>Community Driven</h3>
          <p>Connect with neighbors working toward the same goals</p>
        </div>
        <div className="feature">
          <FiCamera className="feature-icon" />
          <h3>Simple Reporting</h3>
          <p>Take a photo, add details, submit – it's that easy</p>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
