import React, { useRef } from "react";
import "./LandingPage.css";

import HeroSection from "./HeroSection";
import ScrollSection from "./ScrollSection";
import BeforeAfterSection from "./BeforeAfterSection";
import CTASection from "./CTASection";
import FooterTips from "./FooterTips";

function LandingPage({ onLoginSuccess }) {
  const nextSectionRef = useRef(null);

  const scrollToNext = () => {
    if (nextSectionRef.current) {
      nextSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="landing-page">
      <HeroSection onLoginSuccess={onLoginSuccess} onScrollNext={scrollToNext} />

      {/* ✅ ScrollSection only once */}
      <div ref={nextSectionRef}>
        <ScrollSection />
      </div>

      <BeforeAfterSection />
      <CTASection />
      <FooterTips />
    </div>
  );
}

export default LandingPage;
