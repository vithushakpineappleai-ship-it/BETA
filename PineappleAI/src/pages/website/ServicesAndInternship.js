import React from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/ServicesAndInternship.css";

// Icons
import WebDevIcon from "../../assets/icons/WebDevIcon1.png";
import AppDevIcon from "../../assets/icons/AppDevIcon1.png";
import UIUXIcon from "../../assets/icons/UIUXIcon1.png";
import AIMLIcon from "../../assets/icons/AIMLIcon1.png";

// Internship illustration
import InternshipImage from "../../assets/images/Happy student-bro 1.png";

const ServicesAndInternship = () => {
  const navigate = useNavigate();

  return (
    <div className="services-internship-container">
      {/* ================= Our Valuable Services ================= */}
      <section className="services-section">
        {/* LEFT: title, text, button */}
        <div className="services-left">
          <h2 className="services-title">
            Our Valuable <br /> Services
          </h2>

          <p className="services-subtext">
            We build web apps, mobile solutions, and AI-powered tools that help
            your business run smoother and grow faster.
          </p>

          <button
            className="discover-button1"
            onClick={() => navigate("/services")}
          >
            Discover Services
          </button>
        </div>

        {/* RIGHT: cards grid */}
        <div className="services-right">
          <div className="service-box">
            <img src={WebDevIcon} alt="Web Development" className="service-icon" />
            <h3 className="service-title">Web Development</h3>
            <p className="service-desc">
              Robust, scalable web apps built with modern technologies.
            </p>
          </div>

          <div className="service-box">
            <img src={AppDevIcon} alt="App Development" className="service-icon" />
            <h3 className="service-title">App Development</h3>
            <p className="service-desc">
              Intuitive, high-performance native and cross-platform apps.
            </p>
          </div>

          <div className="service-box">
            <img src={UIUXIcon} alt="UI/UX Design" className="service-icon" />
            <h3 className="service-title">UI/UX Design</h3>
            <p className="service-desc">
              Engaging, user-friendly designs that work beautifully.
            </p>
          </div>

          <div className="service-box">
            <img src={AIMLIcon} alt="AI/ML Development" className="service-icon" />
            <h3 className="service-title">AI/ML Development</h3>
            <p className="service-desc">
              Smart, user-friendly POS systems tailored for your business.
            </p>
          </div>
        </div>
      </section>

      {/* ================= Internship Section ================= */}
      <section className="internship-section">
        <div className="internship-left">
          <div className="internship-inner">
            <h2 className="internship-title">
              Kickstart Your Career with Our Internship Program
            </h2>
            <p className="internship-subtext">
              Our mission is to nurture your child's holistic development. We
              provide a range of resources and guidance to support their
              physical, cognitive, emotional, and social.
            </p>
          </div>

          <div className="internship-list">
            <div className="internship-benefit">
              <div className="tick">✔</div>
              <div>
                <h4>Real-world Projects</h4>
                <p>Work on projects that deliver real business impact.</p>
              </div>
            </div>

            <div className="internship-benefit">
              <div className="tick">✔</div>
              <div>
                <h4>Mentorship & Guidance</h4>
                <p>Learn directly from experienced engineers.</p>
              </div>
            </div>

            <div className="internship-benefit">
              <div className="tick">✔</div>
              <div>
                <h4>Professional Growth</h4>
                <p>Build your skills, portfolio, and confidence.</p>
              </div>
            </div>

            <div className="internship-benefit">
              <div className="tick">✔</div>
              <div>
                <h4>Flexible Environment</h4>
                <p>Choose remote, hybrid, or in-office work.</p>
              </div>
            </div>
          </div>

          <button
            className="apply-button"
            onClick={() => navigate("/careers")}
          >
            Apply Now
          </button>
        </div>

        <div className="internship-right">
          <img src={InternshipImage} alt="Internship Illustration" />
        </div>
      </section>
    </div>
  );
};

export default ServicesAndInternship;