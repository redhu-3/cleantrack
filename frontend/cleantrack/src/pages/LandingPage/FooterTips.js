// src/components/LandingPage/FooterTips.js
import React from "react";
import "./FooterSection.css"

function FooterTips() {
  return (
    <footer id="tips">
      <h3>Civic Cleanliness Tips</h3>
      <ul className="tips-carousel">
        <li>🚮 Always use a dustbin, not the street.</li>
        <li>🌱 Plant trees to make your city greener.</li>
        <li>♻ Recycle plastics and e-waste responsibly.</li>
        <li>💡 Report issues early for faster solutions.</li>
      </ul>
      <p className="copyright">
        © {new Date().getFullYear()} CleanTrack. All Rights Reserved.
      </p>
    </footer>
  );
}

export default FooterTips;
