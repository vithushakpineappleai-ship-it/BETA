import React, { useState, useRef, useEffect } from "react";
import uploadIcon from "../../../assets/icons/upload.png";
import editIcon from "../../../assets/icons/Frame.png";
import deleteIcon from "../../../assets/icons/Vector.png";
import sortIcon from "../../../assets/icons/sort_arrows.png";
import SummitButton from "../../../components/admin_panel/buttons/summit_button";
import UpdateButton from "../../../components/admin_panel/buttons/update_button";
import PaginationBar from "../../../components/admin_panel/pagination";
import "../../../styles/admin_panel/industry.css";

import Popup from "../../../components/admin_panel/popups/success";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import { API_BASE_URL } from "../../../config/api";
import { resolveApiImageUrl } from "../../../utils/imageUtils";

export default function Industry() {
  const [industryName, setIndustryName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [industries, setIndustries] = useState([]);
  const [errors, setErrors] = useState({});

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showUpdateSuccess, setShowUpdateSuccess] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editIndustry, setEditIndustry] = useState(null);
  const [editName, setEditName] = useState("");
  const [editFile, setEditFile] = useState(null);
  const [editErrors, setEditErrors] = useState({});

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const mainFileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  const getToken = () =>
    localStorage.getItem("adminToken") || localStorage.getItem("token");

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/industries`);
        if (!res.ok) throw new Error("Failed to fetch industries");
        const data = await res.json();
        setIndustries(data);
      } catch (err) {
        console.error("Fetch industries error:", err);
      }
    };

    fetchIndustries();
  }, []);

  const paginatedIndustries = industries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleIndustryNameChange = (e, isEdit = false) => {
    const value = e.target.value;
    const sanitized = value.replace(/[^a-zA-Z\s]/g, "");

    if (isEdit) {
      setEditName(sanitized);
      if (value !== sanitized) {
        setEditErrors((prev) => ({
          ...prev,
          name: "Only letters and spaces are allowed",
        }));
      } else {
        setEditErrors((prev) => {
          const { name, ...rest } = prev;
          return rest;
        });
      }
      return;
    }

    setIndustryName(sanitized);
    if (value !== sanitized) {
      setErrors((prev) => ({
        ...prev,
        industryName: "Only letters and spaces are allowed",
      }));
    } else {
      setErrors((prev) => {
        const { industryName: _industryName, ...rest } = prev;
        return rest;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!industryName.trim()) {
      newErrors.industryName = "Industry name is required.";
    } else if (!/^[a-zA-Z\s]+$/.test(industryName.trim())) {
      newErrors.industryName = "Only letters and spaces are allowed.";
    }

    if (!selectedFile) {
      newErrors.image = "Please upload an image (JPG or PNG).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEditForm = () => {
    const newErrors = {};
    if (!editName.trim()) {
      newErrors.name = "Industry name is required.";
    } else if (!/^[a-zA-Z\s]+$/.test(editName.trim())) {
      newErrors.name = "Only letters and spaces are allowed.";
    }

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      const errorMsg = "Only JPG or PNG files are allowed.";
      if (isEdit) {
        setEditErrors((prev) => ({ ...prev, image: errorMsg }));
      } else {
        setErrors((prev) => ({ ...prev, image: errorMsg }));
      }
      return;
    }

    if (isEdit) {
      setEditFile(file);
      setEditErrors((prev) => ({ ...prev, image: "" }));
    } else {
      setSelectedFile(file);
      setErrors((prev) => ({ ...prev, image: "" }));
    }

    e.target.value = "";
  };

  const handleAddIndustry = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("name", industryName.trim());
      formData.append("image", selectedFile);

      const res = await fetch(`${API_BASE_URL}/industries`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to add industry");
      }

      const newIndustry = await res.json();
      setIndustries((prev) => [...prev, newIndustry]);
      setIndustryName("");
      setSelectedFile(null);
      setErrors({});
      setShowSuccessPopup(true);
      setTimeout(() => setShowSuccessPopup(false), 2500);
    } catch (err) {
      console.error("Add industry error:", err);
    }
  };

  const handleEdit = (industry) => {
    setEditIndustry(industry);
    setEditName(industry.name || "");
    setEditFile(null);
    setEditErrors({});
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!validateEditForm()) return;

    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("name", editName.trim());
      if (editFile) formData.append("image", editFile);

      const res = await fetch(`${API_BASE_URL}/industries/${editIndustry._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Update failed");

      const updated = await res.json();
      setIndustries((prev) => prev.map((it) => (it._id === updated._id ? updated : it)));

      setShowModal(false);
      setEditFile(null);
      setEditName("");
      setEditIndustry(null);

      setShowUpdateSuccess(true);
      setTimeout(() => setShowUpdateSuccess(false), 2500);
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteTarget(id);
    setShowDeletePopup(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/industries/${deleteTarget}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      setIndustries((prev) => prev.filter((it) => it._id !== deleteTarget));
      setShowDeletePopup(false);
      setDeleteTarget(null);
      setShowDeleteSuccess(true);
      setTimeout(() => setShowDeleteSuccess(false), 2500);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleCancelDelete = () => {
    setShowDeletePopup(false);
    setDeleteTarget(null);
  };

  return (
    <div className="industry-section">
      <div className={`industry-main-content ${showModal || showDeletePopup ? "blurred" : ""}`}>
        <div className="industry-wrapper">
          <h2 className="industry-heading">Industries</h2>

          <form className="ind-form" onSubmit={handleAddIndustry}>
            <div className="ind-row-top">
              <div className="ind-field">
                <label className="ind-label" htmlFor="industryName">Industry</label>
                <input
                  id="industryName"
                  type="text"
                  className={`ind-input ${errors.industryName ? "error" : ""}`}
                  placeholder="Add industry name"
                  value={industryName}
                  onChange={(e) => handleIndustryNameChange(e, false)}
                  autoComplete="off"
                />
                {errors.industryName && <span className="field-error">{errors.industryName}</span>}
              </div>

              <div className="ind-field">
                <label className="ind-label" htmlFor="industryImage">Image (JPG or PNG)</label>
                <div
                  className={`file-wrap ${errors.image ? "error" : ""}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => mainFileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      mainFileInputRef.current?.click();
                    }
                  }}
                >
                  <input
                    ref={mainFileInputRef}
                    id="industryImage"
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    hidden
                    onChange={(e) => handleFileChange(e, false)}
                  />
                  <span className="file-placeholder">
                    {selectedFile ? selectedFile.name : "Upload an image"}
                  </span>
                  <span className="upload-icon">
                    <img src={uploadIcon} alt="upload" width={20} height={20} />
                  </span>
                </div>
                {errors.image && <span className="field-error">{errors.image}</span>}
              </div>
            </div>

            <div className="ind-hr" />
            <div className="ind-actions">
              <SummitButton label="Post" type="submit" />
            </div>
          </form>

          <div className="ind-list-box">
            <div className="ind-list-header">
              <div className="ind-list-title">All Industries</div>
              <div className="ind-list-meta">
                <span className="ind-range">
                  {industries.length > 0
                    ? `${(currentPage - 1) * rowsPerPage + 1} � ${Math.min(
                        currentPage * rowsPerPage,
                        industries.length
                      )}`
                    : "0 � 0"}
                </span>
                <span className="ind-muted"> of {industries.length}</span>
              </div>
            </div>

            <div className="ind-table-head">
              <div>
                Industry <img src={sortIcon} alt="sort" className="ind-sort-icon" />
              </div>
              <div style={{ textAlign: "right", paddingRight: "20px" }}>Action</div>
            </div>

            <div className="ind-table">
              {paginatedIndustries.length === 0 ? (
                <div className="ind-empty">No industries added yet.</div>
              ) : (
                paginatedIndustries.map((item) => (
                  <div className="ind-table-row" key={item._id}>
                    <div className="ind-cell-name">
                      <div className="ind-name-role">
                        <div className="ind-avatar">
                          {item.image ? (
                            <img
                              src={resolveApiImageUrl(item.image)}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="ind-initials">
                              {(item.name || "I").slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="ind-item-text">
                          <div className="ind-name">{item.name}</div>
                        </div>
                      </div>
                    </div>

                    <div className="ind-cell-action">
                      <div className="ind-actions-cell">
                        <button
                          title="Edit"
                          className="ind-action-btn"
                          onClick={() => handleEdit(item)}
                        >
                          <img src={editIcon} alt="Edit" />
                        </button>
                        <button
                          title="Delete"
                          className="ind-action-btn"
                          onClick={() => handleDeleteClick(item._id)}
                        >
                          <img src={deleteIcon} alt="Delete" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="ind-pagination-wrapper">
            <PaginationBar
              currentPage={currentPage}
              total={industries.length}
              rowsPerPage={rowsPerPage}
              onPageChange={setCurrentPage}
              onRowsPerPageChange={setRowsPerPage}
              resetPageOnRowsChange={true}
            />
          </div>
        </div>
      </div>

      {showModal && editIndustry && (
        <div className="ind-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ind-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="ind-modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
            />

            <form className="ind-modal-form" onSubmit={handleUpdate}>
              <div className="ind-modal-row">
                <label className="ind-modal-label">Industry</label>
                <input
                  className="ind-modal-input"
                  value={editName}
                  onChange={(e) => handleIndustryNameChange(e, true)}
                  autoComplete="off"
                  autoFocus
                />
                {editErrors.name && <span className="field-error">{editErrors.name}</span>}
              </div>

              <div className="ind-modal-row">
                <label className="ind-modal-label">Image</label>
                <div
                  className="file-wrap"
                  role="button"
                  tabIndex={0}
                  onClick={() => editFileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      editFileInputRef.current?.click();
                    }
                  }}
                >
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    hidden
                    onChange={(e) => handleFileChange(e, true)}
                  />
                  <span className="file-placeholder">
                    {editFile
                      ? editFile.name
                      : editIndustry?.image
                      ? "Current image uploaded"
                      : "Upload new image"}
                  </span>
                  <span className="upload-icon">
                    <img src={uploadIcon} alt="upload" width={22} height={22} />
                  </span>
                </div>
                {editErrors.image && <span className="field-error">{editErrors.image}</span>}
              </div>

              <div className="ind-modal-actions">
                <UpdateButton type="submit" label="Update" />
              </div>
            </form>
          </div>
        </div>
      )}

      {showSuccessPopup && <Popup title="Industry Added!" message="Successfully added new industry." />}
      {showUpdateSuccess && <Popup title="Updated!" message="Industry updated successfully." />}
      {showDeleteSuccess && <DeletePopup title="Deleted!" message="Industry deleted successfully." />}
      {showDeletePopup && (
        <DeleteConfirmPopup onClose={handleCancelDelete} onConfirm={handleConfirmDelete} />
      )}
    </div>
  );
}
