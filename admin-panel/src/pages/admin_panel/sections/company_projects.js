﻿import React, { useState, useEffect } from "react";
import uploadIcon from "../../../assets/icons/upload.png";
import editIconImg from "../../../assets/icons/Frame.png";
import deleteIcon from "../../../assets/icons/Vector.png";
import sortIcon from "../../../assets/icons/sort_arrows.png";
import SummitButton from "../../../components/admin_panel/buttons/summit_button";
import "../../../styles/admin_panel/company_projects.css";
import Popup from "../../../components/admin_panel/popups/success";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import { API_BASE_URL } from "../../../config/api";
import { resolveApiImageUrl } from "../../../utils/imageUtils";

export default function CompanyProjects() {
  const [projectName, setProjectName] = useState("");
  const [caption, setCaption] = useState("");
  const [googleLink, setGoogleLink] = useState("");
  const [appLink, setAppLink] = useState("");
  const [description, setDescription] = useState("");
  const [projectPhoto, setProjectPhoto] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [activeBox, setActiveBox] = useState("");
  const [projects, setProjects] = useState([]);
  const [errors, setErrors] = useState({});

  // Popups
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [popupMessage, setPopupMessage] = useState("");
  const [showUpdateSuccessPopup, setShowUpdateSuccessPopup] = useState(false);
  const [popupVisible, setPopupVisible] = useState(false);

  // Edit Modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
      if (!popupVisible) return undefined;
      const t = setTimeout(() => setPopupVisible(false), 3000);
      return () => clearTimeout(t);
    }, [popupVisible]);
  

   useEffect(() => {
      if (!showDeleteSuccess) return undefined;
      const t = setTimeout(() => setShowDeleteSuccess(false), 3000);
      return () => clearTimeout(t);
    }, [showDeleteSuccess]);

  const getFileName = (filePath) => {
    if (!filePath || typeof filePath !== "string") return "-";
    const normalized = filePath.split("?")[0];
    return normalized.split("/").pop() || "-";
  };

  const fetchProjects = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/company-projects`
    );
    const data = await response.json();
    setProjects(data);
  } catch (error) {
    console.error("Error fetching projects:", error);
  }
};

useEffect(() => {
  fetchProjects();
}, []);



  /* File Handling */
  const handleFileChange = (e, setter, fieldName) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/png"];
      if (!validTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          [fieldName]: "Only JPG or PNG files are allowed.",
        }));
        return;
      }
      setter(file);
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
    setActiveBox("");
  };

  const handleBoxClick = (id) => {
    setActiveBox(id);
    document.getElementById(id).click();
    setTimeout(() => setActiveBox(""), 800);
  };

  /* Validation */
  const validateForm = () => {
  let newErrors = {};

  // Project Name validation
  if (!editData.projectName || editData.projectName.trim() === "") {
    newErrors.projectName = "Project name is required";
  } else if (!/^[A-Za-z\s]+$/.test(editData.projectName)) {
    newErrors.projectName = "Project name must contain only letters";
  }

  // Caption validation
  if (!editData.caption || editData.caption.trim() === "") {
    newErrors.caption = "Caption is required";
  }

  // URL validation
  const urlPattern = /^(https?:\/\/)/;

  if (editData.googlePlayLink && !urlPattern.test(editData.googlePlayLink)) {
    newErrors.googlePlayLink = "Enter valid URL (must start with http/https)";
  }

  if (editData.appStoreLink && !urlPattern.test(editData.appStoreLink)) {
    newErrors.appStoreLink = "Enter valid URL (must start with http/https)";
  }

  if (editData.gitLink && !urlPattern.test(editData.gitLink)) {
    newErrors.gitLink = "Enter valid URL (must start with http/https)";
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;
};

const validateEditForm = () => {
  let newErrors = {};

  if (!editData?.projectName || editData.projectName.trim() === "") {
    newErrors.projectName = "Project name is required";
  } else if (!/^[A-Za-z\s]+$/.test(editData.projectName)) {
    newErrors.projectName = "Project name must contain only letters";
  }

  if (!editData?.caption || editData.caption.trim() === "") {
    newErrors.caption = "Caption is required";
  }else if (!/^[A-Za-z\s]+$/.test(editData.caption)) {
    newErrors.caption = "Caption must contain only letters";
  }

  const urlPattern = /^(https?:\/\/)/;

  if (editData?.googlePlayLink && !urlPattern.test(editData.googlePlayLink)) {
    newErrors.googlePlayLink = "Enter valid URL";
  }

  if (editData?.appStoreLink && !urlPattern.test(editData.appStoreLink)) {
    newErrors.appStoreLink = "Enter valid URL";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const validateAddForm = () => {
  let newErrors = {};

  if (!projectName || projectName.trim() === "") {
    newErrors.projectName = "Project name is required";
  } else if (!/^[A-Za-z\s]+$/.test(projectName)) {
    newErrors.projectName = "Project name must contain only letters";
  }

  if (!caption || caption.trim() === "") {
    newErrors.caption = "Caption is required";
  } else if (!/^[A-Za-z\s]+$/.test(caption)) {
    newErrors.caption = "Caption must contain only letters";
  }

  const urlPattern = /^(https?:\/\/)/;

  if (googleLink && !urlPattern.test(googleLink)) {
    newErrors.googlePlayLink = "Enter valid URL (must start with http/https)";
  }

  if (appLink && !urlPattern.test(appLink)) {
    newErrors.appStoreLink = "Enter valid URL (must start with http/https)";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};




  /* Add Project */
 const handleSubmit = async () => {
  if (!validateAddForm()) return;

  const formData = new FormData();

  formData.append("projectName", projectName);
  formData.append("caption", caption);
  formData.append("googlePlayLink", googleLink);
  formData.append("appStoreLink", appLink);
  formData.append("description", description);

  if (projectPhoto) {
    formData.append("projectPhoto", projectPhoto);
  }

  if (qrCode) {
    formData.append("qrCode", qrCode);
  }

  try {
    const token = localStorage.getItem("adminToken");
    if (!token) throw new Error("No admin token found");

    const response = await fetch(
      `${API_BASE_URL}/company-projects`, // ✅ FIXED URL
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    await fetchProjects();

    setProjectName("");
    setCaption("");
    setGoogleLink("");
    setAppLink("");
    setDescription("");
    setProjectPhoto(null);
    setQrCode(null);

    setShowSuccessPopup(true);
    setTimeout(() => setShowSuccessPopup(false), 2500);
  } catch (err) {
    console.error("Add project failed:", err.message);
  }
};


  /* Delete */
  const handleDeleteClick =async (id) => {

  try {
    const token = localStorage.getItem("adminToken");

    const response = await fetch(
      `${API_BASE_URL}/company-projects/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    await fetchProjects();
    setShowDeleteSuccess(true);

  } catch (error) {
    console.error("Delete failed:", error.message);
  }
};

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget));
      setShowDeletePopup(false);
      setDeleteTarget(null);
      setShowDeleteSuccess(true);
      setTimeout(() => setShowDeleteSuccess(false), 2500);
    }
  };

  /* Edit */
  const handleEditClick = (proj) => {
    setEditData(proj);
    setEditData(prev => ({
      ...prev,
      oldProjectPhoto: proj.projectPhoto,
      oldQrCode: proj.qrCode
    }));
    setEditModalVisible(true);
  };

