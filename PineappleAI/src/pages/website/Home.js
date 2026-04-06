import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../../styles/Home.css";
import phoneImage1 from "../../assets/images/heropage1.png";
import phoneImage2 from "../../assets/images/heropage2.png";
import phoneImage3 from "../../assets/images/heropage3.png";

import WhyChooseUs from "./WhyChooseUs";
import Products from "./ProductsH";
import ServicesAndInternship from "./ServicesAndInternship";
import ClientsAndBlog from "./ClientsAndBlog";
import GetInTouch from "./GetInTouch";

const images = [phoneImage1, phoneImage2, phoneImage3];

const Home = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Shaping the Future with{" "}
            <span className="highlight">PineappleAI</span>
          </h1>

          <p className="hero-subtitle">
            From automation to predictive analytics, our smart AI solutions help
            your business grow faster, smarter, and stronger.
          </p>

          <div className="hero-buttons">
            <Link to="/contact">
              <button className="btn-primary">Let’s Talk</button>
            </Link>
            <Link to="/products">
              <button className="btn-outline">Discover Products</button>
            </Link>
          </div>
        </div>

        <div className="hero-image" aria-hidden="true">
          {images.map((img, index) => (
            <img
              key={index}
              src={img}
              alt={`PineappleAI preview ${index + 1}`}
              className={`slide ${index === currentIndex ? "active" : ""}`}
            />
          ))}
        </div>
      </section>

      {/* Other sections */}
      <WhyChooseUs />
      <Products />
      <ServicesAndInternship />
      <ClientsAndBlog />
      <GetInTouch />
    </>
  );
};

export default Home;
