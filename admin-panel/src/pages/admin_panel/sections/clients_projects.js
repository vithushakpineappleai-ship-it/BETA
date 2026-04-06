import React, { useState } from "react";
import uploadIcon from "../../../assets/icons/upload.png";
import editIcon from "../../../assets/icons/Frame.png";
import deleteIcon from "../../../assets/icons/Vector.png";
import sortIcon from "../../../assets/icons/sort_arrows.png";
import SummitButton from "../../../components/admin_panel/buttons/summit_button";
import "../../../styles/admin_panel/clients_projects.css";
import { useEffect } from "react";

// ✅ Reusable Popups
import Popup from "../../../components/admin_panel/popups/success";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import { API_BASE_URL } from "../../../config/api";
import { resolveApiImageUrl } from "../../../utils/imageUtils";

export default function ClientProjects() {
  const [projectName, setProjectName] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [projectWebsite, setProjectWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [projectLogo, setProjectLogo] = useState(null);
  const [activeBox, setActiveBox] = useState("");
  const [projects, setProjects] = useState([]);
  const [errors, setErrors] = useState({}); // <-- added for validation

  // Popups
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  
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


  useEffect(() => {
  fetchProjects();
}, []);

const fetchProjects = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/client-projects`);
    const data = await res.json();
    setProjects(data);
  } catch (err) {
    console.error("Failed to fetch projects", err);
  }
};


  /* ------------------------ File Upload (Validation Added) ------------------------ */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/png"];
      if (!validTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          projectLogo: "Only JPG or PNG files are allowed.",
        }));
        return;
      }
      setProjectLogo(file);
      setErrors((prev) => ({ ...prev, projectLogo: "" }));
    }
    setActiveBox("");
  };

  const handleBoxClick = () => {
    setActiveBox("logo");
    document.getElementById("project-logo").click();
    setTimeout(() => setActiveBox(""), 800);
  };

  /* ------------------------ Validation Before Submit ------------------------ */
  const validateForm = () => {
  const newErrors = {};

  // Project Name
//   if (!projectName || projectName.trim() === "") {
//   newErrors.projectName = "Project name is required.";
// } else if (!/^[A-Za-z0-9\s._-]+$/.test(projectName)) {
//   newErrors.projectName =
//     "Project name can contain letters, numbers, spaces, -, _, .";
// } else if (projectName.length < 3) {
//   newErrors.projectName = "Project name must be at least 3 characters.";
// }
const nameValue = projectName.trim();

if (!nameValue) {
  newErrors.projectName = "Project name is required.";
} 
else if (!/^[A-Za-z\s]+$/.test(nameValue)) {
  newErrors.projectName = "Project name can only contain letters.";
}
else if (nameValue.length < 3) {
  newErrors.projectName = "Project name must be at least 3 characters.";
}

  // Category
  if (!projectCategory) {
    newErrors.projectCategory = "Please select a category.";
  }

  // Website
  if (!projectWebsite || projectWebsite.trim() === "") {
    newErrors.projectWebsite = "Project website is required.";
  } else {
    try {
      new URL(projectWebsite);
    } catch {
      newErrors.projectWebsite = "Please enter a valid website URL.";
    }
  }

  // Description
  // if (!description || description.trim() === "") {
  //   newErrors.description = "Description is required.";
  // } else if (description.length < 10) {
  //   newErrors.description = "Description must be at least 10 characters.";
  // }
  const descValue = description.trim();

if (!descValue) {
  newErrors.description = "Description is required.";
}
else if (!/^[A-Za-z\s]+$/.test(descValue)) {
  newErrors.description = "Description can only contain letters.";
}
else if (descValue.length < 10) {
  newErrors.description = "Description must be at least 10 characters.";
}

  // Logo
  if (!projectLogo) {
    newErrors.projectLogo = "Please upload a project logo.";
  } else {
    const allowedTypes = ["image/jpeg", "image/png"];
    if (!allowedTypes.includes(projectLogo.type)) {
      newErrors.projectLogo = "Logo must be JPG or PNG.";
    }
    const maxSize = 2 * 1024 * 1024;
    if (projectLogo.size > maxSize) {
      newErrors.projectLogo = "Logo must be smaller than 2MB.";
    }
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};
  

  /* ------------------------ Add Project ------------------------ */
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  const formData = new FormData();
  formData.append("name", projectName);
  formData.append("category", projectCategory);
  formData.append("website", projectWebsite);
  formData.append("description", description);

  if (projectLogo) {
    formData.append("projectLogo", projectLogo); // MUST match backend
  }

  try {
    const token = localStorage.getItem("adminToken");
    if (!token) throw new Error("No admin token found");

    const response = await fetch(
      `${API_BASE_URL}/client-projects`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`, // ✅ only auth header
        },
        body: formData,
      }
    );

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    setProjects((prev) => [data.savedProject, ...prev]);
    setErrors({});
    setShowSuccessPopup(true);
    setTimeout(() => setShowSuccessPopup(false), 2500);
  } catch (err) {
    console.error("Add project failed:", err.message);
  }
};

  /* ------------------------ Delete ------------------------ */
  const handleDeleteClick = (id) => {
    setDeleteTarget(id);
    setShowDeletePopup(true);
  };

  const handleConfirmDelete = async () => {
    try {
    const token = localStorage.getItem("adminToken");

    await fetch(
      `${API_BASE_URL}/client-projects/${deleteTarget}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setProjects((prev) =>
      prev.filter((p) => p._id !== deleteTarget)
    );

    setShowDeletePopup(false);
    setShowDeleteSuccess(true);
    setTimeout(() => setShowDeleteSuccess(false), 2500);
  } catch (err) {
    console.error("Delete failed:", err.message);
  }
};
  const handleCancelDelete = () => setShowDeletePopup(false);

  /* ------------------------ Edit ------------------------ */
  const handleEditClick = (proj) => {
    setEditData({
    _id: proj._id,
    projectName: proj.projectName || proj.name,
    projectCategory: proj.projectCategory || proj.category,
    projectWebsite: proj.projectWebsite || proj.website,
    description: proj.description,
    projectLogo: proj.projectLogo,
    newLogo: null, // for possible upload
  });
    setEditModalVisible(true);
  };

  const handleUpdateProject = async () => {
  try {
    const token = localStorage.getItem("adminToken");

    const formData = new FormData();
    formData.append("name", editData.projectName);
    formData.append("category", editData.projectCategory);
    formData.append("website", editData.projectWebsite);
    formData.append("description", editData.description);

    if (editData.newLogo) {
      formData.append("projectLogo", editData.newLogo);
    }

    const response = await fetch(
      `${API_BASE_URL}/client-projects/${editData._id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    setProjects((prev) =>
      prev.map((p) =>
        p._id === editData._id ? data.updatedProject : p
      )
    );

    setEditModalVisible(false);
    setShowSuccessPopup(true);
    setTimeout(() => setShowSuccessPopup(false), 2500);
  } catch (err) {
    console.error("Update failed:", err.message);
  }
};


  /* ------------------------ Render ------------------------ */
  return (
    <div className="cp-client-content">
      <h2 className="cp-client-heading">Client Projects</h2>

      {/* ================= FORM ================= */}
      <div className="cp-client-container">
        <div className="cp-client-grid">
          <div className="cp-client-group">
            <label className="cp-client-label">Project Name</label>
            <input
              type="text"
              placeholder="Enter project name"
              className={`cp-client-input ${
              errors.projectName ? "input-error" : ""
             }`}
              value={projectName}
              onChange={(e) => {
              const value = e.target.value;

             if (/^[A-Za-z\s]*$/.test(value)) {
             setProjectName(value);
              }
              }}
             />
            {errors.projectName && (
              <small className="error-text">{errors.projectName}</small>
            )}
          </div>

          <div className="cp-client-group">
            <label className="cp-client-label">Project Category</label>
            <select
              className={`cp-client-input ${
                errors.projectCategory ? "input-error" : ""
              }`}
              value={projectCategory}
              onChange={(e) => setProjectCategory(e.target.value)}
            >
              <option value="">Choose a category</option>
              <option value="Web Solution">Web Solution</option>
              <option value="Mobile Solution">Mobile Solution</option>
              <option value="UI/UX Design">UI/UX Design</option>
            </select>
            {errors.projectCategory && (
              <small className="error-text">{errors.projectCategory}</small>
            )}
          </div>

          <div className="cp-client-group">
            <label className="cp-client-label">Project Logo (JPG/PNG)</label>
            <input
              type="file"
              id="project-logo"
              accept=".jpg,.jpeg,.png"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <div
              className={`cp-client-upload-box ${
                activeBox === "logo" ? "active" : ""
              } ${errors.projectLogo ? "upload-error" : ""}`}
              onClick={handleBoxClick}
            >
              <span className="cp-client-upload-placeholder">
                {projectLogo ? projectLogo.name : "Upload project logo"}
              </span>
              <img
                src={uploadIcon}
                alt="Upload"
                className="cp-client-upload-icon"
              />
            </div>
            {errors.projectLogo && (
              <small className="error-text">{errors.projectLogo}</small>
            )}
          </div>

          <div className="cp-client-group website-field">
            <label className="cp-client-label">Project Website</label>
            <input
              type="text"
              placeholder="Add project website link"
              className={`cp-client-input ${
                errors.projectWebsite ? "input-error" : ""
              }`}
              value={projectWebsite}
              onChange={(e) => setProjectWebsite(e.target.value)}
            />
            {errors.projectWebsite && (
              <small className="error-text">{errors.projectWebsite}</small>
            )}
          </div>

          <div className="cp-client-group description-field">
            <label className="cp-client-label">Description</label>
            <textarea
             className={`cp-client-textarea ${
             errors.description ? "input-error" : ""
             }`}
             placeholder="Write a description about the project"
             value={description}
             onChange={(e) => setDescription(e.target.value)}
            >
              
            </textarea>
           
          </div>
        </div>

        <hr className="cp-client-divider" />
        <div className="cp-client-actions">
          <SummitButton label="Submit" onClick={handleSubmit} />
        </div>
      </div>

        {/* ==========Edti Modal========= */}

      {editModalVisible && editData && (
  <div
    className="cp-modal-overlay"
    onClick={() => setEditModalVisible(false)}
  >
    <div className="cp-modal" onClick={(e) => e.stopPropagation()}>
      <h3 className="cp-modal-heading">Edit Client Project</h3>

      {/* Project Name */}
      <div className="cp-modal-field">
        <label>Project Name</label>
        <input
          type="text"
          value={editData.projectName || ""}
          onChange={(e) =>
            setEditData({ ...editData, projectName: e.target.value })
          }
        />
      </div>

      {/* Project Category */}
      <div className="cp-modal-field">
        <label>Category</label>
        <select
          value={editData.projectCategory || ""}
          onChange={(e) =>
            setEditData({ ...editData, projectCategory: e.target.value })
          }
        >
          <option value="">Choose category</option>
          <option value="Web Solution">Web Solution</option>
          <option value="Mobile Solution">Mobile Solution</option>
          <option value="UI/UX Design">UI/UX Design</option>
        </select>
      </div>

      {/* Project Website */}
      <div className="cp-modal-field">
        <label>Project Website</label>
        <input
          type="text"
          value={editData.projectWebsite || ""}
          onChange={(e) =>
            setEditData({ ...editData, projectWebsite: e.target.value })
          }
        />
      </div>

      {/* Description */}
      <div className="cp-modal-field">
        <label>Description</label>
        <textarea
          value={editData.description || ""}
          onChange={(e) =>
            setEditData({ ...editData, description: e.target.value })
          }
        />
      </div>

      {/* Project Logo */}
      <div className="cp-modal-field">
        <label>Project Logo (JPG/PNG)</label>
        <input
          type="file"
          accept=".jpg,.jpeg,.png"
          onChange={(e) =>
            setEditData({ ...editData, newLogo: e.target.files[0] })
          }
        />
        {editData.projectLogo && !editData.newLogo && (
          <img
            src={resolveApiImageUrl(editData.projectLogo)}
            alt="Current Logo"
            className="cp-logo-preview"
          />
        )}
        {editData.newLogo && (
          <span className="cp-new-logo-name">{editData.newLogo.name}</span>
        )}
      </div>

      <hr className="cp-modal-divider" />

      {/* Actions */}
      <div className="cp-modal-actions">
        <button type="button" onClick={handleUpdateProject}>
          Update
        </button>

      </div>
    </div>
  </div>
)}


      {/* ================= TABLE ================= */}
      <div className="cp-client-list-box">
        <div className="cp-list-header">
          <div className="cp-list-title">All Client Projects</div>
        </div>
        <div className="cp-table-wrapper">
          <div className="cp-client-table-head">
            <div>Project Name <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>Category <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>Website <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div>Description <img src={sortIcon} alt="sort" className="cp-sort-icon" /></div>
            <div style={{ textAlign: "right", paddingRight: "20px" }}>Action</div>
          </div>
          <div className="cp-client-table">
            {projects.length === 0 ? (
              <div className="cp-client-table-empty">No client projects added yet.</div>
            ) : (
              projects.map((p, index) => {
                if (!p || !p._id) return null; // Skip invalid entries
                return (
                <div className={`cp-client-table-row ${index % 2 === 0 ? 'alt-row' : ''}`} key={p._id}>
                  <div className="cp-client-cell-name">
                    {p.projectLogo && (
                      <img src={resolveApiImageUrl(p.projectLogo)} alt="Logo" className="cp-logo" />
                    )}
                    {p.name || p.projectName}
                  </div>
                  <div className="cp-client-cell-category">{p.category || p.projectCategory}</div>
                  <div className="cp-client-cell-website">{p.website || p.projectWebsite}</div>
                  <div className="cp-client-cell-description">{p.description}</div>
                  <div className="cp-client-cell-action cp-action-buttons">
                    <button
                      className="cp-icon-btn"
                      title="Edit"
                      onClick={() => handleEditClick(p)}
                    >
                      <img
                        src={editIcon}
                        alt="Edit"
                        className="cp-action-icon"
                      />
                    </button>
                    <button
                      className="cp-icon-btn"
                      title="Delete"
                      onClick={() => handleDeleteClick(p._id)}
                    >
                      <img
                        src={deleteIcon}
                        alt="Delete"
                        className="cp-action-icon"
                      />
                    </button>
                  </div>
                </div>
              ); })
            )}
          </div>
        </div>
      </div>

      {/* ================= POPUPS ================= */}
      {showSuccessPopup && (
        <Popup
          title="Client Project Added!"
          message="Project added successfully."
        />
      )}

      {/* Popups */}
            {showSuccessPopup && (
              <Popup title="client Project Updated!" message= "Project updated successfully." />
            )}

      {showDeleteSuccess && (
        <DeletePopup
          title="Deleted!"
          message="Client project deleted successfully."
        />
      )}

      {showDeletePopup && (
        <DeleteConfirmPopup
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}