//   const handleUpdateProject = async () => {
//     try {
//     const token = localStorage.getItem("adminToken");

//     const response = await fetch(
//       `${API_BASE_URL}/company-projects/${editData._id}`,
//       {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           projectName: editData.projectName,
//           caption: editData.caption,
//           googlePlayLink: editData.googlePlayLink,
//           appStoreLink: editData.appStoreLink,
//           projectPhoto: editData.projectPhoto,
//           qrCode: editData.qrCode,
//           description: editData.description,
//         }),
//       }
//     );

//     const data = await response.json();
//     console.log("Update response:", data); // 👈 ADD THIS

//     if (!response.ok) throw new Error(data.message);

//     await fetchProjects();
//     setEditModalVisible(false);
//     setShowUpdateSuccessPopup(true);
//     setPopupMessage("Project updated successfully.");

//   } catch (error) {
//     console.error("Update failed:", error.message);
//   }
// };

const handleUpdateProject = async () => {
  if (!validateEditForm()) {
    return; 
  }


  try {
    const token = localStorage.getItem("adminToken");

    const formData = new FormData();

    formData.append("projectName", editData.projectName || "");
    formData.append("caption", editData.caption || "");
    formData.append("googlePlayLink", editData.googlePlayLink || "");
    formData.append("appStoreLink", editData.appStoreLink || "");
    formData.append("description", editData.description || "");

    // Only append if NEW file selected
    if (editData.projectPhoto instanceof File) {
      formData.append("projectPhoto", editData.projectPhoto);
    }

    if (editData.qrCode instanceof File) {
      formData.append("qrCode", editData.qrCode);
    }

    // 🔍 Debug check
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    const response = await fetch(
      `${API_BASE_URL}/company-projects/${editData._id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          
        },
        body: formData,
      }
    );

    const data = await response.json();
    console.log("Update response:", data);

    if (!response.ok) throw new Error(data.message);

    await fetchProjects();

    setEditModalVisible(false);

    setPopupMessage("Project updated successfully.");
    setShowUpdateSuccessPopup(true);

    setTimeout(() => {
      setShowUpdateSuccessPopup(false);
    }, 2500);

  } catch (error) {
    console.error("Update failed:", error.message);
  }
};

  return (
    <div className="cp-content">
      <h2 className="cp-heading">Company Projects</h2>

      {/* Form Section */}
      <div className="cp-container">
        <div className="cp-form-grid">
          {/* Project Name */}
          <div className="cp-form-group">
            <label className="cp-label">Project Name</label>
            <input
              type="text"
              placeholder="Add project name"
              className={`cp-input ${errors.projectName ? "input-error" : ""}`}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
            {errors.projectName && (
              <small className="error-text">{errors.projectName}</small>
            )}
          </div>

          {/* Caption */}
          <div className="cp-form-group">
            <label className="cp-label">Caption</label>
            <input
              type="text"
              placeholder="Write a short caption"
              className={`cp-input ${errors.caption ? "input-error" : ""}`}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
            {errors.caption && (
              <small className="error-text">{errors.caption}</small>
            )}
          </div>

          {/* Project Photo */}
          <div className="cp-form-group">
            <label className="cp-label">Project Photo (JPG/PNG)</label>
            <input
              type="file"
              id="project-photo"
              style={{ display: "none" }}
              accept=".jpg,.jpeg,.png"
              onChange={(e) => handleFileChange(e, setProjectPhoto, "projectPhoto")}
            />
            <div
              className={`cp-upload-box ${activeBox === "project-photo" ? "active" : ""}`}
              onClick={() => handleBoxClick("project-photo")}
            >
              <span className="cp-upload-placeholder">
                {projectPhoto ? projectPhoto.name : "Upload project photo"}
              </span>
              <img src={uploadIcon} alt="Upload" className="cp-upload-icon" />
            </div>
            {errors.projectPhoto && (
              <small className="error-text">{errors.projectPhoto}</small>
            )}
          </div>

          {/* Google Link */}
          <div className="cp-form-group">
            <label className="cp-label">Google Play Link</label>
            <input
              type="text"
              placeholder="Add Google Play Store URL"
              className="cp-input"
              value={googleLink}
              onChange={(e) => setGoogleLink(e.target.value)}
            />
            {errors.googlePlayLink && (
              <small className="error-text">{errors.googlePlayLink}</small>
            )}
          </div>

          {/* App Store Link */}
          <div className="cp-form-group">
            <label className="cp-label">App Store Link</label>
            <input
              type="text"
              placeholder="Add App Store URL"
              className="cp-input"
              value={appLink}
              onChange={(e) => setAppLink(e.target.value)}
            />
            {errors.appStoreLink && (
              <small className="error-text">{errors.appStoreLink}</small>
            )}
          </div>

          {/* QR Code */}
          <div className="cp-form-group">
            <label className="cp-label">QR Code</label>
            <input
              type="file"
              id="qr-code"
              style={{ display: "none" }}
              accept=".jpg,.jpeg,.png"
              onChange={(e) => handleFileChange(e, setQrCode, "qrCode")}
            />

            <div
              className={`cp-upload-box ${activeBox === "qr-code" ? "active" : ""}`}
              onClick={() => handleBoxClick("qr-code")}
            >
              <span className="cp-upload-placeholder">
                {qrCode ? qrCode.name : "Upload QR Code"}
              </span>
              <img src={uploadIcon} alt="Upload" className="cp-upload-icon" />
            </div>
          </div>
        </div>

        <div className="cp-form-group cp-description-group">
          <label className="cp-label">Description</label>
          <textarea
            className="cp-textarea"
            placeholder="Write a description about the company project"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
          {errors.caption && (
              <small className="error-text">{errors.caption}</small>
            )}
        </div>

        <hr className="cp-divider" />
        <div className="cp-actions">
          <SummitButton label="Submit" onClick={handleSubmit} />
        </div>
      </div>

      {/* Table Section */}
      <div className="cp-list-box">
        <div className="cp-list-header">
          <div className="cp-list-title">All Company Projects</div>
        </div>
        <div className="cp-table-wrapper">
          <div className="cp-table-head">
            <div>Project Name <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>Caption <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>Google Play Link <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>App Store Link <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>QR Code <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>Description <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div style={{ textAlign: "right", paddingRight: "20px" }}>Action</div>
          </div>
          <div className="cp-table">
            {projects.length === 0 ? (
              <div className="cp-table-empty">No company projects added yet.</div>
            ) : (
              projects.map((proj, index) => (
                <div className={`cp-table-row ${index % 2 === 0 ? 'alt-row' : ''}`} key={proj._id}>
                  <div className="cp-cell-name">
                    {proj.projectPhoto && (
                      <img
                        src={resolveApiImageUrl(proj.projectPhoto)}
                        alt={`${proj.projectName} logo`}
                        className="cp-project-thumb"
                      />
                    )}
                    {proj.projectName}
                  </div>
                  <div className="cp-cell-caption">{proj.caption}</div>
                  <div className="cp-cell-google">
                    {proj.googlePlayLink ? (
                      <a href={proj.googlePlayLink} target="_blank" rel="noreferrer" className="cp-link">
                        {proj.googlePlayLink}
                      </a>
                    ) : (
                      "-"
                    )}
                  </div>
                  <div className="cp-cell-app">
                    {proj.appStoreLink ? (
                      <a href={proj.appStoreLink} target="_blank" rel="noreferrer" className="cp-link">
                        {proj.appStoreLink}
                      </a>
                    ) : (
                      "-"
                    )}
                  </div>
                  <div className="cp-cell-qr">{getFileName(proj.qrCode)}</div>
                  <div className="cp-cell-description">{proj.description}</div>
                  <div className="cp-cell-action cp-action-buttons">
                    <button
                      className="cp-icon-btn"
                      title="Edit"
                      onClick={() => handleEditClick(proj)}
                    >
                      <img src={editIconImg} alt="Edit" className="cp-action-icon" />
                    </button>
                    <button
                      className="cp-icon-btn"
                      title="Delete"
                      onClick={() => handleDeleteClick(proj._id)}
                    >
                      <img src={deleteIcon} alt="Delete" className="cp-action-icon" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ===== EDIT MODAL ===== */}
      {editModalVisible && editData && (
        <div className="cp-modal-overlay" onClick={() => setEditModalVisible(false)}>
          <div className="cp-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="cp-modal-heading">Edit Company Project</h3>

            <div className="cp-modal-field">
              <label>Project Name</label>
              <input
                type="text"
                value={editData.projectName || ""}
                onChange={(e) => setEditData({ ...editData, projectName: e.target.value })}
              />
            </div>

             
            <div className="cp-modal-field">
              <label>Caption</label>
              <input
                type="text"
                value={editData.caption || ""}
                onChange={(e) => setEditData({ ...editData, caption: e.target.value })}
              />
            </div>

            <div className="cp-modal-field">
              <label>Google Play Link</label>
              <input
                type="text"
                value={editData.googlePlayLink || ""}
                onChange={(e) => setEditData({ ...editData, googlePlayLink: e.target.value })}
              />
            </div>
            <div className="cp-modal-field">
              <label>App link</label>
              <input
                type="text"
                value={editData.appStoreLink || ""}
                onChange={(e) => setEditData({ ...editData, appStoreLink: e.target.value })}
              />

            <div className="cp-modal-field">
              <label>Project Photo</label>
              {/* Hidden File Input */}
              <input
               type="file"
               id="edit-project-photo"
               accept=".jpg,.jpeg,.png"
               style={{ display: "none" }}
               onChange={(e) => setEditData({ ...editData, projectPhoto: e.target.files[0] })}
              />

             {/* Upload Box */}
          <div
          className="cp-upload-box"
          onClick={() =>
          document.getElementById("edit-project-photo").click()
          }
          >
         {/* Placeholder / File Name */}
          <span className="cp-upload-placeholder">
          {editData.projectPhoto
           ? editData.projectPhoto.name // new file selected
           : editData.oldProjectPhoto // existing saved photo name/url
           ? "Current Photo Selected"
           : "Upload new project photo"}
       </span>

       {/* Upload Icon */}
      <img
      src={uploadIcon}
      alt="Upload"
      className="cp-upload-icon"
     />
   </div>
    {/* Error Message */}
     {errors.projectPhoto && (
    <small className="error-text">{errors.projectPhoto}</small>
    )}

            </div>
           
            <div className="cp-modal-field">
              <label>Qr Code</label>
              <input
               type="file"
               id="edit-qr-code"
               accept=".jpg,.jpeg,.png"
               style={{ display: "none" }}
               onChange={(e) => setEditData({ ...editData, qrCode: e.target.files[0] })}
              />

             {/* Upload Box */}
             <div
              className="cp-upload-box"
              onClick={() =>
              document.getElementById("edit-qr-code").click()
             }
            >
             {/* Placeholder / File Name */}
              <span className="cp-upload-placeholder">
               {editData.qrCode
                ? editData.qrCode.name // new file selected
                : editData.oldQrCode // existing saved photo name/url
                ? "Current QR Code Selected"
                : "Upload new QR code"}
               </span>

             {/* Upload Icon */}
              <img
               src={uploadIcon}
                alt="Upload"
               className="cp-upload-icon"
               />
          </div>
          {/* Error Message */}
           {errors.qrCode && (
           <small className="error-text">{errors.qrCode}</small>
           )}

        
            </div>

            <div className="cp-modal-field">
              <label>Description</label>
              <textarea
                value={editData.description || ""}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              />
            </div>
            </div>

            <hr className="cp-modal-divider" />

            <div className="cp-modal-actions">
              <button type="button" onClick={handleUpdateProject}>
                Update
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Popups */}
      {showSuccessPopup && (
        <Popup title="Company Project Added!" message="Record Add successfully" />
      )}
      
      
      {/* Popups */}
      {showUpdateSuccessPopup && (
        <Popup title="Company Project Updated!" message={popupMessage} />
      )}

      {showDeleteSuccess && (
        <DeletePopup title="Deleted!" message="Company project deleted successfully." />
      )}
      {showDeletePopup && (
        <DeleteConfirmPopup
          onClose={() => setShowDeletePopup(false)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}