// src/pages/AboutUs/AboutUs.js
import React from "react";
import { useNavigate } from "react-router-dom";
import "./AboutUs.css";

function AboutUs() {
  const navigate = useNavigate();

  const handleBackToHome = () => {
    navigate("/landing"); // Navigates to the Landing Page route
  };

  return (
    <div className="ct-about-root" role="region" aria-label="About CleanTrack">
      <header className="ct-about-hero">
        <h1 className="ct-about-title">
          About <span className="ct-accent">CleanTrack</span>
        </h1>
        <p className="ct-about-tagline">
          Empowering communities through smarter civic engagement.
        </p>
      </header>

      <main className="ct-about-main">
        <section className="ct-about-story">
          <h2 className="ct-section-heading">Our Mission</h2>
          <p className="ct-story-text">
            At CleanTrack, we connect citizens with local authorities to
            report, track, and resolve civic issues efficiently—building
            stronger, safer neighborhoods through collaboration and
            transparency.
          </p>
        </section>

        <section className="ct-about-impact">
          <div className="ct-impact-grid">
            <div className="ct-impact-item">
              <div className="ct-impact-number">5K+</div>
              <div className="ct-impact-label">Issues Resolved</div>
            </div>
            <div className="ct-impact-item">
              <div className="ct-impact-number">2K+</div>
              <div className="ct-impact-label">Active Users</div>
            </div>
            <div className="ct-impact-item">
              <div className="ct-impact-number">100+</div>
              <div className="ct-impact-label">Partnered Authorities</div>
            </div>
          </div>
        </section>

        <section className="ct-about-features">
          <div className="ct-features-grid">
            <article className="ct-feature">
              <div className="ct-feature-icon">🚀</div>
              <h3 className="ct-feature-title">Easy Reporting</h3>
              <p className="ct-feature-desc">
                Submit issues with photos and precise geolocation in seconds.
              </p>
            </article>

            <article className="ct-feature">
              <div className="ct-feature-icon">📍</div>
              <h3 className="ct-feature-title">Track Progress</h3>
              <p className="ct-feature-desc">
                See real-time updates and stay informed on resolutions.
              </p>
            </article>

            <article className="ct-feature">
              <div className="ct-feature-icon">🤝</div>
              <h3 className="ct-feature-title">Community Driven</h3>
              <p className="ct-feature-desc">
                Collaborate with neighbors and authorities effectively.
              </p>
            </article>
          </div>
        </section>
      </main>

      <footer className="ct-about-cta">
        <button
          type="button"
          className="ct-btn-back"
          onClick={handleBackToHome}
        >
          ← Back to Home
        </button>
      </footer>
    </div>
  );
}

export default AboutUs;
