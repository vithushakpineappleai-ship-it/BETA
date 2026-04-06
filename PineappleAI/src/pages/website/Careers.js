import React, { useEffect, useMemo, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Link } from "react-router-dom"; // <-- added
import "../../styles/Career.css";
import typingBro from "../../assets/icons/typing-bro.png";

// Import icons for each step
import phoneIcon from "../../assets/icons/phonescreening.png";
import interviewIcon from "../../assets/icons/interview.png";
import assessmentIcon from "../../assets/icons/assessment.png";
import onboardingIcon from "../../assets/icons/onboarding.png";

// Import icons for tags
import locationIcon from "../../assets/icons/location_fill.png";
import typeIcon from "../../assets/icons/time_fill.png";
import remoteIcon from "../../assets/icons/remote_fill.png";
import { API_BASE_URL } from "../../config/api";

/* =============================== */
/* Interview Steps Data */
/* =============================== */
const interviewSteps = [
  { title: "Phone Screening", icon: phoneIcon },
  { title: "Interview", icon: interviewIcon },
  { title: "Assessment", icon: assessmentIcon },
  { title: "Onboarding", icon: onboardingIcon },
];


/* =============================== */
/* Current Openings Helpers */
/* =============================== */
const buildExcerpt = (text, maxLength = 110) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

const formatPosted = (createdAt) => {
  if (!createdAt) return "Posted recently";
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return "Posted recently";
  const now = new Date();
  const diffMs = now - created;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Posted today";
  if (diffDays === 1) return "Posted 1 day ago";
  return `Posted ${diffDays} days ago`;
};

/* =============================== */
/* CareerPage Component */
/* =============================== */
const CareerPage = () => {
  const isDesktop = useMediaQuery({ minWidth: 1200 });
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1199 });
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoadingJobs(true);
        setJobsError("");
        const response = await fetch(`${API_BASE_URL}/jobs`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.message || "Failed to load jobs");
        }
        if (Array.isArray(data)) {
          setJobs(data);
        } else {
          setJobs([]);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setJobsError(error?.message || "Failed to load jobs");
        setJobs([]);
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchJobs();
  }, []);

  const currentOpenings = useMemo(() => {
    return jobs.map((job) => {
      const title = job.title || job.jobTitle || "this role";
      const shortDescription = buildExcerpt(
        `We're looking for a ${title} to join our team.`,
        110
      );
      return {
        id: job._id || job.id,
        title,
        description: shortDescription,
        location: job.location || "Jaffna",
        type: job.jobType || job.type || "",
        remote: job.remote || (job.jobType === "Remote" ? "Remote" : "Remote"),
        posted: formatPosted(job.createdAt || job.date || job.created),
      };
    });
  }, [jobs]);

  return (
    <div className="career-container">
      {/* Hero Section */}
      <h1
        className={`career-title ${
          isDesktop ? "desktop" : isTablet ? "tablet" : "mobile"
        }`}
      >
        Your Next Opportunity Awaits
      </h1>
      <p
        className={`career-subtitle ${
          isDesktop ? "desktop" : isTablet ? "tablet" : "mobile"
        }`}
      >
        Your next career adventure starts here. Explore roles where innovation meets impact.
      </p>
      <img src={typingBro} alt="Typing Bro" className="typing-bro" />

      {/* Interview Process Section */}
      <div className="interview-section">
        <h2 className="interview-title">Our Interview Process</h2>
        <p className="interview-subtitle">Explore Our Streamlined Interview Process</p>

        <div className="interview-steps-wrapper">
          <div className="interview-steps">
            {interviewSteps.map((step, index) => (
              <div className="step-wrapper" key={index}>
                <div className="step-circles">
                  <div className="circle large"></div>
                  <div className="circle medium"></div>
                  <div className="circle small">
                    <img src={step.icon} alt={step.title} className="step-icon" />
                  </div>
                </div>
                <p className="step-title">{step.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>


      {/* Current Openings Section */}
      <div className="current-openings-container">
        <h2 className="current-openings-title">Current Openings</h2>
        <p className="current-openings-subtitle">
          Discover our available roles and begin your adventure with PineappleAI today!
        </p>

        {/* Cards Container */}
        <div className="current-openings-cards">
          {loadingJobs ? (
            <p className="job-description">Loading jobs...</p>
          ) : jobsError ? (
            <p className="job-description">{jobsError}</p>
          ) : currentOpenings.length === 0 ? (
            <p className="job-description">No openings available right now.</p>
          ) : (
            currentOpenings.map((job, idx) => (
              <div className="current-opening-card" key={job.id || idx}>
                <div className="card-content">
                  <h3 className="job-title">{job.title}</h3>
                  <p className="job-description">{job.description}</p>
                  <div className="tags">
                    {job.location && (
                      <div className="tag">
                        <img src={locationIcon} alt="Location" className="tag-icon" />
                        {job.location}
                      </div>
                    )}
                    {job.type && (
                      <div className="tag">
                        <img src={typeIcon} alt="Type" className="tag-icon" />
                        {job.type}
                      </div>
                    )}
                    {job.remote && (
                      <div className="tag">
                        <img src={remoteIcon} alt="Remote" className="tag-icon" />
                        {job.remote}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom row: posted date + apply button */}
                <div className="bottom-row">
                  <span className="posted-date">{job.posted}</span>
                  <Link to={job.id ? `/careers/${job.id}` : "/careers"}>
                    <button className="apply-button">Apply Now</button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* View More Button */}
        <button className="view-more-button">
          <span className="view-more-text">View More</span>
        </button>
      </div>
    </div>
  );
};

export default CareerPage;

