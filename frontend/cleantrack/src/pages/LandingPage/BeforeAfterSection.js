// src/components/LandingPage/BeforeAfterSection.js
import React from "react";
import "./BeforeAfterSection.css";

function BeforeAfterSection() {
  return (
    <section className="before-after">
      <h2>See the Impact</h2>
      <div className="cards">
        <div className="card">
          <img src="/assert/oldr.jpg" alt="Before Cleanup" />
          <p>Before Cleanup</p>
        </div>
        <div className="card">
          <img src="/assert/newr.jpg" alt="After Cleanup" />
          <p>After Cleanup</p>
        </div>
      </div>
    </section>
  );
}

export default BeforeAfterSection;
