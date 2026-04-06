import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../../styles/admin_panel/posted_blogs.css";
import "../../../styles/admin_panel/viewmore_button.css";

// Import PNG icons
import EditIcon from "../../../assets/icons/Frame.png";
import DeleteIcon from "../../../assets/icons/Vector.png";

// Import ViewMoreButton
import ViewMoreButton from "../../../components/admin_panel/buttons/viewmore_button";
import { apiGet, apiDelete } from "../../../services/api";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";

export default function PostedBlogs() {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const result = await apiGet("/blogs/admin");

        if (result && result.success && result.data && result.data.success) {
          const formattedBlogs = result.data.data.map((blog, index) => ({
            id: blog._id || blog.id || `temp-${Date.now()}-${index}`,
            title: blog.title,
            author: blog.author,
            date: new Date(blog.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }),
            category: blog.category,
            isPublished: blog.isPublished,
          }));

          const tempIds = formattedBlogs.filter((blog) =>
            blog.id.startsWith("temp-")
          );

          if (tempIds.length > 0) {
            console.warn(
              "Temporary IDs created for blogs. API may be missing _id:",
              tempIds
            );
          }

          setBlogs(formattedBlogs);
        } else {
          console.error(
            "Error fetching blogs:",
            result?.data?.message ||
              result?.data?.data?.message ||
              result?.message
          );
        }
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;

    const { blog } = pendingDelete;

    setTimeout(async () => {
      try {
        if (!blog.id) throw new Error("Missing blog ID");

        const result = await apiDelete(`/blogs/${blog.id}`);

        if (!result || !result.success) {
          throw new Error(
            result?.data?.message ||
              result?.message ||
              "Failed to delete blog"
          );
        }

        setBlogs((prev) => prev.filter((b) => b.id !== blog.id));

        window.dispatchEvent(new Event("blogsUpdated"));

        setShowDeleteSuccess(true);
        setTimeout(() => setShowDeleteSuccess(false), 3000);

      } catch (err) {
        console.error("Failed to delete blog", err);
        alert(err?.message || "Failed to delete blog");
      }
    }, 260);

    setPendingDelete(null);
  };

  const handleDelete = (blog) => {
    setPendingDelete({ blog });
  };

  const filteredBlogs = blogs.filter(
    (b) =>
      b.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="posted-blogs-wrapper">
      {/* Header */}
      <div className="posted-blogs-header">
        <h1 className="posted-blogs-heading">Posted Blogs</h1>

        <div className="posted-blogs-search">
          <input
            type="text"
            placeholder="Search..."
            className="posted-blogs-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Blog List */}
      <div className="posted-blogs-list">
        {loading ? (
          <p style={{ color: "#AEB9E1" }}>Loading blogs...</p>
        ) : filteredBlogs.length > 0 ? (
          filteredBlogs.map((blog, index) => (
            <div
              key={blog.id || `blog-${index}`}
              className="posted-blog-card"
            >
              {/* Actions */}
              <div className="blog-actions">
                <button
                  className="edit-btn"
                  title="Edit Blog"
                  onClick={() => {
                    if (blog.id.startsWith("temp-")) {
                      alert(
                        "Cannot edit this blog right now. Please refresh."
                      );
                      return;
                    }

                    navigate(`/admin/edit-blog/${blog.id}`);
                  }}
                >
                  <img src={EditIcon} alt="Edit" />
                </button>

                <button
                  className="delete-btn"
                  title="Delete Blog"
                  onClick={() => handleDelete(blog)}
                >
                  <img src={DeleteIcon} alt="Delete" />
                </button>
              </div>

              <h2 className="blog-title">{blog.title}</h2>

              <div className="blog-meta">
                <span className="blog-author">{blog.author}</span>
                <span className="blog-category">{blog.category}</span>
              </div>

              <p className="blog-date">{blog.date}</p>
            </div>
          ))
        ) : (
          <p style={{ color: "#AEB9E1" }}>No blogs found.</p>
        )}
      </div>

      {/* Divider */}
      <hr
        style={{
          border: "0.6px solid #343B4F",
          width: "100%",
          maxWidth: "1308px",
          margin: "20px 0",
        }}
      />

      {/* View More */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <ViewMoreButton
          label="View More"
          onClick={() => alert("Load more blogs...")}
        />
      </div>

      {/* Delete Confirmation */}
      {pendingDelete && (
        <DeleteConfirmPopup
          onClose={() => setPendingDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {/* Success Popup */}
      {showDeleteSuccess && (
        <DeletePopup
          message="Blog deleted successfully."
          onClose={() => setShowDeleteSuccess(false)}
        />
      )}
    </div>
  );
}