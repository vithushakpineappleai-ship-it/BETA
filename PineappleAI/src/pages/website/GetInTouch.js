import React from "react";
import { Link } from "react-router-dom";
import "../../styles/GetInTouch.css";

// Background image
import CallBackground from "../../assets/images/woman-working-call.jpg";

const GetInTouch = () => {
  return (
    <section
      className="get-in-touch-container"
      style={{ backgroundImage: `url(${CallBackground})` }}
    >
      <div className="get-in-touch-overlay">
        <h2 className="get-in-touch-title">
          “How Can We Help You to <br /> Digitize Your Journey?”
        </h2>
        <Link to="/contact">
          <button className="get-in-touch-btn">Get In Touch</button>
        </Link>
      </div>
    </section>
  );
};

export default GetInTouch;
