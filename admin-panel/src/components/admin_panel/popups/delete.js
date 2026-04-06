import React, { useEffect } from "react";
import "../../../styles/admin_panel/delete.css";
import cancelIcon from "../../../assets/icons/cancel.png"; 

export default function DeletePopup({
  title = "Deleted!",
  message = "Industry deleted successfully.",
  onClose = () => {},
}) {
  // Auto-dismiss after 2.5 seconds 
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="popup-overlay">
      <div className="popup delete">
        <div className="popup-icon">
          <img
            src={cancelIcon}
            alt="Deleted"
            className="delete-icon"
          />
        </div>

        <div className="popup-text">
          <div className="title">{title}</div>
          <div className="message">{message}</div>
        </div>
      </div>
    </div>
  );
}