import React, { useState, useRef, useEffect, useMemo } from "react";
import { useMediaQuery } from "react-responsive";
import { useNavigate, useParams } from "react-router-dom";
import ReactCountryFlag from "react-country-flag";
import PhoneInput from "../../components/PhoneInput";
import "../../styles/CareerView.css";
import "../../styles/phoneInput.css";
import { validateName, validateAddress, validateEmail, validatePhone, validateLinkedIn, validateResume } from "../../utils/validation";
import { formatPhoneNumber } from "../../utils/phonePatterns";
import countries from "../../data/countries";// Import section icons
import jobDescIcon from "../../assets/icons/job-description.png";
import skillsIcon from "../../assets/icons/skills.png";
import responsibilitiesIcon from "../../assets/icons/responsibilities.png";
import benefitsIcon from "../../assets/icons/benefits.png";

// Import icons for tags
import locationIcon from "../../assets/icons/location_fill.png";
import typeIcon from "../../assets/icons/time_fill.png";
import remoteIcon from "../../assets/icons/remote_fill.png";

// Upload PNG icon
import uploadIcon from "../../assets/icons/upload.png";

// Success check PNG
import checkFillIcon from "../../assets/icons/check_fill.png";
import { API_BASE_URL } from "../../config/api";

const CareerView = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1199 });
  const [job, setJob] = useState(null);
  const [jobLoading, setJobLoading] = useState(true);
  const [jobError, setJobError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [resumeTouched, setResumeTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Track submit state and form errors
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false); // track if phone field has been interacted with
  const [languagesTouched, setLanguagesTouched] = useState(false); // track if language field has been interacted with
  const [fieldErrors, setFieldErrors] = useState({
    firstName: "",
    lastName: "",
    address: "",
    phone: "",
    email: "",
    linkedIn: "",
    portfolio: "",
    languages: "",
    resume: "",
  });

  // Form data and validity
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    address: "",
    phone: "",
    countryCode: "+94", // Default to Sri Lanka
    email: "",
    linkedIn: "",
    portfolio: "",
    languages: [],
    resume: null,
  });
  const [formValid, setFormValid] = useState({
    firstName: false,
    lastName: false,
    address: false,
    phone: false,
    email: false,
    linkedIn: false,
    portfolio: false,
    languages: false,
    resume: false,
  });

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setJobLoading(true);
        setJobError("");
        if (!jobId) {
          setJob(null);
          setJobError("Job not found");
          return;
        }
        const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.message || "Failed to load job");
        }
        setJob(data);
      } catch (error) {
        console.error("Error fetching job:", error);
        setJob(null);
        setJobError(error?.message || "Failed to load job");
      } finally {
        setJobLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  // Helper: dynamic input border class
  // - When a field is valid, always show green border + check
  // - When invalid, show red border only after first submit
  // - Exception: resume field shows error immediately (file validation happens on upload)
  const getFieldClass = (field) => {
    if (formValid[field]) return "valid-field";
    if (field === "resume" && fieldErrors.resume) return "invalid-field"; // Resume field shows error immediately
    if (submitted) return "invalid-field";
    return "";
  };

  // Label generator with *
  const renderLabel = (text, required = true) => (
    <label className={`form-label ${required && !formValid.languages && (submitted || languagesTouched) && text === "Language Selection" ? "invalid-label" : ""}`}>
      {text} {required && <span className="required-star">*</span>}
    </label>
  );

  const staticSections = [
    {
      icon: jobDescIcon,
      title: "Job Description",
      type: "text",
      content:
        "Love solving problems with code? Passionate about building real-world applications? We’re looking for a motivated, tech-savvy Full Stack Developer Intern to join our innovative team. You’ll gain hands-on experience building and maintaining modern web and mobile applications in a supportive, remote-first environment while learning directly from industry experts.",
    },
    {
      icon: skillsIcon,
      title: "Skills & Requirements",
      type: "list",
      content: [
        "Solid understanding of coding logic and basic programming principles",
        "Familiarity or experience with ReactJS, Node.js, React Native, and MongoDB (bonus points!)",
        "Currently pursuing or recently completed an HND or Bachelor’s degree in Computer Science, Software Engineering, or a related field",
        "Problem-solving mindset and eagerness to learn",
        "Comfortable working both independently and in a remote team",
        "Knowledge of Git or other version control systems is a plus",
      ],
    },
    {
      icon: responsibilitiesIcon,
      title: "Key Responsibilities",
      type: "list",
      content: [
        "Collaborate with the team to design, develop, and maintain full-stack applications",
        "Build scalable APIs and ensure seamless integration between front-end and back-end systems",
        "Write clean, maintainable, and efficient code following best practices",
        "Participate in code reviews and give constructive feedback",
        "Troubleshoot and resolve performance or usability issues",
        "Propose new ideas and improvements during brainstorming sessions",
        "Stay updated with emerging AI technologies and full-stack trends",
      ],
    },
    {
      icon: benefitsIcon,
      title: "Benefits",
      type: "list",
      content: [
        "Fully remote and flexible work environment",
        "Real-world project responsibilities from day one",
        "Mentorship from experienced professionals",
        "Supportive, innovation-driven team culture",
        "Competitive internship stipend",
        "Potential full-time employment after internship",
        "Work on impactful projects shaping the future of AI and technology",
      ],
    },
  ];

  const staticTags = [
    { icon: locationIcon, text: "Jaffna" },
    { icon: typeIcon, text: "Full-time" },
    { icon: remoteIcon, text: "Remote" },
  ];

  const sections = useMemo(() => {
    if (!job) return staticSections;
    const description = job?.description || job?.jobDescription || "Job description coming soon.";
    const skills = (job?.skillsRequirements || job?.skills || []).filter(Boolean);
    const responsibilities = (job?.keyResponsibilities || job?.responsibilities || []).filter(Boolean);
    const benefits = (job?.benefits || []).filter(Boolean);

    return [
      {
        icon: jobDescIcon,
        title: "Job Description",
        type: "text",
        content: description,
      },
      {
        icon: skillsIcon,
        title: "Skills & Requirements",
        type: "list",
        content: skills.length ? skills : ["Details coming soon."],
      },
      {
        icon: responsibilitiesIcon,
        title: "Key Responsibilities",
        type: "list",
        content: responsibilities.length ? responsibilities : ["Details coming soon."],
      },
      {
        icon: benefitsIcon,
        title: "Benefits",
        type: "list",
        content: benefits.length ? benefits : ["Details coming soon."],
      },
    ];
  }, [job]);

  const tags = useMemo(() => {
    if (!job) return staticTags;
    const items = [];
    const location = job?.location || "Jaffna";
    const jobType = job?.jobType || job?.type || "Full-time";
    const remote = job?.remote || (job?.jobType === "Remote" ? "Remote" : "Remote");

    items.push({ icon: locationIcon, text: location });
    items.push({ icon: typeIcon, text: jobType });
    items.push({ icon: remoteIcon, text: remote });

    return items;
  }, [job]);

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true); // mark as submitted

    // Clear previous field errors
    const newFieldErrors = {
      firstName: "",
      lastName: "",
      address: "",
      phone: "",
      email: "",
      linkedIn: "",
      portfolio: "",
      languages: "",
      resume: "",
    };

    // Update validation for all fields
    const firstNameValid = validateName(formData.firstName);
    const lastNameValid = validateName(formData.lastName);
    const addressValid = validateAddress(formData.address);
    // Use country code and phone number separately for validation
    const phoneValid = validatePhone(formData.phone, formData.countryCode).isValid;
    const emailValid = validateEmail(formData.email);
    const linkedInValid = validateLinkedIn(formData.linkedIn);
    const portfolioValid = true; // Portfolio is optional
    const languagesValid = formData.languages.length > 0;
    // Validate resume file
    let resumeValid = false;
    if (formData.resume && formData.resume.length > 0) {
      // Check if the file is valid
      const file = formData.resume[0]; // Only one file now
      resumeValid = validateResume(file).isValid;
    } else if (selectedFiles.length === 0) {
      // If no files are selected, mark as invalid
      resumeValid = false;
    }    const updatedFormValid = {
      firstName: firstNameValid,
      lastName: lastNameValid,
      address: addressValid,
      phone: phoneValid,
      email: emailValid,
      linkedIn: linkedInValid,
      portfolio: portfolioValid,
      languages: languagesValid,
      resume: resumeValid,
    };

    // Set specific error messages for each field
    if (!firstNameValid) {
      if (formData.firstName.trim() === "") {
        newFieldErrors.firstName = "First name is required";
      } else {
        newFieldErrors.firstName =
          "First name should be 2-50 characters and can include letters, numbers, spaces, and .-'";
      }
    }

    if (!lastNameValid) {
      if (formData.lastName.trim() === "") {
        newFieldErrors.lastName = "Last name is required";
      } else {
        newFieldErrors.lastName =
          "Last name should be 2-50 characters and can include letters, numbers, spaces, and .-'";
      }
    }

    if (!addressValid) {
      if (formData.address.trim() === "") {
        newFieldErrors.address = "Address is required";
      } else {
        newFieldErrors.address =
          "Address should be at least 5 characters long and contain at least one letter";
      }
    }

    if (!phoneValid) {
      if (formData.phone.trim() === "") {
        newFieldErrors.phone = "Phone number is required";
      } else {
        newFieldErrors.phone = "Please enter a valid phone number";
      }
    }

    if (!emailValid) {
      if (formData.email.trim() === "") {
        newFieldErrors.email = "Email address is required";
      } else {
        newFieldErrors.email = "Please enter a valid email address";
      }
    }

    if (!phoneValid) {
      if (formData.phone.trim() === "") {
        newFieldErrors.phone = "Phone number is required";
      } else {
        newFieldErrors.phone = "Please enter a valid phone number";
      }
    }

    if (!linkedInValid) {      if (formData.linkedIn.trim() === "") {
        newFieldErrors.linkedIn = "LinkedIn profile is required";
      } else {
        newFieldErrors.linkedIn =
          "Please enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/yourname)";
      }
    }

    if (!languagesValid) {
      newFieldErrors.languages = "Please select at least one language";
    }

    if (!resumeValid && formData.resume && formData.resume.length > 0) {
      // If there's a file but it's invalid
      newFieldErrors.resume = "Please upload a valid resume (PDF only)";
    } else if (!resumeValid && (!formData.resume || formData.resume.length === 0)) {
      // If no file is uploaded
      newFieldErrors.resume = "Please upload a valid resume (PDF only)";
    }

    setFieldErrors(newFieldErrors);
    setFormValid(updatedFormValid);

    const allValid = Object.values(updatedFormValid).every(Boolean);
    if (!allValid) {
      setFormError("Please fill all mandatory fields correctly before submitting.");
      return;
    }
    setFormError(""); // Clear error message on successful submission
    setFieldErrors({
      firstName: "",
      lastName: "",
      address: "",
      phone: "",
      email: "",
      linkedIn: "",
      portfolio: "",
      languages: "",
      resume: "",
    }); // Clear field errors
    if (submitting) return;
    submitApplication();
  };

  const submitApplication = async () => {
    try {
      const appliedJobId = job?._id || job?.id || jobId;
      if (!appliedJobId || !/^[a-f\d]{24}$/i.test(appliedJobId)) {
        setFormError("Invalid job ID. Please open the job from the Careers page.");
        return;
      }
      setSubmitting(true);
      const formPayload = new FormData();
      formPayload.append("appliedJobId", appliedJobId);
      formPayload.append("firstName", formData.firstName.trim());
      formPayload.append("lastName", formData.lastName.trim());
      formPayload.append("address", formData.address.trim());
      formPayload.append("district", "");
      formPayload.append("emailAddress", formData.email.trim());
      formPayload.append(
        "mobileNumber",
        `${formData.countryCode || ""}${formData.phone || ""}`.trim()
      );
      formPayload.append("linkedinLink", formData.linkedIn.trim());
      formPayload.append("portfolioLink", formData.portfolio.trim());
      formPayload.append("languages", (formData.languages || []).join(", "));

      if (selectedFiles.length > 0) {
        formPayload.append("resume", selectedFiles[0]);
      }

      const response = await fetch(`${API_BASE_URL}/applications`, {
        method: "POST",
        body: formPayload,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || "Failed to submit application");
      }
      setShowSuccess(true);
    } catch (error) {
      console.error("Application submission error:", error);
      setFormError(error?.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowSuccess(false);
    navigate('/careers'); // Navigate back to careers page
  };

  // Input change handler
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormError(""); // Clear error message when user starts editing

    // Clear specific field errors when user starts typing
    setFieldErrors((prev) => ({ ...prev, [field]: "" }));

    switch (field) {
      case "firstName":
      case "lastName": {
        const isValid = validateName(value);
        setFormValid((prev) => ({ ...prev, [field]: isValid }));
        // Update error message in real-time as user types
        if (value.trim() === "") {
          setFieldErrors((prev) => ({ ...prev, [field]: `${field === 'firstName' ? 'First' : 'Last'} name is required` }));
        } else if (!isValid) {
          setFieldErrors((prev) => ({ ...prev, [field]: `${field === 'firstName' ? 'First' : 'Last'} name should be 2-50 characters and can include letters, numbers, spaces, and .-'` }));
        } else {
          setFieldErrors((prev) => ({ ...prev, [field]: "" }));
        }
        break;
      }
      case "address": {
        const isValid = validateAddress(value);
        setFormValid((prev) => ({ ...prev, address: isValid }));
        // Update error message in real-time as user types
        if (value.trim() === "") {
          setFieldErrors((prev) => ({ ...prev, address: "Address is required" }));
        } else if (!isValid) {
          setFieldErrors((prev) => ({ ...prev, address: "Address should be at least 5 characters long and contain at least one letter" }));
        } else {
          setFieldErrors((prev) => ({ ...prev, address: "" }));
        }
        break;
      }
      case "phone": {
        // Validate using the country code and phone number separately
        const { isValid } = validatePhone(value, formData.countryCode);
        setFormValid((prev) => ({
          ...prev,
          phone: isValid,
        }));
        // Update error message in real-time as user types
        if (value.trim() === "") {
          setFieldErrors((prev) => ({ ...prev, phone: "Phone number is required" }));
        } else if (!isValid) {
          setFieldErrors((prev) => ({ ...prev, phone: "Please enter a valid phone number" }));
        } else {
          setFieldErrors((prev) => ({ ...prev, phone: "" }));
        }
        break;
      }
      case "countryCode": {
        // When country code changes, clear the phone number field to prevent invalid combinations
        setFormData((prev) => ({ ...prev, countryCode: value, phone: "" }));
        // Re-validate phone (which will be empty now) when country code changes
        setFormValid((prev) => ({
          ...prev,
          phone: false,
        }));
        // Also clear any phone field errors
        setFieldErrors((prev) => ({ ...prev, phone: "" }));
        break;
      }
      case "portfolio": {
        const isValid = value.trim() !== "";
        setFormValid((prev) => ({ ...prev, portfolio: isValid }));
        // Update error message in real-time as user types
        if (value.trim() !== "" && !value.startsWith("http")) {
          setFieldErrors((prev) => ({ ...prev, portfolio: "Portfolio URL should start with http or https" }));
        } else {
          setFieldErrors((prev) => ({ ...prev, portfolio: "" }));
        }
        break;
      }
      case "email": {
        const isValid = validateEmail(value);
        setFormValid((prev) => ({
          ...prev,
          email: isValid,
        }));
        // Update error message in real-time as user types
        if (value.trim() === "") {
          setFieldErrors((prev) => ({ ...prev, email: "Email address is required" }));
        } else if (!isValid) {
          setFieldErrors((prev) => ({ ...prev, email: "Please enter a valid email address" }));
        } else {
          setFieldErrors((prev) => ({ ...prev, email: "" }));
        }
        break;
      }
      case "linkedIn": {
        const isValid = validateLinkedIn(value);
        setFormValid((prev) => ({
          ...prev,
          linkedIn: isValid,
        }));
        // Update error message in real-time as user types
        if (value.trim() === "") {
          setFieldErrors((prev) => ({ ...prev, linkedIn: "LinkedIn profile is required" }));
        } else if (!isValid) {
          setFieldErrors((prev) => ({ ...prev, linkedIn: "Please enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/yourname)" }));
        } else {
          setFieldErrors((prev) => ({ ...prev, linkedIn: "" }));
        }
        break;
      }
      default:
        break;
    }
  };
  // Resume upload
  const handleResumeChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Check if multiple files are being selected
    if (files.length > 1) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: "You can only upload one file at a time. Please select a single file.",
      }));
      setFormValid((prev) => ({ ...prev, resume: false }));
      setFormError("");
      // Reset the input value
      if (e.target) {
        e.target.value = null;
      }
      return;
    }
    
    // Only process the first selected file
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
    
    // Reset the input value
    if (e.target) {
      e.target.value = null;
    }
  };

  // Handle file upload (for both browse and drag-drop)
  const handleFileUpload = (file) => {
    if (!file) return;

    const { isValid, error } = validateResume(file);

    if (!isValid) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: prev.resume ? `${prev.resume} ${error}` : error,
      }));
      setFormValid((prev) => ({ ...prev, resume: false }));
      setFormError("");
      return;
    }

    // Replace any existing file with the new one
    setSelectedFiles([file]);
    setFormData((prev) => ({ 
      ...prev, 
      resume: [file]
    }));
    setFormValid((prev) => ({ ...prev, resume: true }));
    setResumeTouched(true);
    // Clear any existing resume error messages when a valid file is uploaded
    setFieldErrors((prev) => ({ ...prev, resume: "" }));
    setFormError("");
  };

  // Remove the uploaded file
  const removeFile = () => {
    setSelectedFiles([]);
    
    setFormData((prev) => ({ 
      ...prev, 
      resume: null
    }));
    
    // Update form validity
    setFormValid((prev) => ({ ...prev, resume: false }));
    
    // Update resumeTouched state
    setResumeTouched(false);
    
    // Clear any resume error messages when file is removed
    setFieldErrors((prev) => ({ ...prev, resume: "" }));
  };

  // Handle drag-and-drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    
    // Check if multiple files are being dropped
    if (files.length > 1) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: "You can only upload one file at a time. Please drag and drop a single file.",
      }));
      setFormValid((prev) => ({ ...prev, resume: false }));
      setFormError("");
      return;
    }
    
    // Only process the first dropped file
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  // Drag event handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set drag over to false if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  };

  return (
    <div className="career-view-container">
      {jobLoading && <p className="job-description">Loading job...</p>}
      {!jobLoading && jobError && <p className="job-description">{jobError}</p>}
      {/* Header + Tags */}
      <div className="career-header-container">
        <h1 className="career-job-title">
          {job?.title || job?.jobTitle || "Job Details"}
        </h1>

        <div className={`career-info-tags ${isMobile ? "mobile-tags" : ""}`}>
          {tags.map((tag, idx) => (
            <div key={idx} className="career-info-tag">
              <img src={tag.icon} alt={`${tag.text} icon`} className="tag-icon" />
              <span>{tag.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sections */}
      {sections.map((section, idx) => (
        <div key={idx} className="career-section-card">
          <div className="career-section-header">
            <div
              className="section-icon"
              style={{
                width: isTablet ? "50px" : "48px",
                height: isTablet ? "50px" : "48px",
              }}
            >
              <img
                src={section.icon}
                alt={`${section.title} Icon`}
                className="icon-inner"
                style={{
                  width: isTablet ? "26px" : "24px",
                  height: isTablet ? "26px" : "24px",
                }}
              />
            </div>
            <h2 className="section-title">{section.title}</h2>
          </div>

          {section.type === "text" ? (
            <p className="section-text">{section.content}</p>
          ) : (
            <ul className="section-list">
              {section.content.map((item, i) => (
                <li key={i}>
                  <span className="custom-bullet">•</span>
                  <span className="bullet-text">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {/* Application Form */}
      <div className="career-form-container">
        <h2 className="career-form-title">Apply to this role</h2>
        <form onSubmit={handleSubmit} noValidate>
          {/* Row 1 */}
          <div className="career-form-row">
            <div className="input-wrapper">
              {renderLabel("First Name")}
              <input
                type="text"
                placeholder="Enter your first name"
                className={`career-form-input ${getFieldClass("firstName")}`}
                value={formData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
              />
              {formValid.firstName && <span className="valid-check">&#10003;</span>}
              {fieldErrors.firstName && (
                <span className="error-message">{fieldErrors.firstName}</span>
              )}
            </div>

            <div className="input-wrapper">
              {renderLabel("Last Name")}
              <input
                type="text"
                placeholder="Enter your last name"
                className={`career-form-input ${getFieldClass("lastName")}`}
                value={formData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
              />
              {formValid.lastName && <span className="valid-check">&#10003;</span>}
              {fieldErrors.lastName && (
                <span className="error-message">{fieldErrors.lastName}</span>
              )}
            </div>
          </div>

          {/* Row 2 */}
          <div className="career-form-row">
            <div className="input-wrapper">
              {renderLabel("Address")}
              <input
                type="text"
                placeholder="Enter your address"
                className={`career-form-input ${getFieldClass("address")}`}
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
              />
              {formValid.address && <span className="valid-check">&#10003;</span>}
              {fieldErrors.address && (
                <span className="error-message">{fieldErrors.address}</span>
              )}
            </div>

            <div className="input-wrapper">
              {renderLabel("Mobile Number")}
              <PhoneInput
                countryCode={formData.countryCode}
                phone={formData.phone}
                onCountryCodeChange={(code) => handleInputChange("countryCode", code)}
                onPhoneChange={(phone) => {
                  setPhoneTouched(true);
                  handleInputChange("phone", phone);
                }}
                variant="career"
                isValid={phoneTouched ? formValid.phone : null}
              />
              {formValid.phone && <span className="valid-check">&#10003;</span>}
              {fieldErrors.phone && (
                <span className="error-message">{fieldErrors.phone}</span>
              )}
            </div>          </div>

          {/* Row 3 */}
          <div className="career-form-row">
            <div className="input-wrapper">
              {renderLabel("Email Address")}
              <input
                type="email"
                placeholder="Enter your email"
                className={`career-form-input ${getFieldClass("email")}`}
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                autoComplete="off"
              />
              {formValid.email && <span className="valid-check">&#10003;</span>}
              {fieldErrors.email && (
                <span className="error-message">{fieldErrors.email}</span>
              )}
            </div>

            <div className="input-wrapper">
              {renderLabel("LinkedIn Profile")}
              <input
                type="text"
                placeholder="https://linkedin.com/in/yourname"
                className={`career-form-input ${getFieldClass("linkedIn")}`}
                value={formData.linkedIn}
                onChange={(e) => handleInputChange("linkedIn", e.target.value)}
              />
              {formValid.linkedIn && <span className="valid-check">&#10003;</span>}
              {fieldErrors.linkedIn && (
                <span className="error-message">{fieldErrors.linkedIn}</span>
              )}
            </div>
          </div>

          {/* Row 4 */}
          <div className="career-form-row">
            <div className="input-wrapper">
              {renderLabel("Portfolio Link", false)}
              <input
                type="text"
                placeholder="Enter your portfolio link (optional)"
                className={`career-form-input ${getFieldClass("portfolio")}`}
                value={formData.portfolio}
                onChange={(e) => handleInputChange("portfolio", e.target.value)}
              />
              {formValid.portfolio && <span className="valid-check">&#10003;</span>}
              {fieldErrors.portfolio && (
                <span className="error-message">{fieldErrors.portfolio}</span>
              )}
            </div>

            <div className="input-wrapper language-selection-container">
              {renderLabel("Language Selection")}
              <div className="language-selection">
                {["Tamil", "Sinhala", "English"].map((lang) => (
                  <label key={lang}>
                    <input
                      type="checkbox"
                      className={(submitted || languagesTouched) && !formData.languages.includes(lang) && !formValid.languages ? "invalid-checkbox" : ""}
                      checked={formData.languages.includes(lang)}
                      onChange={(e) => {
                        // Mark the language field as touched when user interacts with it
                        setLanguagesTouched(true);
                        
                        setFormData((prev) => {
                          const updatedLanguages = e.target.checked
                            ? [...prev.languages, lang]
                            : prev.languages.filter((l) => l !== lang);

                          setFormValid((prevValid) => ({
                            ...prevValid,
                            languages: updatedLanguages.length > 0,
                          }));

                          return { ...prev, languages: updatedLanguages };
                        });
                        setFormError("");
                      }}
                    />
                    {lang}
                  </label>
                ))}
                {formValid.languages && <span className="valid-check">&#10003;</span>}
              </div>
              {!formValid.languages && formData.languages.length === 0 && (submitted || languagesTouched) && (
                <span className="error-message">Please select at least one language</span>
              )}
            </div>
          </div>

          {/* Resume upload */}
          <div className="resume-upload-container">
            {renderLabel("Upload Resume")}
            <div
              className={`resume-upload ${selectedFiles.length > 0 ? "has-files" : ""} ${isDragOver ? "drag-over" : ""} ${getFieldClass("resume")}`}
              onClick={(e) => {
                // Only trigger file input if not clicking on a button
                if (e.target.tagName !== 'BUTTON') {
                  document.getElementById("resume").click();
                }
              }}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {/* Display uploaded file inside the upload area */}
              {selectedFiles.length > 0 ? (
                <div className="uploaded-files-container">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="resume-uploaded-card">
                      <div className="resume-uploaded-card-content">
                        <div className="file-icon">📄</div>
                        <div className="file-details">
                          <span className="file-name">{file.name}</span>
                          <span className="file-size">
                            {(file.size / (1024 * 1024)).toFixed(2)} MB
                          </span>
                        </div>
                        <button
                          type="button"
                          className="remove-file-btn-card"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent triggering the upload area click
                            removeFile();
                          }}
                          title="Remove file"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                // Empty state - show upload instructions
                <>
                  <img src={uploadIcon} alt="Upload Icon" className="upload-icon" />
                  <p className="upload-instruction">
                    Click or drag a file to this area to upload your resume (PDF only)
                  </p>
                  <span className="upload-subtext">Maximum file size: 10MB</span>
                </>
              )}
              {/* Show validation checkmark on the upload area when at least one file is valid */}
              {formValid.resume && selectedFiles.length > 0 && <span className="valid-check-area">&#10003;</span>}
              <input
                type="file"
                id="resume"
                accept=".pdf"
                style={{ display: "none" }}
                onChange={handleResumeChange}
                multiple={false}
              />
            </div>
            {fieldErrors.resume && (
              <span className="error-message">{fieldErrors.resume}</span>
            )}
          </div>

          {/* Submit */}
          <div className="career-form-submit-container">
            <button type="submit" className="career-form-submit">Submit Application</button>
            {submitted && formError && (
              <div className="form-error-message" style={{ marginTop: "10px" }}>
                {formError}
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="success-modal-overlay">
          <div className="success-modal">
            <div className="success-icon">
              <div className="success-icon-circle">
                <img src={checkFillIcon} alt="Check Icon" className="success-check-img" />
              </div>
            </div>
            <h3 className="success-title">Application Sent Successfully!</h3>
            <p className="success-text">
              Thanks for applying! 🎉<br />
              Our team will review your application and get back to you soon. Stay tuned and keep an
              eye on your inbox.
            </p>
            <button className="success-btn" onClick={closeModal}>
              Back to Careers
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerView;
