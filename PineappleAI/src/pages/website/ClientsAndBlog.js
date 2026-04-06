import React from "react";
import { Link } from "react-router-dom";
import "../../styles/ClientsAndBlog.css";
import axios from "axios"; 
import { useState, useEffect } from "react";

// Import blog data
import { blogData } from "../../data/blogData";

// Profile images
import Client1 from "../../assets/images/placeholder_client.jpg";
import Client2 from "../../assets/images/placeholder_client.jpg";
import Client3 from "../../assets/images/placeholder_client.jpg";

// Blog images
import BlogAI from "../../assets/images/blog-ai.png";
import BlogUX from "../../assets/images/blog-ux.png";
import BlogCloud from "../../assets/images/blog-cloud.jpg";

// Icons
import UserIcon from "../../assets/icons/user.png";
import CalendarIcon from "../../assets/icons/calendar.png";
import ArrowIcon from "../../assets/icons/arrow.png";
import { API_BASE_URL } from "../../config/api";
import { resolveApiImageUrl } from "../../utils/imageUtils";



const ClientsAndBlog = () => {

  const [clientReviews, setClientReviews] = useState([]);
  // const [loading, setLoading] = useState(true);

  // Use the first 3 blogs from our main blog data and create excerpts
  const blogs = blogData.slice(0, 3).map(blog => ({
    ...blog,
    excerpt: blog.description.length > 100 
      ? blog.description.substring(0, 100) + '...' 
      : blog.description
  }));

  useEffect(() => {
    // Fetch client reviews from backend
    const fetchClientReviews = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/client-reviews`);
        const data = await response.json();

        // Normalize the data like you did for team members
        const normalized = data.map(client => ({
          _id: client._id,
          name: client.name || "Anonymous",
          role: client.role || "No Role",
          review: client.review || "",
          image: resolveApiImageUrl(client.clientPhoto),
          // optional fallback if no image
        }));

        setClientReviews(normalized);

      } catch (error) {
        console.error("Error fetching client reviews:", error);
       
      }
    };

    fetchClientReviews();
  }, []);

  return (
    <div className="pcai-clients-blog-container">
      {/* ================= Testimonials ================= */}
      <section className="pcai-clients-section">
        <h2 className="pcai-clients-title">What our clients say</h2>
        <p className="pcai-clients-subtext">
          Hear from businesses who’ve grown with PineappleAI.
        </p>

        
          <div className="pcai-clients-slider">
            {clientReviews.map((client, index) => (
              <div className="pcai-client-card" key={index}>
                <img
                  src={client.image || Client1}
                  alt={client.name}
                  className="pcai-client-img"
                  loading="lazy"
                />
                <p className="pcai-client-quote" dangerouslySetInnerHTML={{ __html: client.review }} />
                <div className="pcai-client-info">
                  <h4>{client.name}</h4>
                  <p>{client.role}</p>
                </div>
              </div>
            ))}

             {/* Duplicate for smooth slider */}
            {clientReviews.map((client, index) => (
              <div className="pcai-client-card" key={"dup-" + index}>
                <img
                  src={client.image || Client1}
                  alt={client.name}
                  className="pcai-client-img"
                  loading="lazy"
                />
                <p className="pcai-client-quote" dangerouslySetInnerHTML={{ __html: client.review }} />
                <div className="pcai-client-info">
                  <h4>{client.name}</h4>
                  <p>{client.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
     
  

       

      {/* ================= Blog Section ================= */}
      <section className="pcai-blog-section">
        <h2 className="pcai-blog-title">Fresh Insights from Our Blog</h2>
        <p className="pcai-blog-subtext">
          Discover expert tips, AI trends, and business strategies to help you
          grow smarter.
        </p>

        <div className="pcai-blog-grid">
          {/* Left big blog */}
          <div className="pcai-blog-card pcai-large">
            <img src={blogs[0].image} alt={blogs[0].title} className="pcai-blog-img" />
            <div className="pcai-blog-content">
              <h3>{blogs[0].title}</h3>
              <div className="pcai-blog-meta">
                <div className="pcai-meta-item">
                  <img src={UserIcon} alt="User" className="pcai-icon" />
                  <span>{blogs[0].author}</span>
                </div>
                <div className="pcai-meta-item">
                  <img src={CalendarIcon} alt="Calendar" className="pcai-icon" />
                  <span>{blogs[0].date}</span>
                </div>
              </div>
              <p>{blogs[0].description}</p>
              <Link to={`/single-blog/${blogs[0].id}`} className="pcai-explore-link">
                Explore Article <img src={ArrowIcon} alt="Arrow" className="pcai-icon" />
              </Link>
            </div>
          </div>

          {/* Right blogs stacked */}
          <div className="pcai-blog-right">
            <div className="pcai-blog-card pcai-small">
              <img src={blogs[1].image} alt={blogs[1].title} className="pcai-blog-img" />
              <div className="pcai-blog-content">
                <h3>{blogs[1].title}</h3>
                <div className="pcai-blog-meta">
                  <div className="pcai-meta-item">
                    <img src={UserIcon} alt="User" className="pcai-icon" />
                    <span>{blogs[1].author}</span>
                  </div>
                  <div className="pcai-meta-item">
                    <img src={CalendarIcon} alt="Calendar" className="pcai-icon" />
                    <span>{blogs[1].date}</span>
                  </div>
                </div>
                <p>{blogs[1].description}</p>
                <Link to={`/single-blog/${blogs[1].id}`} className="pcai-explore-link">
                  Explore Article <img src={ArrowIcon} alt="Arrow" className="pcai-icon" />
                </Link>
              </div>
            </div>

            <div className="pcai-blog-card pcai-small">
              <img src={blogs[2].image} alt={blogs[2].title} className="pcai-blog-img" />
              <div className="pcai-blog-content">
                <h3>{blogs[2].title}</h3>
                <div className="pcai-blog-meta">
                  <div className="pcai-meta-item">
                    <img src={UserIcon} alt="User" className="pcai-icon" />
                    <span>{blogs[2].author}</span>
                  </div>
                  <div className="pcai-meta-item">
                    <img src={CalendarIcon} alt="Calendar" className="pcai-icon" />
                    <span>{blogs[2].date}</span>
                  </div>
                </div>
                <p>{blogs[2].description}</p>
                <Link to={`/single-blog/${blogs[2].id}`} className="pcai-explore-link">
                  Explore Article <img src={ArrowIcon} alt="Arrow" className="pcai-icon" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Discover More Button */}
        <button className="pcai-discover-more-btn">Discover More</button>
      </section>
    </div>
  );
};

export default ClientsAndBlog;
