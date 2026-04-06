import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import "../styles/Header.css";
import logo from "../assets/icons/logo-pineappleai.png";

// Version info
import { DEPLOYMENT_INFO } from "../version";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <header className="header">
      {/* Logo */}
      <Link to="/" className="logo-container">
        <img src={logo} alt="PineappleAI" className="logo" />
        <h1 className="logo-text">PineappleAI</h1>
      </Link>

      {/* Desktop + Mobile Nav */}
      <nav className={`nav-links ${isMenuOpen ? "mobile" : ""}`}>
        <NavLink to="/" end onClick={() => setIsMenuOpen(false)}>
          Home
        </NavLink>
        <NavLink to="/about" onClick={() => setIsMenuOpen(false)}>
          About
        </NavLink>
        <NavLink to="/services" onClick={() => setIsMenuOpen(false)}>
          Services
        </NavLink>
        <NavLink to="/products" onClick={() => setIsMenuOpen(false)}>
          Products
        </NavLink>
        <NavLink to="/blogs" onClick={() => setIsMenuOpen(false)}>
          Blogs
        </NavLink>
        <NavLink to="/contact" onClick={() => setIsMenuOpen(false)}>
          Contact
        </NavLink>

        {/* ✅ Careers button for mobile */}
        <NavLink
          to="/careers"
          className="careers-btn mobile-only"
          onClick={() => setIsMenuOpen(false)}
        >
          Careers
        </NavLink>
      </nav>

      {/* ✅ Careers button for desktop */}
      <NavLink to="/careers" className="careers-btn desktop-only">
        Careers
      </NavLink>

      {/* Hamburger Menu Icon */}
      <div className="menu-toggle" onClick={toggleMenu}>
        {isMenuOpen ? "✖" : "☰"}
      </div>
      
      {/* Version display for debugging */}
      <div className="header-version-info">
        <span className="header-version-text">
          {DEPLOYMENT_INFO.version} | {DEPLOYMENT_INFO.environment}
        </span>
      </div>
    </header>
  );
}
