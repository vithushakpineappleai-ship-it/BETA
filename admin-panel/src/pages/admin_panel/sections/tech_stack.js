import React, { useState, useRef, useEffect } from "react";
import uploadIcon from "../../../assets/icons/upload.png";
import dropdownArrow from "../../../assets/icons/dropdownOption.png";
import editIcon from "../../../assets/icons/Frame.png";
import deleteIcon from "../../../assets/icons/Vector.png";
import sortIcon from "../../../assets/icons/sort_arrows.png";
import "../../../styles/admin_panel/tech_stack.css";

import SummitButton from "../../../components/admin_panel/buttons/summit_button";
import UpdateButton from "../../../components/admin_panel/buttons/update_button";
import PaginationBar from "../../../components/admin_panel/pagination";
import Popup from "../../../components/admin_panel/popups/success";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import { API_BASE_URL } from "../../../config/api";
import { resolveApiImageUrl } from "../../../utils/imageUtils";

export default function TechStack() {
  const [technology, setTechnology] = useState("");
  const [category, setCategory] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [techStacks, setTechStacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showUpdateSuccess, setShowUpdateSuccess] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editTech, setEditTech] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editFile, setEditFile] = useState(null);
  const [editErrors, setEditErrors] = useState({});

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const mainFileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  const getToken = () =>
    localStorage.getItem("adminToken") || localStorage.getItem("token");

  useEffect(() => {
    const fetchTechStacks = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/tech-stack`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });

        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);

        const data = await res.json();
        setTechStacks(data || []);
      } catch (err) {
        console.error("Fetch error:", err);
        alert("Could not load tech stacks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTechStacks();
  }, []);

  const paginatedTechStacks = techStacks.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleTechnologyNameChange = (e, isEdit = false) => {
    const value = e.target.value;
    const sanitized = value.replace(/[^a-zA-Z\s]/g, "");

    if (isEdit) {
      setEditName(sanitized);
      if (value !== sanitized) {
        setEditErrors((prev) => ({
          ...prev,
          technology: "Only letters and spaces are allowed",
        }));
      } else {
        setEditErrors((prev) => {
          const { technology: _technology, ...rest } = prev;
          return rest;
        });
      }
      return;
    }

    setTechnology(sanitized);
    if (value !== sanitized) {
      setErrors((prev) => ({
        ...prev,
        technology: "Only letters and spaces are allowed",
      }));
    } else {
      setErrors((prev) => {
        const { technology: _technology, ...rest } = prev;
        return rest;
      });
    }
  };

  const validateForm = (name, cat, file = null) => {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.technology = "Technology name is required.";
    } else if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      newErrors.technology = "Only letters and spaces are allowed.";
    }
    if (!cat.trim()) newErrors.category = "Please select a category.";
    if (!file) newErrors.image = "Please upload an image (JPG or PNG).";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEditForm = () => {
    const newErrors = {};
    if (!editName.trim()) {
      newErrors.technology = "Technology name is required.";
    } else if (!/^[a-zA-Z\s]+$/.test(editName.trim())) {
      newErrors.technology = "Only letters and spaces are allowed.";
    }
    if (!editCategory.trim()) newErrors.category = "Category is required.";
    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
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

  const handleAddTech = async (e) => {
    e.preventDefault();
    if (!validateForm(technology, category, selectedFile)) return;

    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("technology", technology.trim());
      formData.append("category", category.trim());
      formData.append("image", selectedFile);

      const res = await fetch(`${API_BASE_URL}/tech-stack`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Error ${res.status}`);
      }

      const newTech = await res.json();
      setTechStacks((prev) => [...prev, newTech]);

      setTechnology("");
      setCategory("");
      setSelectedFile(null);
      setErrors({});
      setShowSuccessPopup(true);
      setTimeout(() => setShowSuccessPopup(false), 2500);
    } catch (err) {
      console.error("Add error:", err);
      alert(err.message || "Failed to add technology.");
    }
  };

  const handleEdit = (tech) => {
    setEditTech(tech);
    setEditName(tech.technology || "");
    setEditCategory(tech.category || "");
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
      formData.append("technology", editName.trim());
      formData.append("category", editCategory.trim());
      if (editFile) formData.append("image", editFile);

      const res = await fetch(`${API_BASE_URL}/tech-stack/${editTech._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Update failed");
      }

      const updated = await res.json();
      setTechStacks((prev) => prev.map((it) => (it._id === updated._id ? updated : it)));

      setShowModal(false);
      setEditTech(null);
      setEditName("");
      setEditCategory("");
      setEditFile(null);

      setShowUpdateSuccess(true);
      setTimeout(() => setShowUpdateSuccess(false), 2500);
    } catch (err) {
      console.error("Update error:", err);
      alert(err.message || "Failed to update.");
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteTarget(id);
    setShowDeletePopup(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/tech-stack/${deleteTarget}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      setTechStacks((prev) => prev.filter((it) => it._id !== deleteTarget));
      setShowDeletePopup(false);
      setDeleteTarget(null);
      setShowDeleteSuccess(true);
      setTimeout(() => setShowDeleteSuccess(false), 2500);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete.");
    }
  };

  const handleCancelDelete = () => {
    setShowDeletePopup(false);
    setDeleteTarget(null);
  };

  if (loading) return <div className="loading">Loading tech stack...</div>;

  return (
    <>
      <div className={`tech-stack-section ${showModal || showDeletePopup ? "blurred" : ""}`}>
        <div className="main-content">
          <div className="tech-stack-wrapper">
            <h2 className="tech-stack-heading">Tech Stack</h2>

            <form className="ts-form" onSubmit={handleAddTech}>
              <div className="ts-row-top">
                <div className="ts-field">
                  <label className="ts-label" htmlFor="technology">Technology</label>
                  <input
                    id="technology"
                    type="text"
                    className={`ts-input ${errors.technology ? "error" : ""}`}
                    placeholder="Add technology name"
                    value={technology}
                    onChange={(e) => handleTechnologyNameChange(e, false)}
                    autoComplete="off"
                  />
                  {errors.technology && <span className="field-error">{errors.technology}</span>}
                </div>

                <div className="ts-field">
                  <label className="ts-label" htmlFor="category">Category</label>
                  <select
                    id="category"
                    className={`ts-input ${errors.category ? "error" : ""}`}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{
                      backgroundImage: `url(${dropdownArrow})`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 16px center",
                      backgroundSize: "14px",
                      paddingRight: "40px",
                      appearance: "none",
                    }}
                  >
                    <option value="">Select category</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Database">Database</option>
                    <option value="DevOps">DevOps</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.category && <span className="field-error">{errors.category}</span>}
                </div>

                <div className="ts-field">
                  <label className="ts-label" htmlFor="techIcon">Icon (JPG/PNG)</label>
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
                      id="techIcon"
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      ref={mainFileInputRef}
                      onChange={(e) => handleFileChange(e, false)}
                      hidden
                    />
                    <span className="file-placeholder">
                      {selectedFile ? selectedFile.name : "Upload icon"}
                    </span>
                    <span className="upload-icon">
                      <img src={uploadIcon} alt="upload" width={20} height={20} />
                    </span>
                  </div>
                  {errors.image && <span className="field-error">{errors.image}</span>}
                </div>
              </div>

              <div className="ts-hr" />
              <div className="ts-actions">
                <SummitButton label="Post" type="submit" />
              </div>
            </form>

            <div className="ts-list-box">
              <div className="ts-list-header">
                <div className="ts-list-title">All Technologies</div>
                <div className="ts-list-meta">
                  <span className="ts-range">
                    {techStacks.length > 0
                      ? `${(currentPage - 1) * rowsPerPage + 1} � ${Math.min(
                          currentPage * rowsPerPage,
                          techStacks.length
                        )}`
                      : "0 � 0"}
                  </span>
                  <span className="ts-muted"> of {techStacks.length}</span>
                </div>
              </div>

              <div className="ts-table-head">
                <div>
                  Technology <img src={sortIcon} alt="sort" className="ts-sort-icon" />
                </div>
                <div>
                  Category <img src={sortIcon} alt="sort" className="ts-sort-icon" />
                </div>
                <div style={{ textAlign: "right", paddingRight: "20px" }}>Action</div>
              </div>

              <div className="ts-table">
                {paginatedTechStacks.length === 0 ? (
                  <div className="ts-empty">No technologies added yet.</div>
                ) : (
                  paginatedTechStacks.map((item) => (
                    <div className="ts-table-row" key={item._id}>
                      <div className="ts-cell-name">
                        <div className="ts-name-role">
                          <div className="ts-avatar">
                            {item.image ? (
                              <img
                                src={resolveApiImageUrl(item.image)}
                                alt={item.technology}
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <div className="ts-initials">
                                {(item.technology || "T").slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="ts-item-text">
                            <div className="ts-name">{item.technology}</div>
                          </div>
                        </div>
                      </div>

                      <div className="ts-cell-category">{item.category}</div>

                      <div className="ts-cell-action">
                        <div className="ts-actions-cell">
                          <button
                            title="Edit"
                            className="ts-action-btn"
                            onClick={() => handleEdit(item)}
                          >
                            <img src={editIcon} alt="Edit" />
                          </button>
                          <button
                            title="Delete"
                            className="ts-action-btn"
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

            <div className="ts-pagination-wrapper">
              <PaginationBar
                currentPage={currentPage}
                total={techStacks.length}
                rowsPerPage={rowsPerPage}
                onPageChange={setCurrentPage}
                onRowsPerPageChange={setRowsPerPage}
                resetPageOnRowsChange={true}
              />
            </div>
          </div>
        </div>
      </div>

      {showModal && editTech && (
        <div className="ts-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ts-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="ts-modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
            />

            <form className="ts-modal-form" onSubmit={handleUpdate}>
              <div className="ts-modal-row">
                <label className="ts-modal-label">Technology</label>
                <input
                  className="ts-modal-input"
                  value={editName}
                  onChange={(e) => handleTechnologyNameChange(e, true)}
                  autoComplete="off"
                  autoFocus
                />
                {editErrors.technology && <span className="field-error">{editErrors.technology}</span>}
              </div>

              <div className="ts-modal-row">
                <label className="ts-modal-label">Category</label>
                <select
                  className="ts-modal-input"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  style={{
                    backgroundImage: `url(${dropdownArrow})`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 16px center",
                    backgroundSize: "14px",
                    paddingRight: "40px",
                    appearance: "none",
                  }}
                >
                  <option value="">Select category</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Database">Database</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Other">Other</option>
                </select>
                {editErrors.category && <span className="field-error">{editErrors.category}</span>}
              </div>

              <div className="ts-modal-row">
                <label className="ts-modal-label">Icon</label>
                <div
                  className="ts-file-wrap"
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
                  <span className="ts-file-placeholder">
                    {editFile
                      ? editFile.name
                      : editTech?.image
                      ? "Current icon uploaded"
                      : "Upload new icon"}
                  </span>
                  <span className="ts-upload-icon">
                    <img src={uploadIcon} alt="upload" width={22} height={22} />
                  </span>
                </div>
                {editErrors.image && <span className="field-error">{editErrors.image}</span>}
              </div>

              <div className="ts-hr" />

              <div className="ts-modal-actions">
                <UpdateButton type="submit" label="Update" />
              </div>
            </form>
          </div>
        </div>
      )}

      {showSuccessPopup && (
        <Popup title="Added!" message="Technology added successfully." />
      )}
      {showUpdateSuccess && (
        <Popup title="Updated!" message="Technology updated successfully." />
      )}
      {showDeleteSuccess && (
        <DeletePopup title="Deleted!" message="Technology removed." />
      )}
      {showDeletePopup && (
        <DeleteConfirmPopup
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  );
}
