import React, { useState,useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { Link } from "react-router-dom";
import "../../styles/Products.css";

// Existing mockups
import mockup1 from "../../assets/icons/mockup1.png";
import mockup2 from "../../assets/icons/mockup2.png";
import mockup3 from "../../assets/icons/mockup3.png";
import mockup4 from "../../assets/icons/mockup4.png";
import mockup5 from "../../assets/icons/mockup5.png";
import mockup6 from "../../assets/icons/mockup6.png";

// Real product logos
import dialusLogo from "../../assets/icons/dialus.png";
import aradanaAppLogo from "../../assets/icons/aradana_app.png";
import aradanaSmsLogo from "../../assets/icons/aradana_sms.png";
import ragiPosLogo from "../../assets/icons/ragi_pos.png";

import appStoreLogo from "../../assets/icons/appstore.png";
import googlePlayLogo from "../../assets/icons/googleplay.png";
import barcode from "../../assets/icons/barcode.png";

// Import arrow PNG
import arrowIcon from "../../assets/icons/arrow_right.png";
import { API_BASE_URL } from "../../config/api";
import { resolveApiImageUrl } from "../../utils/imageUtils";

const products = [
  {
    title: "PAI POS",
    description:
      "A robust point-of-sale system that empowers businesses with tools for inventory management, sales tracking, and customer engagement, all in one platform",
    highlight: "The Best Enterprise Resource Planning System",
    mockups: [mockup1, mockup2, mockup3],
    barcode: barcode,
  },
  {
    title: "PAI ERP",
    description:
      "An innovative delivery app that connects users with local stores and restaurants, offering a seamless experience for ordering and receiving products quickly and efficiently.",
    highlight: "The best Enterprise Resource Planning System",
    mockups: [mockup4, mockup5, mockup6],
    barcode: barcode,
  },
  {
    title: "PAI SMS",
    description:
      "An innovative Student Management System that connects users with local stores and restaurants, offering a seamless experience for ordering and receiving products quickly and efficiently.",
    highlight: "The best Student Management Application",
    mockups: [mockup1, mockup2, mockup3],
    barcode: barcode,
  },
];

const solutionPills = ["All Solutions", "Mobile Solutions", "Web Solutions"];

// Real single-product cards with categories and URLs
const singleProducts = [
  // {
  //   title: "Dialus",
  //   description:
  //     "Dialus.lk connects you with thousands of businesses and professionals across Sri Lanka from cities to villages.",
  //   logo: dialusLogo,
  //   category: "Mobile Solutions",
  //   url: "/products/dialus",
  // },
  // {
  //   title: "Aradana App",
  //   description:
  //     "The Aradana Student Management Mobile App is designed for students to easily stay connected with the school.",
  //   logo: aradanaAppLogo,
  //   category: "Mobile Solutions",
  //   url: "/products/aradana-app",
  // },
  // {
  //   title: "Aradana Web",
  //   description:
  //     "The Aradana Student Management Web Application serves as the central platform for students, teachers, and management staff.",
  //   logo: aradanaSmsLogo,
  //   category: "Web Solutions",
  //   url: "/products/aradana-sms",
  // },
  // {
  //   title: "Ragi POS",
  //   description:
  //     "The Ragi POS System is tailored for managing chic women’s apparel and accessories with ease.",
  //   logo: ragiPosLogo,
  //   category: "Web Solutions",
  //   url: "/products/ragi-pos",
  // },
];

const ProductBody = () => {
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1024 });
  const [clientProjects, setClientProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  
const [companyProjects, setCompanyProjects] = useState([]);
const [companyLoading, setCompanyLoading] = useState(true);

  // State for filter
  const [activeFilter, setActiveFilter] = useState("All Solutions");

  // Filtered products
  const filteredProducts =
    activeFilter === "All Solutions"
    ? clientProjects
    : clientProjects.filter(
        (proj) => proj.projectCategory === activeFilter
      );



      useEffect(() => {
          // Fetch client reviews from backend
          const fetchClientProjects = async () => {
            try {
              const response = await fetch(`${API_BASE_URL}/client-projects`);
              const data = await response.json();
      
              // Normalize the data like you did for team members
              const normalized = data.map(proj => ({
                __id: proj._id,
                projectName: proj.projectName || proj.name || "Unnamed Project",
                projectCategory: proj.projectCategory || proj.category || "Uncategorized",
                projectWebsite: proj.projectWebsite || proj.website || "",
                description: proj.description || "",
                projectLogo: resolveApiImageUrl(proj.projectLogo || proj.projectPhoto),
                // optional fallback if no image
              }));
      
              setClientProjects(normalized);
      
            } catch (error) {
              console.error("Error fetching client projects:", error);
             
            }
          };
      
          fetchClientProjects();
        }, []);


useEffect(() => {
  const fetchCompanyProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/company-projects`);
      const data = await response.json();

      // Normalize the data
      const normalized = data.map((proj) => ({
        __id: proj._id,
        name: proj.projectName || "Unnamed Project",
        caption: proj.caption || "",
        googlePlayLink: proj.googlePlayLink || "",
        appStoreLink: proj.appStoreLink || "",
        description: proj.description || "",
        projectLogo: resolveApiImageUrl(proj.projectPhoto),
        qrCode: resolveApiImageUrl(proj.qrCode),
        isActive: proj.isActive ?? true,
      }));

      setCompanyProjects(normalized);
      setCompanyLoading(false);
    } catch (error) {
      console.error("Error fetching company projects:", error);
      setCompanyLoading(false);
    }
  };

  fetchCompanyProjects();
}, []);


  return (
    <section className="product-body">
      {/* Title + Subtitle Container */}
      <div className={`product-header ${isMobile ? "mobile-header" : ""}`}>
        <h2 className="product-title">Our Recent Products</h2>
        <p className="product-subtitle">Innovations we’ve brought to life</p>
      </div>

      {/* Product Cards */}
      {/* <div
        className={`product-cards ${
          isMobile ? "mobile" : isTablet ? "tablet" : "desktop"
        }`}
      >
        {products.map((product) => (
          <div className="product-card" key={product.title}>
            <div className="case-study-image">
              {product.mockups.map((mockup, i) => (
                <img
                  key={i}
                  src={mockup}
                  alt={`${product.title} Mockup ${i + 1}`}
                  className={`mockup mockup-${i}`}
                />
              ))}
            </div>
            <div className="card-wrapper">
              <h3 className="product-name">{product.title}</h3>
              <span className="product-highlight">{product.highlight}</span>
              <p className="product-description">{product.description}</p>
              <div className="card-bottom">
                <div className="app-buttons">
                  <a className="google-play" aria-label="Download from Google Play">
                    <img
                      src={googlePlayLogo}
                      alt="Google Play"
                      className="store-logo"
                    />
                  </a>
                  <a className="app-store" aria-label="Download from App Store">
                    <img
                      src={appStoreLogo}
                      alt="App Store"
                      className="store-logo"
                    />
                  </a>
                </div>
                {product.barcode && (
                  <img
                    src={product.barcode}
                    alt="Product Barcode"
                    className="product-barcode"
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div> */}

      <div
  className={`product-cards ${
    isMobile ? "mobile" : isTablet ? "tablet" : "desktop"
  }`}
>
  {companyProjects.map((project) => (
    <div className="product-card" key={project.__id}>
      {/* Project Image / Mockup */}
      <div className="case-study-image">
        {project.projectLogo && (
          <img
            src={project.projectLogo}
            alt={`${project.name} Mockup`}
            className="mockup mockup-0"
          />
        )}
      </div>

      {/* Card Content */}
      <div className="card-wrapper">
        <h3 className="product-name">{project.name}</h3>
        <span className="product-highlight">{project.caption}</span>
        <p className="product-description">{project.description}</p>

        {/* Bottom Section: App Store / Google Play / QR Code */}
        <div className="card-bottom">
          <div className="app-buttons">
            {project.googlePlayLink && (
              <a
                href={project.googlePlayLink}
                target="_blank"
                rel="noreferrer"
                className="google-play"
              >
                <img
                  src={googlePlayLogo}
                  alt="Google Play"
                  className="store-logo"
                />
              </a>
            )}
            {project.appStoreLink && (
              <a
                href={project.appStoreLink}
                target="_blank"
                rel="noreferrer"
                className="app-store"
              >
                <img
                  src={appStoreLogo}
                  alt="App Store"
                  className="store-logo"
                />
              </a>
            )}
          </div>

          {project.qrCode && (
            <img
              src={project.qrCode}
              alt="Project QR Code"
              className="product-barcode"
            />
          )}
        </div>
      </div>
    </div>
  ))}
</div>


      {/* Discover More Button */}
      <div className="discover-button-container">
        <Link
          to="/products"
          className="discover-button"
          aria-label="Discover more products"
        >
          <span>Discover More</span>
        </Link>
      </div>

      {/* Our Clients Section */}
      <div className="our-clients-section">
        <h2 className="our-clients-title">Our Clients</h2>
        <p className="our-clients-subtitle">
          See what we have accomplished so far
        </p>


        {/* Functional Filter Pills */}
        <div className="solutions-nav">
          {solutionPills.map((pill) => (
            <div
              key={pill}
              className={`solution-pill ${
                activeFilter === pill ? "active" : ""
              }`}
              onClick={() => setActiveFilter(pill)}
              style={{ cursor: "pointer" }}
            >
              {pill}
              <span className="dot" />
            </div>
          ))}
        </div>
      </div>

      {/* Four Real Product Cards (Filtered) */}
      <div className="single-product-cards">
        {filteredProducts.map((proj, i) => {
          const projectTitle = proj.projectName || proj.name || proj.title || "Untitled";
          return (
            <div className="single-product-card" key={proj.__id || i}>
            <div className="product-card-logo">
              <img
                src={proj.projectLogo }
                alt={`${projectTitle} Logo`}
                style={{ width: "100%", borderRadius: "50%" }}
              />
            </div>
            <h3
              className="product-card-title"
              style={{
                fontFamily: "Source Sans Pro",
                fontStyle: "normal",
                fontWeight: 600,
                fontSize: "24px",
                lineHeight: "30px",
                color: "#1A1A1A",
              }}
            >
              {projectTitle}
            </h3>
            <p className="product-card-description">{proj.description || proj.subtitle}</p>
            <Link
              className="product-card-link"
              style={{ marginBottom: "20px" }}
              aria-label={`View ${projectTitle} product`}
            >
              View Product
              <img
                src={arrowIcon}
                alt="Arrow"
                style={{ marginLeft: "5px", width: "16px", height: "16px" }}
              />
            </Link>
            </div>
          );
        })}
      </div>

      {/* Discover More Button at the End */}
      <div className="discover-button-container-end">
        <Link
          to="/products"
          className="discover-button-end"
          aria-label="Discover more products"
        >
          <span>Discover More</span>
        </Link>
      </div>
    </section>
  );
};

export default ProductBody;
