import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import "../../styles/Services.css";
import GetInTouch from "./GetInTouch";
import { API_BASE_URL } from "../../config/api";
import { resolveApiImageUrl } from "../../utils/imageUtils";
/* ---------------------------
   Service icons
   --------------------------- */
import WebDevIcon from "../../assets/icons/WebDevIcon1.png";

/* ---------------------------
   Process icons
   --------------------------- */
import ResearchIcon from "../../assets/icons/research.png";
import DesignIcon from "../../assets/icons/design.png";
import DevelopIcon from "../../assets/icons/develop.png";
import TestIcon from "../../assets/icons/test.png";
import DeployIcon from "../../assets/icons/Deploy.png";
import MaintenanceIcon from "../../assets/icons/Maintenance.png";

/* ---------------------------
   Industry icons
   --------------------------- */
import RetailIcon from "../../assets/icons/retail.png";


const ALL_TECH_CATEGORY = "Stack";
const TECH_CATEGORY_ORDER = [
  "Frontend",
  "Backend",
  "Database",
  "DevOps",
  "Mobile",
  "Cloud",
  "AI/ML",
  "Testing",
  "Others",
];

const resolveServiceIcon = (icon) => {
  return resolveApiImageUrl(icon);
};

const resolveIndustryImage = (image) => {
  return resolveApiImageUrl(image);
};

const resolveTechImage = (imagePath) => {
  return resolveApiImageUrl(imagePath);
};

const chunkArray = (items, size) => {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
};

/* ---------------------------
   Process steps
   --------------------------- */
const PROCESS_STEPS = [
  { icon: ResearchIcon, title: "Research" },
  { icon: DesignIcon, title: "Design" },
  { icon: DevelopIcon, title: "Develop" },
  { icon: TestIcon, title: "Test" },
  { icon: DeployIcon, title: "Deploy" },
  { icon: MaintenanceIcon, title: "Maintenance" },
];

/* ---------------------------
   Motion Variants
   --------------------------- */
