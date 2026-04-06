import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useMediaQuery } from "react-responsive";
import "../../styles/About.css";
import heroImage from "../../assets/icons/BusinessMerger.png";
import linkedinIcon from "../../assets/icons/linkedin_director.png";
import linkedinIconD from "../../assets/icons/linkedin_director.png";
import strategyIcon from "../../assets/icons/strategy.png";
import innovationIcon from "../../assets/icons/innovation.png";
import supportIcon from "../../assets/icons/support.png";
import improvementIcon from "../../assets/icons/improvement.png";
import missionIcon from "../../assets/icons/mission.png";
import visionIcon from "../../assets/icons/vision.png";

import { getProxiedImageUrl } from '../../utils/imageUtils';




// ------------------------------
// Imports for team member avatars
// ------------------------------
// import muzzamilImg from "../../assets/Team/2.Muzzamil.png";
// import nisothmanImg from "../../assets/Team/3. Nisothman.png";
// import thanfeesImg from "../../assets/Team/4.Thanfees.png";
// import chanulImg from "../../assets/Team/5. Chanul.png";
// import thenniyanImg from "../../assets/Team/6. Thenniyan.png";
// import jathushanImg from "../../assets/Team/9. Jathushan.png";
// import riffnaImg from "../../assets/Team/10. Riffna Banu.png";
// import keerthanaImg from "../../assets/Team/12. Keerthana.png";
// import praveenImg from "../../assets/Team/14. Praveen (UIUX Engineer Intern).png";
// import UmatharanImg from "../../assets/Team/17. Umatharan (UIUX Engineer Intern).png";
// import ShahaniImg from "../../assets/Team/20. Shahani (QA Engineer Intern).png";
// import KerushanImg from "../../assets/Team/18. Kerushan (Fullstack Engineer Intern).png";
// import HarikirushnaImg from "../../assets/Team/19. Harikirushna (Network Engineer Intern.png";
// import VithushaImg from "../../assets/Team/23. Vithusha (Full-Stack Engineer Intern).png";
// import ShahmiImg from "../../assets/Team/22. Shahmi (BA and PM Intern.png";
// import kirushanthImg from "../../assets/Team/Kirushanth.png";
// import affathImg from "../../assets/Team/Affath.png";
// import theyshneImg from "../../assets/Team/Theshnye.png";
// import nusraImg from "../../assets/Team/Nusra.png";
// import hajaniImg from "../../assets/Team/Hajani.png";
// import Abitharani from "../../assets/Team/Abitharani.png"

// ------------------------------
// Imports for directors (updated with new portrait images)
// ------------------------------
import newNayananImg from "../../assets/Team/21. Nayanan(CTO).png";
import newNivethigaImg from "../../assets/Team/24. Nivethiga (COO) - Copy.png";

// New import for the map component
import EmployeeLocationsMap from "../../components/EmployeeLocationsMap";
import { API_BASE_URL, API_ORIGIN } from "../../config/api";

const resolveTeamImage = (imagePath) => {
  if (!imagePath || typeof imagePath !== "string") return "";
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    // Use proxy for uploaded images to ensure proper content-type
    if (imagePath.includes('/uploads/')) {
      return getProxiedImageUrl(imagePath);
    }
    return imagePath;
  }
  if (imagePath.startsWith("/")) return getProxiedImageUrl(`${API_ORIGIN}${imagePath}`);
  return getProxiedImageUrl(`${API_ORIGIN}/${imagePath}`);
};

// Fallback avatar generator - creates a colored avatar with initials
const generateFallbackAvatar = (name, size = 200) => {
  if (!name) return `https://ui-avatars.com/api/?background=0D8ABC&color=fff&size=${size}&name=?`;
  
  // Get initials
  const initials = name.split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
    .substring(0, 2);
  
  // Generate consistent color based on name
  const colors = [
    '0D8ABC', '34B379', 'F59E0B', 'EF4444', '8B5CF6', 
    'EC4899', '10B981', '06B6D4', 'F97316', '8B5CF6'
  ];
  const colorIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  const backgroundColor = colors[colorIndex];
  
  return `https://ui-avatars.com/api/?background=${backgroundColor}&color=fff&size=${size}&name=${initials}`;
};

