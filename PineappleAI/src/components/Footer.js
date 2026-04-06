import React, { useState } from "react";
import "../styles/Footer.css";
import logo from "../assets/icons/logo-pineappleai.png";
import facebook from "../assets/icons/facebook.png";
import linkedin from "../assets/icons/linkedin.png";
import instagram from "../assets/icons/instagram.png";
import locationIcon from "../assets/icons/location_on.png";
import emailIcon from "../assets/icons/email.png";
import phoneIcon from "../assets/icons/call.png";
import { normalizeEmail, validateEmail } from "../utils/validation";

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterError, setNewsletterError] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState("");

  const handleSubscribe = () => {
    const normalized = normalizeEmail(newsletterEmail);

    if (!validateEmail(normalized)) {
      setNewsletterError("Please enter a valid email address");
      setNewsletterSuccess("");
      return;
    }

    // In a real app, call API here. For now, just show success feedback.
    setNewsletterSuccess("You have successfully subscribed to our newsletter.");
    setNewsletterError("");
    setNewsletterEmail("");
  };

  return (
    <footer>
      <div className="footer-container">
        <div className="footer-top">
          {/* Brand Section */}
          <div className="footer-section brand">
            <div className="brand-logo">
              <img src={logo} alt="PineappleAI" className="footer-logo" />
              <h1 className="footer-title">PineappleAI</h1>
            </div>
            <p>
              Connect with industry experts and embark on a journey to achieve
              unparalleled success.
            </p>
          </div>

          {/* Headings Flex Wrapper */}
          <div className="footer-top-headings">
            {/* Company Links */}
            <div className="footer-section company">
              <h3 className="company-heading">Company</h3>
              <ul className="company-links">
                <li><a href="/about">About</a></li>
                <li><a href="/services">Services</a></li>
                <li><a href="/products">Products</a></li>
                <li><a href="/blogs">Blog</a></li>
                <li><a href="/contact">Contact</a></li>
                <li><a href="/careers">Career</a></li>
              </ul>
            </div>

            {/* Services Links */}
            <div className="footer-section services">
              <h3 className="services-heading">Services</h3>
              <ul className="services-links">
                <li><a href="/services#web-development">Web Development</a></li>
                <li><a href="/services#app-development">App Development</a></li>
                <li><a href="/services#ui-ux-design">UI/UX Design</a></li>
                <li><a href="/services#ai-ml-development">AI/ML Development</a></li>
                <li><a href="/services#e-commerce-solutions">E-Commerce Solutions</a></li>
              </ul>
            </div>
          </div>

          {/* Newsletter Section */}
          <div className="footer-section newsletter">
            <h3 className="newsletter-heading">Join a Newsletter</h3>
            <div className="newsletter-box">
              <input
                type="email"
                placeholder="Enter Your Email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterError) setNewsletterError("");
                  if (newsletterSuccess) setNewsletterSuccess("");
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSubscribe();
                  }
                }}
                aria-invalid={newsletterError ? "true" : "false"}
                aria-describedby={newsletterError ? "newsletter-error" : undefined}
                autoComplete="off"
              />
              <button type="button" onClick={handleSubscribe}>
                Subscribe
              </button>
            </div>
            {newsletterError && (
              <p id="newsletter-error" className="newsletter-error-text">
                {newsletterError}
              </p>
            )}
            {newsletterSuccess && (
              <p className="newsletter-success-text">{newsletterSuccess}</p>
            )}
            <div className="social-icons">
              <a href="https://www.facebook.com/profile.php?id=61565056606415" target="_blank" rel="noopener noreferrer">
                <img src={facebook} alt="Facebook" />
              </a>
              <a href="https://www.linkedin.com/company/pineappleaicloud/posts/?feedView=all" target="_blank" rel="noopener noreferrer">
                <img src={linkedin} alt="LinkedIn" />
              </a>
              <a href="https://www.instagram.com/pineappleai_" target="_blank" rel="noopener noreferrer">
                <img src={instagram} alt="Instagram" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>© 2025 Copyright. PineappleAI(v1.0.6)</p>
          <div className="footer-contact">
            <span>
              <img src={locationIcon} alt="Location" />
              <a
                href="https://maps.app.goo.gl/KJqLtnkrCuZ645du7"
                target="_blank"
                rel="noopener noreferrer"
              >
                No. 35, Kaladdy Amman Road, Jaffna-4000, Sri Lanka
              </a>
            </span>
            <span>
              <img src={emailIcon} alt="Email" />
              <a
                href="https://mail.google.com/mail/?view=cm&to=ceo@pineappleai.cloud"
                target="_blank"
                rel="noopener noreferrer"
              >
                ceo@pineappleai.cloud
              </a>
            </span>
            <span>
              <img src={phoneIcon} alt="Phone" />
              <a href="tel:+94778800205">+94 77 8800205</a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;