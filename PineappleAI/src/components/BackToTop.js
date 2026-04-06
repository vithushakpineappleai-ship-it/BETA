import React, { useState, useEffect } from "react";
import arrow from "../assets/icons/arrow_up_line.png"; // replace with your arrow file
import "../styles/BackToTop.css";

const BackToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button only after scrolling 1 full viewport height (hero section)
      if (window.scrollY > window.innerHeight * 0.8) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);

    return () => {
      window.removeEventListener("scroll", toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {isVisible && (
        <div className="back-to-top" onClick={scrollToTop}>
          <img src={arrow} alt="Back to Top" />
        </div>
      )}
    </>
  );
};

export default BackToTop;