// Position priority for sorting team members
function getPositionPriority(position) {
  const priorityMap = {
    "Qa Consultant": 1,
    "Senior Project Manager": 2,
    "Associate FullStack Engineer": 3,
    "Associate UI/UX Engineer": 4,
    "Associate QA Engineer": 5,
    "Associate Network Engineer": 6,
  };
  if (priorityMap[position]) return priorityMap[position];
  if (position.includes("Intern")) return 6;
  return 7;
}

// Image error handler with fallback to proxy
const handleImageError = (e, memberName, originalSrc) => {
  // First try fallback avatar
  const fallbackSrc = generateFallbackAvatar(memberName);
  e.target.src = fallbackSrc;
  e.target.style.objectFit = 'cover';
  
  // Remove error handler to prevent infinite loop
  e.target.onerror = null;
};

const ceoData = {
  name: "Lakshan Saravanabavan",
  title: "Founder & CEO, PineappleAI",
  description:
    "CEO bringing visionary leadership and strategic direction to drive innovation and growth.",
  linkedin: "https://www.linkedin.com/in/lakshan-sara/",
};

const otherDirectors = [
  {
    name: "Nayanan Vicky",
    title: "CTO, PineappleAI",
    description:
      "CTO bringing extensive technical leadership and driving innovation in artificial intelligence solutions, overseeing the development of cutting-edge technology platforms that power our advanced software products and services globally.",
    image: newNayananImg, // Updated to new portrait image
    linkedin: "https://www.linkedin.com/in/nayanan-vicky/",
  },
  {
    name: "V. Nivethiga",
    title: "COO, PineappleAI",
    description:
      "COO leveraging deep operational expertise to streamline business processes, enhance productivity, and ensure operational excellence across all departments while maintaining the highest standards of quality and efficiency strategically.",
    image: newNivethigaImg, // Updated to new portrait image
    linkedin: "https://www.linkedin.com/in/nivethiga-veerasingam/",
  },
];








export default function About() {

  const [teamMembers, setTeamMembers] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(true);
  // ------------------------------
  // Media query hooks for responsiveness
  // ------------------------------
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1023 });
  const isMobile = useMediaQuery({ maxWidth: 767 });

  // ------------------------------
  // Stats for hero section
  // ------------------------------
  const stats = [
    { label: "Our completed Projects", value: 10 },
    { label: "Year of Experiences", value: 5 },
    { label: "Team Members", value: 24 },
  ];

  // ------------------------------
  // State to animate counters
  // ------------------------------
  const [counters, setCounters] = useState(stats.map(() => 0));

  useEffect(() => {
    const intervals = stats.map((stat, index) => {
      const increment = Math.ceil(stat.value / 100);
      return setInterval(() => {
        setCounters((prev) => {
          const newCounters = [...prev];
          if (newCounters[index] < stat.value) {
            newCounters[index] = Math.min(
              newCounters[index] + increment,
              stat.value
            );
          }
          return newCounters;
        });
      }, 80);
    });
    return () => intervals.forEach(clearInterval);
  }, []);

