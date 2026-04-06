import React, { useEffect } from "react";
import "../../../styles/admin_panel/success.css";  // or popups.css – whichever you use
import checkIcon from "../../../assets/icons/check_circle.png";

export default function Popup({
  title = "Success!",
  message = "Your action was successful.",
  onClose = () => {},
}) {
  // Auto-dismiss after 2.5 seconds – same as delete
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="popup-overlay">
      <div className="popup success">
        <div className="popup-icon">
          <img src={checkIcon} alt="Success" className="check-circle-icon" />
        </div>

        <div className="popup-text">
          <div className="title">{title}</div>
          <div className="message">{message}</div>
        </div>

        <div className="popup-controls" />
      </div>
    </div>
  );
}