const rowVariants = {
  hiddenLeft: { opacity: 0, x: -150 },
  hiddenRight: { opacity: 0, x: 150 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.9, ease: "easeOut" } },
};
const processVariants = {
  hidden: { opacity: 0, y: 100 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

/* ---------------------------
   Component
   --------------------------- */
const Services = () => {
  const [activeNav, setActiveNav] = useState(ALL_TECH_CATEGORY);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [industries, setIndustries] = useState([]);
  const [loadingIndustries, setLoadingIndustries] = useState(true);
  const [techStacks, setTechStacks] = useState([]);
  const [loadingTechStacks, setLoadingTechStacks] = useState(true);

  const techCategories = React.useMemo(() => {
    const available = [...new Set(techStacks.map((tech) => tech.category).filter(Boolean))];
    const ordered = TECH_CATEGORY_ORDER.filter((category) => available.includes(category));
    const remaining = available.filter((category) => !ordered.includes(category));
    return [ALL_TECH_CATEGORY, ...ordered, ...remaining];
  }, [techStacks]);

  useEffect(() => {
    if (!techCategories.includes(activeNav)) {
      setActiveNav(ALL_TECH_CATEGORY);
    }
  }, [activeNav, techCategories]);

  const filteredTechStacks =
    activeNav === ALL_TECH_CATEGORY
      ? techStacks
      : techStacks.filter((tech) => tech.category === activeNav);

  const rows = chunkArray(filteredTechStacks, 6);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/services`);
        if (!response.ok) {
          throw new Error(`Failed to load services: ${response.status}`);
        }
        const data = await response.json();
        const normalized = Array.isArray(data)
          ? data.map((service) => ({
              id: service._id,
              title: service.name || "Untitled Service",
              desc: service.description || "",
              icon: service.icon || "",
            }))
          : [];
        setServices(normalized);
      } catch (error) {
        console.error("Error fetching services:", error);
        setServices([]);
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  useEffect(() => {
    const fetchTechStacks = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/tech-stack`);
        if (!response.ok) {
          throw new Error(`Failed to load tech stacks: ${response.status}`);
        }
        const data = await response.json();
        const normalized = Array.isArray(data)
          ? data.map((tech) => ({
              id: tech._id,
              technology: tech.technology || "Technology",
              category: tech.category || "Others",
              image: tech.image || "",
            }))
          : [];
        setTechStacks(normalized);
      } catch (error) {
        console.error("Error fetching tech stacks:", error);
        setTechStacks([]);
      } finally {
        setLoadingTechStacks(false);
      }
    };

    fetchTechStacks();
  }, []);

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/industries`);
        if (!response.ok) {
          throw new Error(`Failed to load industries: ${response.status}`);
        }
        const data = await response.json();
        const normalized = Array.isArray(data)
          ? data.map((industry) => ({
              id: industry._id,
              title: industry.name || "Untitled Industry",
              image: industry.image || "",
            }))
          : [];
        setIndustries(normalized);
      } catch (error) {
        console.error("Error fetching industries:", error);
        setIndustries([]);
      } finally {
        setLoadingIndustries(false);
      }
    };

    fetchIndustries();
  }, []);

  return (
    <section className="services-container" aria-label="Our Services and Tech Stack">
      {/* Services */}
      <div className="services-header">
        <h2 className="section-title1">Our Services</h2>
        <p className="section-subtitle">
          Smart, scalable, and user-friendly IT solutions tailored to grow your business.
        </p>
      </div>

      <div className="services-grid-s" role="list">
        {loadingServices ? (
          <div className="services-status">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="services-status">No services available right now.</div>
        ) : (
          services.map((s) => {
            const iconSrc = s.icon ? resolveServiceIcon(s.icon) : WebDevIcon;
            return (
              <article key={s.id} className="service-card-s" role="listitem">
                <img src={iconSrc} alt={`${s.title} icon`} className="service-icon-s" />
                <h3 className="service-title-s">{s.title}</h3>
                <p className="service-desc-s">{s.desc}</p>
              </article>
            );
          })
        )}
      </div>

      {/* Tech stack header */}
      <div className="tech-header">
        <h2 className="section-title1" style={{ marginBottom: '16px' }}>
          Our Tech Stack
        </h2>
        <p className="section-subtitle" style={{ marginTop: '0' }}>
          The Right Tools to Power Smarter, Scalable Solutions
        </p>
      </div>

      {/* Nav */}
      <nav className="tech-nav" aria-label="Tech categories">
        {techCategories.map((n) => (
          <button
            key={n}
            className={`tech-nav-btn ${n === activeNav ? "active" : ""}`}
            onClick={() => setActiveNav(n)}
            aria-pressed={n === activeNav}
            type="button"
          >
            {n}
          </button>
        ))}
      </nav>

      {/* Tech rows */}
      <div className="tech-stack">
        {loadingTechStacks ? (
          <div className="services-status">Loading tech stack...</div>
        ) : rows.length === 0 ? (
          <div className="services-status">No technologies available right now.</div>
        ) : (
          rows.map((row, rIndex) => {
            const rowClass = activeNav === ALL_TECH_CATEGORY ? `tech-row-${rIndex + 1}` : "tech-row";
            const direction = rIndex % 2 === 0 ? "hiddenLeft" : "hiddenRight";
            return (
              <motion.div
                key={`${activeNav}-${rIndex}`}
                className={`tech-row ${rowClass}`}
                variants={rowVariants}
                initial={direction}
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
              >
                {row.map((tech) => (
                  <div key={tech.id} className="tech-img-wrap">
                    <img
                      src={resolveTechImage(tech.image) || WebDevIcon}
                      alt={`${tech.technology} icon`}
                      className="tech-img"
                      draggable={false}
                    />
                  </div>
                ))}
              </motion.div>
            );
          })
        )}
      </div>

      {/* Our Process */}
      <div className="process-header">
        <h2 className="process-title">Our Process</h2>
        <p className="process-subtitle">
          A Simple, Transparent, and Effective Workflow to Deliver the Best Results
        </p>
      </div>

      <div className="process-grid">
        {PROCESS_STEPS.map((step, i) => (
          <motion.div
            key={i}
            className="process-card"
            variants={processVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="process-icon-box">
              <img src={step.icon} alt={`${step.title} icon`} className="process-icon" />
            </div>
            <h3 className="process-name">{step.title}</h3>
            <div className="process-underline">
              <span className="line-lg"></span>
              <span className="line-sm"></span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Industries */}
      <div className="industries-header">
        <h2 className="industries-title">Industries We Serve</h2>
        <p className="industries-subtitle">
          We help businesses across industries transform with custom IT solutions.
        </p>
      </div>

      <div className="industries-grid">
        {loadingIndustries ? (
          <div className="industries-status">Loading industries...</div>
        ) : industries.length === 0 ? (
          <div className="industries-status">No industries available right now.</div>
        ) : (
          industries.map((ind) => {
            const iconSrc = ind.image ? resolveIndustryImage(ind.image) : RetailIcon;
            return (
              <div key={ind.id} className="industry-card">
                <div className="industry-icon-box">
                  <img src={iconSrc} alt={`${ind.title} icon`} className="industry-icon" />
                </div>
                <h3 className="industry-name">{ind.title}</h3>
              </div>
            );
          })
        )}
      </div>
      {/* Get In Touch Section */}
      <GetInTouch />
    </section>
  );
};

export default Services;




