import React, { useState, useRef, useEffect } from "react";
import uploadIcon from "../../../assets/icons/upload.png";
import editIcon from "../../../assets/icons/Frame.png";
import deleteIcon from "../../../assets/icons/Vector.png";
import sortIcon from "../../../assets/icons/sort_arrows.png";
import placeholderIcon from "../../../assets/icons/pineappleai.png";
import "../../../styles/admin_panel/main_services.css";

import SummitButton from "../../../components/admin_panel/buttons/summit_button";
import UpdateButton from "../../../components/admin_panel/buttons/update_button";
import PaginationBar from "../../../components/admin_panel/pagination";
import Popup from "../../../components/admin_panel/popups/success";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import { API_BASE_URL } from "../../../config/api";
import { resolveApiImageUrl } from "../../../utils/imageUtils";

export default function MainServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [serviceName, setServiceName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState({});

  const [showModal, setShowModal] = useState(false);
  const [editService, setEditService] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editFile, setEditFile] = useState(null);
  const [editErrors, setEditErrors] = useState({});

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showUpdateSuccess, setShowUpdateSuccess] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
  const mainFileInputRef = useRef(null);
  const modalFileInputRef = useRef(null);

  const paginatedServices = services.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  useEffect(() => {
    let mounted = true;
    const fetchServices = async () => {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/services`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mounted) setServices(data || []);
      } catch (err) {
        if (mounted) setFetchError(err.message || "Failed to load services");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchServices();
    return () => {
      mounted = false;
    };
  }, [token]);

  const validateFile = (file) => {
    if (!file) return "No file selected";
    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) return "Only JPG and PNG files allowed";
    if (file.size > 2 * 1024 * 1024) return "File size must be under 2MB";
    return null;
  };

  const handleFileChange = (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileError = validateFile(file);
    if (fileError) {
      if (isEdit) {
        setEditErrors((prev) => ({ ...prev, icon: fileError }));
      } else {
        setErrors((prev) => ({ ...prev, icon: fileError }));
      }
      return;
    }

    if (isEdit) {
      setEditFile(file);
      setEditErrors((prev) => ({ ...prev, icon: "" }));
    } else {
      setSelectedFile(file);
      setErrors((prev) => ({ ...prev, icon: "" }));
    }

    e.target.value = "";
  };

  const handleServiceNameChange = (e, isEdit = false) => {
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

    setServiceName(sanitized);
    if (value !== sanitized) {
      setErrors((prev) => ({
        ...prev,
        serviceName: "Only letters and spaces are allowed",
      }));
    } else {
      setErrors((prev) => {
        const { serviceName: _serviceName, ...rest } = prev;
        return rest;
      });
    }
  };

  const validateAddForm = () => {
    const newErrors = {};
    if (!serviceName.trim()) {
      newErrors.serviceName = "Service name is required";
    } else if (!/^[a-zA-Z\s]+$/.test(serviceName.trim())) {
      newErrors.serviceName = "Only letters and spaces are allowed";
    }

    if (!description.trim()) newErrors.description = "Description is required";
    if (!selectedFile) newErrors.icon = "Please upload an icon (JPG/PNG)";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateEditForm = () => {
    const newErrors = {};
    if (!editName.trim()) {
      newErrors.name = "Service name is required";
    } else if (!/^[a-zA-Z\s]+$/.test(editName.trim())) {
      newErrors.name = "Only letters and spaces are allowed";
    }

    if (!editDescription.trim()) newErrors.description = "Description is required";

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!token) return alert("Authentication required. Please log in.");
    if (!validateAddForm()) return;

    const formData = new FormData();
    formData.append("name", serviceName.trim());
    formData.append("description", description.trim());
    if (selectedFile) formData.append("icon", selectedFile);

    try {
      const res = await fetch(`${API_BASE_URL}/services`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to add service (HTTP ${res.status})`);
      }

      const newService = await res.json();
      setServices((prev) => [...prev, newService]);

      setServiceName("");
      setDescription("");
      setSelectedFile(null);
      setErrors({});
      setShowSuccessPopup(true);
      setTimeout(() => setShowSuccessPopup(false), 2800);
    } catch (err) {
      alert("Error adding service: " + err.message);
    }
  };

  const handleEdit = (service) => {
    setEditService(service);
    setEditName(service.name || "");
    setEditDescription(service.description || "");
    setEditFile(null);
    setEditErrors({});
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!token) return alert("Authentication required.");
    if (!validateEditForm()) return;

    const formData = new FormData();
    formData.append("name", editName.trim());
    formData.append("description", editDescription.trim());
    if (editFile) formData.append("icon", editFile);

    try {
      const res = await fetch(`${API_BASE_URL}/services/${editService._id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to update");
      }

      const updated = await res.json();
      setServices((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );

      setShowModal(false);
      setEditService(null);
      setEditName("");
      setEditDescription("");
      setEditFile(null);

      setShowUpdateSuccess(true);
      setTimeout(() => setShowUpdateSuccess(false), 2800);
    } catch (err) {
      alert("Error updating: " + err.message);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteTarget(id);
    setShowDeletePopup(true);
  };

  const handleConfirmDelete = async () => {
    if (!token) return alert("Authentication required.");
    try {
      const res = await fetch(`${API_BASE_URL}/services/${deleteTarget}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete");

      setServices((prev) => prev.filter((s) => s._id !== deleteTarget));
      setShowDeletePopup(false);
      setDeleteTarget(null);
      setShowDeleteSuccess(true);
      setTimeout(() => setShowDeleteSuccess(false), 2800);
    } catch (err) {
      alert("Error deleting: " + err.message);
    }
  };

  const handleCancelDelete = () => {
    setShowDeletePopup(false);
    setDeleteTarget(null);
  };

  if (loading) return <div className="loading">Loading services...</div>;

  return (
    <div className="main-services-section">
      <div className={`ms-main-content ${showModal || showDeletePopup ? "blurred" : ""}`}>
        <div className="main-services-wrapper">
          <h2 className="main-services-heading">Main Services</h2>

          <form className="ms-form" onSubmit={handleAddService}>
            <div className="ms-row-top">
              <div className="ms-field">
                <label className="ms-label" htmlFor="serviceName">Service</label>
                <input
                  id="serviceName"
                  type="text"
                  className={`ms-input ${errors.serviceName ? "error" : ""}`}
                  placeholder="Add service name"
                  value={serviceName}
                  onChange={(e) => handleServiceNameChange(e, false)}
                  autoComplete="off"
                />
                {errors.serviceName && <span className="field-error">{errors.serviceName}</span>}
              </div>

              <div className="ms-field">
                <label className="ms-label" htmlFor="serviceIcon">Icon (JPG/PNG)</label>
                <div
                  className={`file-wrap ${errors.icon ? "error" : ""}`}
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
                    id="serviceIcon"
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    hidden
                    onChange={(e) => handleFileChange(e, false)}
                  />
                  <span className="file-placeholder">
                    {selectedFile ? selectedFile.name : "Upload icon"}
                  </span>
                  <span className="upload-icon">
                    <img src={uploadIcon} alt="upload" width={20} height={20} />
                  </span>
                </div>
                {errors.icon && <span className="field-error">{errors.icon}</span>}
              </div>
            </div>

            <div className="ms-row-bottom">
              <div className="ms-field ms-field-full">
                <label className="ms-label" htmlFor="description">Description</label>
                <textarea
                  id="description"
                  className={`ms-textarea ${errors.description ? "error" : ""}`}
                  placeholder="Write a description about the service"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
                {errors.description && <span className="field-error">{errors.description}</span>}
              </div>
            </div>

            <div className="ms-hr" />
            <div className="ms-actions">
              <SummitButton label="Post" type="submit" />
            </div>
          </form>

          <div className="ms-list-box">
            <div className="ms-list-header">
              <div className="ms-list-title">All Services</div>
              <div className="ms-list-meta">
                <span className="ms-range">
                  {services.length > 0
                    ? `${(currentPage - 1) * rowsPerPage + 1} - ${Math.min(
                        currentPage * rowsPerPage,
                        services.length
                      )}`
                    : "0 - 0"}
                </span>
                <span className="ms-muted"> of {services.length}</span>
              </div>
            </div>

            <div className="ms-table-head">
              <div>Service <img src={sortIcon} alt="sort" className="ms-sort-icon" /></div>
              <div>Description <img src={sortIcon} alt="sort" className="ms-sort-icon" /></div>
              <div style={{ textAlign: "right", paddingRight: "20px" }}>Action</div>
            </div>

            <div className="ms-table">
              {fetchError ? (
                <div className="ms-empty error">Error: {fetchError}</div>
              ) : paginatedServices.length === 0 ? (
                <div className="ms-empty">No services added yet.</div>
              ) : (
                paginatedServices.map((srv) => (
                  <div className="ms-table-row" key={srv._id}>
                    <div className="ms-cell-name">
                      <div className="ms-name-role">
                        <div className="ms-avatar">
                          {srv.icon ? (
                            <img
                              src={resolveApiImageUrl(srv.icon)}
                              alt={srv.name}
                              onError={(e) => {
                                if (e.currentTarget.src === placeholderIcon) return;
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = placeholderIcon;
                              }}
                            />
                          ) : (
                            <div className="ms-initials">{(srv.name || "S").slice(0, 2).toUpperCase()}</div>
                          )}
                        </div>
                        <div className="ms-item-text">
                          <div className="ms-name">{srv.name}</div>
                        </div>
                      </div>
                    </div>

                    <div className="ms-cell-description">{srv.description}</div>

                    <div className="ms-cell-action">
                      <div className="ms-actions-cell">
                        <button
                          title="Edit"
                          className="ms-action-btn"
                          onClick={() => handleEdit(srv)}
                        >
                          <img src={editIcon} alt="Edit" />
                        </button>
                        <button
                          title="Delete"
                          className="ms-action-btn"
                          onClick={() => handleDeleteClick(srv._id)}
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

          <div className="ms-pagination-wrapper">
            <PaginationBar
              currentPage={currentPage}
              total={services.length}
              rowsPerPage={rowsPerPage}
              onPageChange={setCurrentPage}
              onRowsPerPageChange={setRowsPerPage}
              resetPageOnRowsChange={true}
            />
          </div>
        </div>
      </div>

      {showSuccessPopup && <Popup title="Service Added!" message="Successfully added new service." />}
      {showUpdateSuccess && <Popup title="Updated!" message="Service updated successfully." />}
      {showDeleteSuccess && <DeletePopup title="Deleted!" message="Service deleted successfully." />}
      {showDeletePopup && (
        <DeleteConfirmPopup onClose={handleCancelDelete} onConfirm={handleConfirmDelete} />
      )}

      {showModal && editService && (
        <div className="ms-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ms-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="ms-modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
            />

            <form className="ms-modal-form" onSubmit={handleUpdate}>
              <div className="ms-modal-row">
                <label className="ms-modal-label">Service</label>
                <input
                  className="ms-modal-input"
                  value={editName}
                  onChange={(e) => handleServiceNameChange(e, true)}
                  autoComplete="off"
                />
                {editErrors.name && <span className="field-error">{editErrors.name}</span>}
              </div>

              <div className="ms-modal-row">
                <label className="ms-modal-label">Description</label>
                <textarea
                  className="ms-modal-textarea"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={4}
                />
                {editErrors.description && <span className="field-error">{editErrors.description}</span>}
              </div>

              <div className="ms-modal-row">
                <label className="ms-modal-label">Icon</label>
                <div
                  className="ms-file-wrap"
                  role="button"
                  tabIndex={0}
                  onClick={() => modalFileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      modalFileInputRef.current?.click();
                    }
                  }}
                >
                  <input
                    ref={modalFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    hidden
                    onChange={(e) => handleFileChange(e, true)}
                  />
                  <span className="ms-file-placeholder">
                    {editFile
                      ? editFile.name
                      : editService?.icon
                      ? "Current icon uploaded"
                      : "Upload new icon"}
                  </span>
                  <span className="ms-upload-icon">
                    <img src={uploadIcon} alt="upload" />
                  </span>
                </div>
                {editErrors.icon && <span className="field-error">{editErrors.icon}</span>}
              </div>

              <div className="ms-hr" />

              <div className="ms-modal-actions">
                <UpdateButton type="submit" label="Update" />
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
