import React, { useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Phone, Copy, MessageCircle, Mail } from "lucide-react";
import "../../styles/Contact.css";
import "../../styles/phoneInput.css";
import { normalizeEmail, validateEmail, validateName, validatePhone } from "../../utils/validation";
import PhoneInput from "../../components/PhoneInput";
import contactService from "../../services/contactService";

// Importing icons for contact info and social media
import phoneIcon from "../../assets/icons/C-call.png";
import emailIcon from "../../assets/icons/C-mail.png";
import locationIcon from "../../assets/icons/location.png";
import facebookIcon from "../../assets/icons/facebook_line.png";
import instagramIcon from "../../assets/icons/instagram_line.png";
import linkedinIcon from "../../assets/icons/linkedin.png";
import youtubeIcon from "../../assets/icons/C-youtube.png";
import dropdownArrow from "../../assets/icons/drop-bu.png";

function ContactPage() {
  const [submitted, setSubmitted] = useState(false); // track form submission
  const [formError, setFormError] = useState(); // form error message
  const [showSuccess, setShowSuccess] = useState(false); // success message state
  const [copiedPhone, setCopiedPhone] = useState(false); // state for phone number copied feedback
  const [copiedEmail, setCopiedEmail] = useState(false); // state for email copied feedback
  const [phoneTouched, setPhoneTouched] = useState(false); // track if phone field has been interacted with

  // Field-specific error messages
  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    email: "",
    phone: "",
    services: "",
    message: "",
  });

  const phoneNumber = "+94 77 8800205";
  const emailAddress = "ceo@pineappleai.cloud";
  const isMobile = useMediaQuery({ maxWidth: 767 }) || window.innerWidth <= 767; // Fallback
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1023 });

  // Form data and validity
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    countryCode: "+94", // Default to Sri Lanka
    services: "",
    message: "",
  });

  const [formValid, setFormValid] = useState({
    name: false,
    email: false,
    services: false,
    message: false,
    phone: false,
  });

  const formCardStyle = {
    width: isMobile ? "90%" : isTablet ? "80%" : "auto",
    marginBottom: isMobile || isTablet ? "30px" : "0",
  };

  const infoCardStyle = {
    width: isMobile ? "90%" : isTablet ? "80%" : "300px",
    textAlign: "left",
    position: "relative",
  };

  const containerStyle = {
    flexDirection: isMobile || isTablet ? "column" : "row",
    alignItems: isMobile ? "flex-start" : "stretch",
    gap: isMobile ? "20px" : "40px",
  };

  const validateMessage = (message) => {
    return message.trim().length >= 10; // At least 10 characters
  };

  const getFieldClass = (field) => {
    if (formValid[field]) return "valid-field";
    if (submitted) return "invalid-field";
    return "";
  };

  // Handle phone block click (triggers tel: for the block, not buttons)
  const handlePhoneClick = (e) => {
    // Prevent triggering tel: if clicking buttons on non-mobile
    if (!isMobile && e.target.closest(".action-button")) return;
    console.log("Phone block clicked, triggering tel:", phoneNumber.replace(/\s/g, ""));
    window.location.href = `tel:${phoneNumber.replace(/\s/g, "")}`;
  };

  // Handle copy phone number
  const handleCopyPhone = (e) => {
    e.stopPropagation();
    console.log("Copy phone clicked");
    navigator.clipboard.writeText(phoneNumber.replace(/\s/g, ""));
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  // Handle open phone app
  const handleOpenDialer = (e) => {
    e.stopPropagation();
    console.log("Open dialer clicked");
    window.location.href = `tel:${phoneNumber.replace(/\s/g, "")}`;
  };

  // Handle WhatsApp
  const handleWhatsApp = (e) => {
    e.stopPropagation();
    console.log("WhatsApp clicked");
    window.open(`https://wa.me/${phoneNumber.replace(/\s/g, "")}`, "_blank");
  };

  // Handle email block click (triggers mailto: on mobile, not buttons)
  const handleEmailClick = (e) => {
    if (!isMobile && e.target.closest(".action-button")) return;
    console.log("Email block clicked, isMobile:", isMobile);
    window.open(`mailto:${emailAddress}`, "_self");
  };

  // Handle open email app
  const handleOpenEmail = (e) => {
    e.stopPropagation();
    console.log("Open email clicked");
    window.open(`mailto:${emailAddress}`, "_self");
  };

  // Handle copy email
  const handleCopyEmail = (e) => {
    e.stopPropagation();
    console.log("Copy email clicked");
    navigator.clipboard.writeText(emailAddress);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  // Handle location click for debugging
  const handleLocationClick = (e) => {
    e.preventDefault();
    console.log("Location block clicked, opening:", "https://maps.app.goo.gl/KJqLtnkrCuZ645du7");
    window.open("https://maps.app.goo.gl/KJqLtnkrCuZ645du7", "_blank");
  };

  // Form input and submission handlers
  const handleInputChange = (field, value) => {
    setFormError("");

    // Clear specific field error when user starts typing
    setFieldErrors((prev) => ({ ...prev, [field]: "" }));

    if (field === "email") {
      const normalizedEmail = normalizeEmail(value);
      setFormData((prev) => ({ ...prev, email: normalizedEmail }));
      setFormValid((prev) => ({ ...prev, email: validateEmail(normalizedEmail) }));
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: value }));

    switch (field) {
      case "name":
        setFormValid((prev) => ({ ...prev, name: validateName(value) }));
        break;
      case "phone": {
        // Validate using the country code and phone number separately
        const { isValid } = validatePhone(value, formData.countryCode);
        setFormValid((prev) => ({ ...prev, phone: isValid }));
        break;
      }
      case "countryCode":
        // When country code changes, clear the phone number field to prevent invalid combinations
        setFormData((prev) => ({ ...prev, countryCode: value, phone: "" }));
        // Re-validate phone (which will be empty now) when country code changes
        setFormValid((prev) => ({ ...prev, phone: false }));
        // Also clear any phone field errors
        setFieldErrors((prev) => ({ ...prev, phone: "" }));
        break;
      case "services":
        setFormValid((prev) => ({ ...prev, services: value !== "" }));
        break;
      case "message":
        setFormValid((prev) => ({ ...prev, message: validateMessage(value) }));
        break;
      default:
        break;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    // Clear previous field errors
    const newFieldErrors = {
      name: "",
      email: "",
      phone: "",
      services: "",
      message: "",
    };

    const nameValid = validateName(formData.name);
    const emailValid = validateEmail(formData.email);
    // Use country code and phone number separately for validation
    const phoneResult = validatePhone(formData.phone, formData.countryCode);
    const phoneValid = phoneResult.isValid;
    const servicesValid = formData.services !== "";
    const messageValid = validateMessage(formData.message);

    // Set specific error messages for each field
    if (!nameValid) {
      if (formData.name.trim() === "") {
        newFieldErrors.name = "Name is required";
      } else {
        newFieldErrors.name =
          "Name should be 2-50 characters and can include letters, numbers, spaces, and .-'";
      }
    }

    if (!emailValid) {
      if (formData.email.trim() === "") {
        newFieldErrors.email = "Email is required";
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

    if (!servicesValid) {
      newFieldErrors.services = "Please select a service";
    }

    if (!messageValid) {
      if (formData.message.trim() === "") {
        newFieldErrors.message = "Message is required";
      } else {
        newFieldErrors.message = "Message should be at least 10 characters long";
      }
    }

    const isValid = {
      name: nameValid,
      email: emailValid,
      phone: phoneValid,
      services: servicesValid,
      message: messageValid,
    };

    setFieldErrors(newFieldErrors);
    setFormValid(isValid);

    const allValid = Object.values(isValid).every(Boolean);
    if (!allValid) {
      setFormError("Please fill all mandatory fields correctly before submitting.");
      return;
    }

    setFormError("");
    setFieldErrors({
      name: "",
      email: "",
      phone: "",
      services: "",
      message: "",
    });

    // Submit to backend
    try {
      const submissionData = {
        name: formData.name,
        email: formData.email,
        phone: `${formData.countryCode}${formData.phone}`,
        services: formData.services,
        message: formData.message
      };

      await contactService.submitContact(submissionData);
      setShowSuccess(true);
    } catch (error) {
      console.error("Contact submission failed:", error);
      setFormError(error.message || "Failed to submit contact form. Please try again.");
    }
  };

  const handleNewQuery = () => {
    // Reset form data to initial state
    setFormData({
      name: "",
      email: "",
      phone: "",
      countryCode: "+94", // Reset to default country code
      services: "",
      message: ""
    });
    // Reset form validity
    setFormValid({
      name: false,
      email: false,
      services: false,
      message: false,
      phone: false
    });
    // Reset field errors
    setFieldErrors({
      name: "",
      email: "",
      phone: "",
      services: "",
      message: ""
    });
    // Reset other states
    setSubmitted(false);
    setFormError("");
    setShowSuccess(false);
    // Reset phone touched state if it exists
    setPhoneTouched(false);
    
    // Optionally navigate to contact page (if needed)
    // navigate('/contact'); // Uncomment if redirect to route is required
  };

  return (
    <main className="contact-page">
      <div className="contact-headings">
        <h3 className="contact-subtitle">Get in Touch</h3>
        <h1
          className="contact-title"
          style={{
            fontSize: isMobile ? "28px" : isTablet ? "36px" : "48px",
            lineHeight: isMobile ? "36px" : isTablet ? "44px" : "56px",
          }}
        >
          Hey! Let’s Talk
        </h1>
      </div>

      <section className="contact-container" style={containerStyle}>
        <div className="contact-form-card" style={formCardStyle}>
          {showSuccess ? (
            <div className="success-message">
              <h3>Message Sent Successfully!</h3>
              <p>Thank you for reaching out! We'll get back to you soon.</p>
              <button onClick={handleNewQuery}>Submit Another Query</button>
            </div>
          ) : (
            <form className="contact-form-inner" onSubmit={handleSubmit} noValidate>
              <div className="form-fields">
                <div className="input-wrapper">
                  <input
                    type="text"
                    placeholder="Name *"
                    className={`contact-form-input ${getFieldClass("name")}`}
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                  />
                  {submitted && fieldErrors.name && (
                    <span className="field-error-message">{fieldErrors.name}</span>
                  )}
                </div>
                <div className="input-wrapper">
                  <input
                    type="email"
                    placeholder="Email *"
                    className={`contact-form-input ${getFieldClass("email")}`}
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    autoComplete="off"
                  />
                  {submitted && fieldErrors.email && (
                    <span className="field-error-message">{fieldErrors.email}</span>
                  )}
                </div>
                <div className="input-wrapper">
                  <PhoneInput
                    countryCode={formData.countryCode}
                    phone={formData.phone}
                    onCountryCodeChange={(code) => handleInputChange("countryCode", code)}
                    onPhoneChange={(phone) => {
                      setPhoneTouched(true);
                      handleInputChange("phone", phone);
                    }}
                    variant="contact"
                    isValid={phoneTouched ? formValid.phone : null}
                  />
                  {submitted && fieldErrors.phone && (
                    <span className="field-error-message">{fieldErrors.phone}</span>
                  )}
                </div>
                <div className="input-wrapper">
                  <select
                    className={`custom-select ${getFieldClass("services")}`}
                    value={formData.services}
                    onChange={(e) => handleInputChange("services", e.target.value)}
                    style={{
                      backgroundImage: `url(${dropdownArrow})`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 15px center",
                      backgroundSize: "16px",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                    }}
                  >
                    <option value="" disabled>
                      Choose your services *
                    </option>
                    <option value="web">Web Development</option>
                    <option value="app">App Development</option>
                    <option value="uiux">UI/UX Design</option>
                    <option value="ai">AI/ML Development</option>
                    <option value="qa">QA Testing</option>
                    <option value="hosting">Web & Mobile Hosting</option>
                    <option value="ecommerce">E-Commerce Solutions</option>
                    <option value="consulting">IT Consulting</option>
                  </select>
                  {submitted && fieldErrors.services && (
                    <span className="field-error-message">{fieldErrors.services}</span>
                  )}
                </div>
                <div className="input-wrapper">
                  <textarea
                    placeholder="Your Message *"
                    className={`contact-form-textarea ${getFieldClass("message")}`}
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                  />
                  {submitted && fieldErrors.message && (
                    <span className="field-error-message">{fieldErrors.message}</span>
                  )}
                </div>
              </div>
              <div className="form-actions">
                <div className="form-button">
                  <button type="submit">Send Now</button>
                </div>
                {formError && <div className="form-error-message">{formError}</div>}
              </div>
            </form>
          )}
        </div>

        <div className="contact-info-card" style={infoCardStyle}>
          <div className="info-block clickable phone-block" onClick={handlePhoneClick}>
            <div className="icon-box light">
              <img src={phoneIcon} alt="Phone" />
            </div>
            <div className="info-text-wrapper">
              <h3 className="info-heading">Call Anytime</h3>
              <div className="phone-number-container">
                <p className="info-text">{phoneNumber}</p>
              </div>
            </div>
            {!isMobile && (
              <div className="action-buttons-wrapper">
                <div className="action-buttons">
                  <button className="action-button" onClick={handleOpenDialer} title="Open Phone App">
                    <Phone size={16} />
                  </button>
                  <button className="action-button" onClick={handleCopyPhone} title="Copy Number">
                    <Copy size={16} />
                  </button>
                  <button className="action-button" onClick={handleWhatsApp} title="WhatsApp">
                    <MessageCircle size={16} />
                  </button>
                </div>
                {copiedPhone && <span className="copied-msg">(Copied!)</span>}
              </div>
            )}
          </div>

          <div className="info-block clickable email-block" onClick={handleEmailClick}>
            <div className="icon-box light">
              <img src={emailIcon} alt="Email" />
            </div>
            <div className="info-text-wrapper">
              <h3 className="info-heading">Send Email</h3>
              <div className="email-container">
                <p className="info-text">{emailAddress}</p>
              </div>
            </div>
            {!isMobile && (
              <div className="action-buttons-wrapper">
                <div className="action-buttons">
                  <button className="action-button" onClick={handleOpenEmail} title="Open Email App">
                    <Mail size={16} />
                  </button>
                  <button className="action-button" onClick={handleCopyEmail} title="Copy Email">
                    <Copy size={16} />
                  </button>
                </div>
                {copiedEmail && <span className="copied-msg">(Copied!)</span>}
              </div>
            )}
          </div>

          <div className="info-block clickable" onClick={handleLocationClick}>
            <div className="icon-box light">
              <img src={locationIcon} alt="Location" />
            </div>
            <div className="info-text-wrapper">
              <h3 className="info-heading">Visit Us</h3>
              <a
                href="https://maps.app.goo.gl/KJqLtnkrCuZ645du7"
                target="_blank"
                rel="noopener noreferrer"
                className="info-text"
                onClick={(e) => e.stopPropagation()}
              >
                No. 35, Kaladdy Amman Road, Jaffna-4000, Sri Lanka
              </a>
            </div>
          </div>

          <div className="follow-us">
            <h3>Follow Us</h3>
            <div className="social-buttons">
              <a
                href="https://www.linkedin.com/company/pineappleaicloud/posts/?feedView=all"
                target="_blank"
                rel="noopener noreferrer"
                className="icon-box green"
              >
                <img src={linkedinIcon} alt="LinkedIn" />
              </a>
              <a
                href="https://www.instagram.com/pineappleai_"
                target="_blank"
                rel="noopener noreferrer"
                className="icon-box green"
              >
                <img src={instagramIcon} alt="Instagram" />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61565056606415"
                target="_blank"
                rel="noopener noreferrer"
                className="icon-box green"
              >
                <img src={facebookIcon} alt="Facebook" />
              </a>
              <a
                href="https://youtube.com/@infra-y4g?si=4ILRidFJuBlS_Ezm"
                target="_blank"
                rel="noopener noreferrer"
                className="icon-box green"
              >
                <img src={youtubeIcon} alt="YouTube" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ContactPage;
