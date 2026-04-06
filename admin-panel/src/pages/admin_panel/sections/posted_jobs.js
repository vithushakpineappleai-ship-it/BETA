// src/pages/admin_panel/posted_jobs.js
import React, { useEffect, useState } from "react";
import "../../../styles/admin_panel/posted_jobs.css";

// icons
import EditIcon from "../../../assets/icons/Frame.png";
import DeleteIcon from "../../../assets/icons/Vector.png";
import redX from "../../../assets/icons/redX.png";

// components
import ViewMoreButton from "../../../components/admin_panel/buttons/viewmore_button";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import Popup from "../../../components/admin_panel/popups/success";

import { apiDelete, apiGet, apiPut } from "../../../services/api";

// Validation for Job Title - Only letters and spaces
function validateJobTitle(title) {
  const s = (title || "").trim();
  if (!s) return "Job Title is required";
  if (!/^[\p{L}\p{M}\s]+$/u.test(s)) {
    return "Job Title can only contain letters and spaces";
  }
  return null;
}

const PostedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [removing, setRemoving] = useState(new Set());
  const [editingJob, setEditingJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [applicationsByJob, setApplicationsByJob] = useState({});

  const [pendingDelete, setPendingDelete] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [showUpdateSuccess, setShowUpdateSuccess] = useState(false);

  const normalizeJob = (job) => ({
    id: job._id || job.id,
    jobTitle: job.title || job.jobTitle || "",
    jobDescription: job.description || job.jobDescription || "",
    skills: Array.isArray(job.skillsRequirements) ? job.skillsRequirements : (job.skills || []),
    responsibilities: Array.isArray(job.keyResponsibilities) ? job.keyResponsibilities : (job.responsibilities || []),
    benefits: job.benefits || [],
    createdAt: job.createdAt || job.date || job.created,
  });

  const loadJobs = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [jobsResult, appsResult] = await Promise.all([
        apiGet("/jobs"),
        apiGet("/applications"),
      ]);

      if (jobsResult && jobsResult.success && Array.isArray(jobsResult.data)) {
        setJobs(jobsResult.data.map(normalizeJob));
      } else {
        throw new Error(jobsResult?.data?.message || jobsResult?.message || "Failed to load jobs");
      }

      if (appsResult && appsResult.success && appsResult.data?.data) {
        const counts = {};
        appsResult.data.data.forEach((app) => {
          const jobId = app?.appliedJobId?._id || app?.appliedJobId;
          if (jobId) counts[jobId] = (counts[jobId] || 0) + 1;
        });
        setApplicationsByJob(counts);
      } else {
        setApplicationsByJob({});
      }
    } catch (err) {
      console.error("Failed to load jobs", err);
      setJobs([]);
      setLoadError(err?.message || "Failed to load jobs");
      setApplicationsByJob({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
    const handler = () => loadJobs();
    window.addEventListener("jobsUpdated", handler);
    return () => window.removeEventListener("jobsUpdated", handler);
  }, []);

  useEffect(() => {
    if (showDeleteSuccess) {
      const t = setTimeout(() => setShowDeleteSuccess(false), 3000);
      return () => clearTimeout(t);
    }
  }, [showDeleteSuccess]);

  useEffect(() => {
    if (showUpdateSuccess) {
      const t = setTimeout(() => setShowUpdateSuccess(false), 3000);
      return () => clearTimeout(t);
    }
  }, [showUpdateSuccess]);

  const formatDate = (iso) => {
    try {
      const d = new Date(iso || Date.now());
      return d.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return "";
    }
  };

  const handleEdit = (job) => {
    setEditingJob({ ...job });
  };

  const handleDelete = (jobId) => {
    setPendingDelete({ jobId });
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const { jobId } = pendingDelete;
    const key = jobId ?? `job-${Date.now()}`;
    setRemoving((prev) => new Set(prev).add(key));

    try {
      const result = await apiDelete(`/jobs/${jobId}`);
      if (!result || !result.success) {
        throw new Error(result?.message || "Failed to delete job");
      }

      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setShowDeleteSuccess(true);
      window.dispatchEvent(new Event("jobsUpdated"));
    } catch (err) {
      console.error("Failed to delete job", err);
      alert(err?.message || "Failed to delete job");
    } finally {
      setRemoving((prev) => {
        const copy = new Set(prev);
        copy.delete(key);
        return copy;
      });
      setPendingDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setPendingDelete(null);
  };

  const handleViewMore = () => {
    window.dispatchEvent(new Event("viewMoreJobs"));
  };

  const handleUpdate = async (updated) => {
    try {
      const payload = {
        title: updated.jobTitle?.trim() || "",
        description: updated.jobDescription?.trim() || "",
        skillsRequirements: updated.skills || [],
        keyResponsibilities: updated.responsibilities || [],
        benefits: updated.benefits || [],
      };

      const result = await apiPut(`/jobs/${updated.id}`, payload);
      if (!result || !result.success) {
        throw new Error(result?.message || "Failed to update job");
      }

      const updatedJob = normalizeJob(result.data || {});
      setJobs((prev) => prev.map((j) => (j.id === updated.id ? updatedJob : j)));
      window.dispatchEvent(new Event("jobsUpdated"));

      setEditingJob(null);
      setShowUpdateSuccess(true);
    } catch (err) {
      console.error("Failed to update job", err);
      alert(err?.message || "Failed to update job");
    }
  };

  return (
    <section className="posted_jobs-section">
      <div className="posted_jobs-inner">
        <h2 className="posted_jobs-title">Posted Jobs</h2>

        {loading ? (
          <div className="posted_jobs-empty">Loading jobs...</div>
        ) : loadError ? (
          <div className="posted_jobs-empty">{loadError}</div>
        ) : jobs.length === 0 ? (
          <div className="posted_jobs-empty">No jobs posted yet.</div>
        ) : (
          <div className="posted_jobs-list">
            {jobs.map((job, idx) => {
              const isRemoving = removing.has(job.id);
              return (
                <article
                  className={`job-card ${isRemoving ? "removing" : ""}`}
                  key={job.id ?? idx}
                >
                  <div className="job-left">
                    <h3 className="job-title">{job.jobTitle || "(No title)"}</h3>
                    <div className="job-date">
                      {formatDate(job.createdAt)}
                    </div>
                  </div>

                  <div className="job-actions">
                    <button
                      type="button"
                      className="job-action-btn edit"
                      onClick={() => handleEdit(job)}
                      aria-label="Edit job"
                    >
                      <img src={EditIcon} alt="Edit" />
                    </button>

                    <button
                      type="button"
                      className="job-action-btn delete"
                      onClick={() => handleDelete(job.id)}
                      aria-label="Delete job"
                    >
                      <img src={DeleteIcon} alt="Delete" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="posted_jobs-footer">
          <ViewMoreButton label="View More" onClick={handleViewMore} showPopup={true} />
        </div>
      </div>

      {editingJob && (
        <div className="ej-modal" onClick={() => setEditingJob(null)}>
          <div className="ej-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <EditJobForm 
              job={editingJob} 
              onUpdate={handleUpdate} 
            />
          </div>
        </div>
      )}

      {pendingDelete && (
        <DeleteConfirmPopup 
          onClose={handleCancelDelete} 
          onConfirm={handleConfirmDelete} 
        />
      )}

      {showDeleteSuccess && (
        <DeletePopup title="Deleted!" message="Job deleted successfully." />
      )}

      {showUpdateSuccess && (
        <Popup 
          title="Success!" 
          message="Job updated successfully!" 
        />
      )}
    </section>
  );
};

const EditJobForm = ({ job, onUpdate }) => {
  const [jobTitle, setJobTitle] = useState(job.jobTitle || "");
  const [jobDescription, setJobDescription] = useState(job.jobDescription || "");
  const [skills, setSkills] = useState(job.skills && job.skills.length ? job.skills : [""]);
  const [responsibilities, setResponsibilities] = useState(
    job.responsibilities && job.responsibilities.length ? job.responsibilities : [""]
  );
  const [benefits, setBenefits] = useState(
    job.benefits && job.benefits.length ? job.benefits : [""]
  );

  const [jobTitleError, setJobTitleError] = useState(null);
  const [shakeTitle, setShakeTitle] = useState(false);

  const updateArrayValue = (setFn, arr, idx, value) => {
    const copy = [...arr];
    copy[idx] = value;
    setFn(copy);
  };

  const removeArrayItem = (setFn, arr, idx) => {
    setFn(arr.filter((_, i) => i !== idx));
  };

  // Job Title Validation Handler
  const handleJobTitleChange = (e) => {
    const value = e.target.value;
    setJobTitle(value);
    if (jobTitleError) setJobTitleError(null);
    if (shakeTitle) setShakeTitle(false);
  };

  const handleJobTitleBlur = () => {
    const err = validateJobTitle(jobTitle);
    setJobTitleError(err);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const titleErr = validateJobTitle(jobTitle);
    if (titleErr) {
      setJobTitleError(titleErr);
      setShakeTitle(true);
      setTimeout(() => setShakeTitle(false), 400);
      return;
    }

    const payload = {
      ...job,
      jobTitle: jobTitle.trim(),
      jobDescription: jobDescription.trim(),
      skills: skills.filter((s) => s.trim() !== ""),
      responsibilities: responsibilities.filter((r) => r.trim() !== ""),
      benefits: benefits.filter((b) => b.trim() !== ""),
    };
    onUpdate(payload);
  };

  return (
    <>
      <h2 className="ej-title">Edit Jobs</h2>

      <form className="ej-form" onSubmit={handleSubmit}>
        <div className="ej-field">
          <label className="ej-label" htmlFor="jobTitleInput">
            Job Title
          </label>
          <input
            id="jobTitleInput"
            className={`ej-input ej-input-title ${jobTitleError ? "error" : ""} ${shakeTitle ? "shake" : ""}`}
            placeholder="Add a job title"
            type="text"
            value={jobTitle}
            onChange={handleJobTitleChange}
            onBlur={handleJobTitleBlur}
            aria-invalid={jobTitleError ? "true" : "false"}
          />
          {jobTitleError && (
            <span className="field-error" role="alert">
              {jobTitleError}
            </span>
          )}
        </div>

        <div className="ej-field">
          <label className="ej-label" htmlFor="jobDescriptionInput">Job Description</label>
          <textarea
            id="jobDescriptionInput"
            className="ej-textarea ej-textarea-desc"
            placeholder="Write a description about the company project"
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <div className="ej-divider" />
        </div>

        {/* Skills, Responsibilities, Benefits - unchanged */}
        <div className="ej-field ej-skill-row">
          <label className="ej-label">Skills & Requirements</label>
          <div className="ej-items">
            {skills.map((val, idx) => (
              <div className="ej-skill-item" key={`skill-${idx}`}>
                <input
                  id={`skillsInput-${idx}`}
                  className="ej-input ej-input-skills"
                  placeholder="Write a skill or requirement"
                  type="text"
                  value={val}
                  onChange={(e) => updateArrayValue(setSkills, skills, idx, e.target.value)}
                />
                <button
                  type="button"
                  className="ej-remove-btn"
                  onClick={() => removeArrayItem(setSkills, skills, idx)}
                >
                  <img src={redX} alt="Remove" className="remove-icon" />
                </button>
              </div>
            ))}
          </div>
          <div className="ej-divider" />
        </div>

        <div className="ej-field ej-skill-row">
          <label className="ej-label">Key Responsibilities</label>
          <div className="ej-items">
            {responsibilities.map((val, idx) => (
              <div className="ej-skill-item" key={`resp-${idx}`}>
                <input
                  id={`responsibilitiesInput-${idx}`}
                  className="ej-input ej-input-responsibilities"
                  placeholder="Write about key responsibilities"
                  type="text"
                  value={val}
                  onChange={(e) => updateArrayValue(setResponsibilities, responsibilities, idx, e.target.value)}
                />
                <button
                  type="button"
                  className="ej-remove-btn"
                  onClick={() => removeArrayItem(setResponsibilities, responsibilities, idx)}
                >
                  <img src={redX} alt="Remove" className="remove-icon" />
                </button>
              </div>
            ))}
          </div>
          <div className="ej-divider" />
        </div>

        <div className="ej-field ej-skill-row">
          <label className="ej-label">Benefits</label>
          <div className="ej-items">
            {benefits.map((val, idx) => (
              <div className="ej-skill-item" key={`benefit-${idx}`}>
                <input
                  id={`benefitsInput-${idx}`}
                  className="ej-input ej-input-benefits"
                  placeholder="Write about benefits"
                  type="text"
                  value={val}
                  onChange={(e) => updateArrayValue(setBenefits, benefits, idx, e.target.value)}
                />
                <button
                  type="button"
                  className="ej-remove-btn"
                  onClick={() => removeArrayItem(setBenefits, benefits, idx)}
                >
                  <img src={redX} alt="Remove" className="remove-icon" />
                </button>
              </div>
            ))}
          </div>
          <div className="ej-divider" />
        </div>

        <div className="ej-update-row">
          <button className="ej-update-button" type="submit">Update</button>
        </div>
      </form>
    </>
  );
};

export default PostedJobs;