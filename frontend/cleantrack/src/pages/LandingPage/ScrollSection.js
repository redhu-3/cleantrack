import React, { useEffect, useRef } from "react";
import "./ScrollSection.css";

function ScrollSection() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.2 }
    );

    const elements = sectionRef.current.querySelectorAll(".fade-up, .drone-img");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const sections = [
    {
      imgSrc: "/assert/sew2.jpg",
      title: "Waste Management",
      description: "Report overflowing bins, illegal dumping, and garbage issues.",
    },
    {
      imgSrc: "/assert/roadm.jpg",
      title: "Road & Infrastructure",
      description: "Report potholes, broken sidewalks, and road damages.",
    },
    {
      imgSrc: "/assert/manhole.jpg",
      title: "Open Manholes",
      description: "Report dangerous open manholes to prevent accidents.",
    },
    {
      imgSrc: "/assert/streetlight.jpg",
      title: "Street Lighting",
      description: "Report broken streetlights and unsafe dark spots.",
    },
  ];

  return (
    <section className="scroll-section" ref={sectionRef}>
      {/* Wave-shaped Background */}
      <div className="wave-bg">
        <img src="/assert/dust.jpg" alt="Wave Background" />
      </div>

      {/* Drone Illustration */}
      <div className="drone-container">
        <img src="/assert/drone.png" alt="Drone" className="drone-img" />
      </div>

      {/* Foreground Content */}
      <div className="scroll-content">
        <h3 className="section-subtitle fade-up">Features</h3>
        <h1 className="section-title fade-up">Centralised Command Centre</h1>
        <p className="section-desc fade-up">
          Manage civic issue reporting at scale from one platform
        </p>

        <div className="scroll-grid">
          {sections.map((section, index) => (
            <div
              className="scroll-card fade-up"
              style={{ animationDelay: `${index * 0.25}s` }}
              key={index}
            >
              <img src={section.imgSrc} alt={section.title} />
              <h2>{section.title}</h2>
              <p>{section.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ScrollSection;
