import React, { useState } from "react";
import "../../styles/WhyChooseUs.css";
import aboutImage from "../../assets/images/Business growth-amico 1.png";

// local icons
import strategyIcon from "../../assets/icons/Frame (1).png";
import supportIcon from "../../assets/icons/hours_fill.png";
import ethicalIcon from "../../assets/icons/ai_fill.png";
import phoneIcon from "../../assets/icons/call1.png";

// lucide-react icons
import { Phone, Copy, MessageCircle } from "lucide-react";

const WhyChooseUs = () => {
  const phoneNumber = "+94 77 8800205";
  const isMobile = window.innerWidth < 768;
  const [showCopied, setShowCopied] = useState(false);

  const handlePhoneClick = (e) => {
    e.preventDefault();
    if (isMobile) {
      console.log(`Phone block clicked, triggering tel: ${phoneNumber.replace(/\s/g, "")}`);
      window.location.href = `tel:${phoneNumber.replace(/\s/g, "")}`;
    }
  };

  const handleCopyPhone = () => {
    console.log("Copy phone clicked");
    navigator.clipboard.writeText(phoneNumber);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000); // Hide after 2 seconds
  };

  const handleOpenDialer = () => {
    console.log("Open dialer clicked");
    window.open(`tel:${phoneNumber.replace(/\s/g, "")}`);
  };

  const handleWhatsApp = () => {
    console.log("WhatsApp clicked");
    window.open(`https://wa.me/${phoneNumber.replace(/\D/g, "")}`, "_blank");
  };

  return (
    <section className="why-choose-us">
      {/* Section Header */}
      <div className="choose-header">
        <h2>Why Choose Us</h2>
        <p>
          See how PineappleAI helps businesses like yours work smarter, faster,
          and more efficiently.
        </p>
      </div>

      {/* Features */}
      <div className="features">
        <div className="feature-card">
          <div className="icon-wrapper">
            <img src={strategyIcon} alt="Strategy" />
          </div>
          <h3>Modern Strategy</h3>
          <p>Deploy fast. Scale effortlessly.</p>
        </div>

        <div className="feature-card">
          <div className="icon-wrapper">
            <img src={supportIcon} alt="Support" />
          </div>
          <h3>Reliable Support</h3>
          <p>Continuous support & updates</p>
        </div>

        <div className="feature-card">
          <div className="icon-wrapper">
            <img src={ethicalIcon} alt="Ethical AI" />
          </div>
          <h3>Ethical AI</h3>
          <p>AI built with ethics at the core.</p>
        </div>
      </div>

      {/* About Us */}
      <div className="about-us">
        <div className="about-image">
          <img src={aboutImage} alt="Business Growth Illustration" />
        </div>
        <div className="about-content">
          <h4>About us</h4>
          <h2>
            One of the Fastest Way to <br /> Business Growth
          </h2>
          <p>
            We believe in transforming ideas into powerful digital solutions.
            Our <br /> team is passionate about crafting intuitive software
            products that <br /> simplify processes, empower businesses, and
            enhance everyday <br />
            experiences.
          </p>

          <div className="contact-box">
            <div className="contact-icon">
              <img src={phoneIcon} alt="Phone" />
            </div>
            <div className="contact-text">
              <h5>Get Instant Professional Advice</h5>
              <p>
                Ready to Help:{" "}
                <a
                  href={`tel:${phoneNumber}`}
                  className="phone"
                  onClick={handlePhoneClick}
                >
                  {phoneNumber}
                </a>
              </p>
            </div>
            <div className="action-buttons-wrapper">
              <div className="action-buttons">
                <button className="action-button" onClick={handleOpenDialer}>
                  <Phone size={16} />
                </button>
                <button className="action-button" onClick={handleCopyPhone}>
                  <Copy size={16} />
                </button>
                <button className="action-button" onClick={handleWhatsApp}>
                  <MessageCircle size={16} />
                </button>
              </div>
              {showCopied && (
                <div className="copied-notification">
                  Copied!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;