useEffect(() => {
  const fetchTeamMembers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/team`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || data?.message || `Failed to fetch team (${response.status})`);
      }

      if (!Array.isArray(data)) {
        throw new Error("Unexpected team API response format");
      }

      const normalized = data.map(member => ({
        _id: member._id,
        name: member.emName || "No Name",
        title: member.position || "No Title",
        description: member.description || "",
        image: resolveTeamImage(member.imagePath),
        linkedin: member.linkedinUrl || ""
      }));
      
      // Sort team members by position priority
      normalized.sort((a, b) => getPositionPriority(a.title) - getPositionPriority(b.title));
      
      setTeamMembers(normalized);

    } catch (error) {
      console.error("Error fetching team members:", error);
      setTeamMembers([]);
    } finally {
      setLoadingTeam(false);
    }
  };

  fetchTeamMembers();
}, []);


  return (
    <div className="about-page">
      {/* Hero Section + Stats */}
      <div className="hero-section">
        <div className="hero-image1">
          <img src={heroImage} alt="Business Merger" />
        </div>
        <div className="hero-text">
          <h1 className="main-heading">
            Building the most profitable <br />
            software company, worldwide.
          </h1>
          <p className="sub-heading">
            We build software that scales globally, drives growth, and maximizes
            profitability all while keeping innovation at the heart of
            everything we do.
          </p>
          <div className="stats-wrapper">
            {stats.map((stat, i) => (
              <div className="stat-column" key={i}>
                <h2 className="subheading">{counters[i]}+</h2>
                <p className="paragraph-h">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Who We Are Section + Feature Cards */}
      <div className="who-cards-wrapper">
        <div className="who-section">
          <h2 className="who-heading">
            <span className="who-black">Who</span>{" "}
            <span className="we-green">We Are?</span>
          </h2>
          <p className="about-paragraph">
            PineappleAI creates smart, user-friendly AI solutions for everyone.
            Founded in 2024, we are dedicated to innovation and excellent
            customer support. Join us in making everyday tasks simpler and
            smarter!
          </p>
          <div className="button-container">
            <Link to="/contact" className="button-link">
              <button type="button" className="button1">
                <span>Let’s Talk</span>
              </button>
            </Link>
          </div>
        </div>
        <div className="cards-grid">
          {[
            {
              icon: strategyIcon,
              head: "Strategy & Consulting",
              text: "We partner with you to develop powerful software solutions that drive growth and innovation. Our team provides strategic insights to help you navigate your challenges.",
            },
            {
              icon: innovationIcon,
              head: "Innovative Solutions",
              text: "We build cutting-edge software using the latest technologies. Our products are designed for today’s challenges and built for tomorrow’s opportunities.",
            },
            {
              icon: supportIcon,
              head: "Dedicated Support",
              text: "Our support team is here for you, around the clock. We provide prompt, effective solutions to ensure your operations run smoothly.",
            },
            {
              icon: improvementIcon,
              head: "Continuous Improvement",
              text: "Our mission extends beyond caring for children to building stronger, healthier communities.",
            },
          ].map((card, i) => (
            <div className="card" key={i}>
              <div className="card-icon">
                <img src={card.icon} alt={card.head} />
              </div>
              <div className="card-text">
                <div className="card-head">{card.head}</div>
                <div className="card-paragraph">{card.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission & Vision Cards */}
      <div className="mission-vision-wrapper">
        <div className="mission-vision-card">
          <div className="card-icon-wrapper">
            <div className="card-icon-green"></div>
            <div className="card-icon-black">
              <img src={missionIcon} alt="Mission Icon" />
            </div>
          </div>
          <div className="card-section-name">Our Mission</div>
          <div className="card-heading">
            “To design, develop, and deliver cutting-edge software products that
            solve real-world problems.”
          </div>
        </div>
        <div className="mission-vision-card">
          <div className="card-icon-wrapper">
            <div className="card-icon-green"></div>
            <div className="card-icon-black">
              <img src={visionIcon} alt="Vision Icon" />
            </div>
          </div>
          <div className="card-section-name">Our Vision</div>
          <div className="card-heading">
            “To be the leading innovator in digital transformation, empowering
            businesses worldwide through exceptional website design, mobile app
            development, software solutions, and strategic digital marketing.”
          </div>
        </div>
      </div>

      {/* Employee Locations Map */}
      <div className="container my-4">
        <h2 className="locations-heading">Global Reach, Local Insights</h2>
        <p className="locations-subheading">
          See where our talented interns are based, district by district.
        </p>
        <div style={{ height: "500px", width: "100%", position: "relative", zIndex: 1 }}>
          <EmployeeLocationsMap />
        </div>
      </div>

      {/* Board of Directors Section */}
      <div className="directors-section">
        <h2 className="directors-heading">Board of Directors</h2>
        <p className="directors-subheading">
          Our leadership team brings together decades of experience from
          prestigious organizations, including leading capital market solution
          providers, blue-chip conglomerates, and cutting-edge technology
          startups.
        </p>

        {/* CEO Card */}
        <div className="ceo-card">
          <div className="ceo-content">
            <h3 className="ceo-name">{ceoData.name}</h3>
            <h4 className="ceo-title">{ceoData.title}</h4>
          </div>
          <div className="ceo-divider"></div>
          <div className="ceo-description">
            <p>{ceoData.description}</p>
          </div>
          <div className="ceo-social-icons">
            <a
              href={ceoData.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="ceo-linkedin-link"
            >
              <img
                src={linkedinIconD}
                alt="LinkedIn"
                className="ceo-linkedin-icon"
              />
            </a>
          </div>
        </div>

        {/* Other Directors */}
        <div className="directors-grid">
          {otherDirectors.map((director, index) => (
            <div className="director-card" key={index} style={{ "--index": index }}>
              {isMobile ? (
                // Mobile layout: Consistent structure for both COO and CTO
                <div className="director-mobile-container">
                  <div className="director-image-wrapper">
                    <img
                      src={director.image}
                      alt={director.name}
                      className="director-image"
                    />
                  </div>
                  <div className="director-name-title">
                    <h3 className="director-name">{director.name}</h3>
                    <p className="director-title">{director.title}</p>
                  </div>
                  <div className="director-content">
                    <p className="director-description">{director.description}</p>
                    <div className="director-social-icons">
                      <a
                        href={director.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="director-linkedin-link"
                      >
                        <img
                          src={linkedinIconD}
                          alt="LinkedIn"
                          className="director-linkedin-icon"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                // Desktop layout: Keep original COO/CTO differences
                <>
                  {index === 1 ? (
                    // COO Card (image, name, and title on right)
                    <>
                      <div className="director-content">
                        <p className="director-description">{director.description}</p>
                        <div className="director-social-icons">
                          <a
                            href={director.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="director-linkedin-link"
                          >
                            <img
                              src={linkedinIconD}
                              alt="LinkedIn"
                              className="director-linkedin-icon"
                            />
                          </a>
                        </div>
                      </div>
                      <div className="director-right">
                        <div className="director-image-wrapper">
                          <img
                            src={director.image}
                            alt={director.name}
                            className="director-image"
                          />
                        </div>
                        <div className="director-name-title">
                          <h3 className="director-name">{director.name}</h3>
                          <p className="director-title">{director.title}</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    // CTO Card (image on left, name and title below image)
                    <>
                      <div className="director-left">
                        <div className="director-image-wrapper">
                          <img
                            src={director.image}
                            alt={director.name}
                            className="director-image"
                          />
                        </div>
                        <div className="director-name-title">
                          <h3 className="director-name">{director.name}</h3>
                          <p className="director-title">{director.title}</p>
                        </div>
                      </div>
                      <div className="director-content">
                        <p className="director-description">{director.description}</p>
                        <div className="director-social-icons">
                          <a
                            href={director.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="director-linkedin-link"
                          >
                            <img
                              src={linkedinIconD}
                              alt="LinkedIn"
                              className="director-linkedin-icon"
                            />
                          </a>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>


      <div className="meet-team-wrapper">
        <div className="team-header">
          <h2 className="meet-team-heading">Meet Our Team</h2>
          <p className="meet-team-subheading">
            Meet the minds behind PineappleAI
          </p>
        </div>
        <div className="team-members-grid">
          {teamMembers.map((member, index) => {
            // Check if the title is long enough to potentially wrap
            const isLongTitle = member.title && member.title.length > 30;
            // Check if this is the specific Shahmi card that needs extra reduction
            const isShahmiCard = member.name.includes("Shahmi") && member.title.includes("Business Analyst") && member.title.includes("Project Manager");
            
            const cardClasses = ['team-card'];
            if (isLongTitle) {
              cardClasses.push('long-title');
            }
            if (isShahmiCard) {
              cardClasses.push('shahmi-card');
            }
            
            return (
            <div className={cardClasses.join(' ')} key={index}>
              <div className="team-avatar-wrapper">
                <img
                  src={member.image}
                  alt={member.name}
                  className="team-avatar-img"
                  onError={(e) => handleImageError(e, member.name, member.image)}
                />
              </div>
              <div className="team-content">
                <div className="member-info">
                  <div className="member-name">{member.name}</div>
                  <div className="member-title">{member.title}</div>
                  <div className="member-description">{member.description}</div>
                  <div className="team-social-icons">
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="team-linkedin-link"
                      >
                        <img
                          src={linkedinIcon}
                          alt="LinkedIn"
                          className="team-linkedin-icon"
                        />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {/* Decorative/extra elements */}
      <div className="decorative-elements"></div>
    </div>
  );
}