import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "../../../styles/admin_panel/new_blog.css";
import "../../../styles/admin_panel/custom_toolbar.css";
import CustomToolbar, { QuillProvider } from "../../../components/admin_panel/CustomToolbar";
import PostButton from "../../../components/admin_panel/buttons/post_button";
import Popup from "../../../components/admin_panel/popups/success";
import DeleteConfirmPopup from "../../../components/admin_panel/popups/delete_confirm";
import DeletePopup from "../../../components/admin_panel/popups/delete";
import { apiGet, apiPut, apiDelete } from "../../../services/api";
import { API_BASE_URL } from "../../../config/api";
import { resolveApiImageUrl } from "../../../utils/imageUtils";

const extractPlainText = (html) => {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/?[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
};

const buildExcerpt = (text, maxLength) => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

const normalizeEditorImageSources = (html) => {
  if (!html || typeof html !== "string") return html || "";
  return html.replace(/(<img[^>]*\ssrc=["'])([^"']+)(["'][^>]*>)/gi, (match, before, src, after) => {
    const normalized = resolveApiImageUrl(src);
    return `${before}${normalized || src}${after}`;
  });
};

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [author, setAuthor] = useState("");
  const [tags, setTags] = useState("");
  const [editorContent, setEditorContent] = useState("");
  const [editorError, setEditorError] = useState(null);
  const [titleError, setTitleError] = useState("");
  const [loading, setLoading] = useState(true);

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  const quillRef = React.useRef(null);
  const uploadingRef = React.useRef(false);

  const handleTextChange = (content, delta, source, editor) => {
    if (source === 'user' || source === 'api') {
      setEditorContent(content);
    }
  };

  const handleTitleChange = (e) => {
    const value = e.target.value;
    const sanitized = value.replace(/[^a-zA-Z\s]/g, "");

    setTitle(sanitized);

    if (value !== sanitized) {
      setTitleError("Only letters and spaces are allowed");
    } else {
      setTitleError("");
    }
  };

  const validateTitle = () => {
    if (!title.trim()) {
      setTitleError("Blog title is required");
      return false;
    }
    if (!/^[a-zA-Z\s]+$/.test(title.trim())) {
      setTitleError("Only letters and spaces are allowed");
      return false;
    }
    setTitleError("");
    return true;
  };

  const updateGlobalQuillInstance = useCallback((quill) => {
    if (quill) {
      window.quillInstance = quill;
    }
  }, []);

  const handleEditorReady = (quill) => {
    try {
      quillRef.current = quill;
      let editor = null;

      if (quill.constructor?.name === 'Quill' || (typeof quill.getSelection === 'function' && typeof quill.getLength === 'function')) {
        editor = quill;
      } else if (quill.editor && typeof quill.editor.getSelection === 'function') {
        editor = quill.editor;
      } else if (typeof quill.getEditor === 'function') {
        const editorFromMethod = quill.getEditor();
        if (editorFromMethod && typeof editorFromMethod.getSelection === 'function') {
          editor = editorFromMethod;
        }
      } else if (quill.unprivilegedEditor && typeof quill.unprivilegedEditor.getSelection === 'function') {
        editor = quill.unprivilegedEditor;
      }

      if (editor) {
        updateGlobalQuillInstance(editor);
      }
      setEditorError(null);
    } catch (error) {
      console.error('Error initializing editor:', error);
      setEditorError('Failed to initialize editor');
    }
  };

  const handleError = (error) => {
    console.error('Editor error:', error);
    setEditorError('Editor encountered an error');
  };

  const imageHandler = () => {
    if (uploadingRef.current) return;

    const hasValidQuillRef = quillRef.current &&
      typeof quillRef.current.insertEmbed === 'function' &&
      typeof quillRef.current.getSelection === 'function';

    const hasValidWindowInstance = window.quillInstance &&
      typeof window.quillInstance.insertEmbed === 'function' &&
      typeof window.quillInstance.getSelection === 'function';

    if (!hasValidQuillRef && !hasValidWindowInstance) {
      const domEditor = document.querySelector('.ql-container .ql-editor');
      if (!domEditor) {
        alert('Editor not ready. Please wait for the editor to load completely.');
        return;
      }
    }

    uploadingRef.current = true;

    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");

    input.onchange = async () => {
      try {
        const file = input.files[0];
        if (file) {
          if (file.size > 5 * 1024 * 1024) {
            alert("Image size should be less than 5MB");
            return;
          }

          const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
          if (!allowedTypes.includes(file.type)) {
            alert("Please select a valid image file (JPEG, PNG, GIF, WEBP)");
            return;
          }

          const formData = new FormData();
          formData.append('image', file);

          try {
            const token = localStorage.getItem('adminToken');
            if (!token) {
              throw new Error('Authentication required - please login again');
            }

            const uploadResponse = await fetch(`${API_BASE_URL}/blog-images/upload-image`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              },
              body: formData
            });

            if (!uploadResponse.ok) {
              const errorData = await uploadResponse.json();
              throw new Error(errorData.message || 'Failed to upload image');
            }

            const result = await uploadResponse.json();
            const imageUrl = resolveApiImageUrl(result.data.url) || result.data.url;

            let quillInstance = null;
            if (quillRef.current &&
              typeof quillRef.current.insertEmbed === 'function' &&
              typeof quillRef.current.getSelection === 'function') {
              quillInstance = quillRef.current;
            } else if (window.quillInstance &&
              typeof window.quillInstance.insertEmbed === 'function' &&
              typeof window.quillInstance.getSelection === 'function') {
              quillInstance = window.quillInstance;
            }

            if (quillInstance) {
              const range = quillInstance.getSelection(true);
              const insertIndex = range ? range.index : quillInstance.getLength();
              quillInstance.insertEmbed(insertIndex, 'image', imageUrl);
              quillInstance.setSelection(insertIndex + 1);
            } else {
              const quillEditor = document.querySelector('.ql-container .ql-editor');
              if (quillEditor) {
                quillEditor.focus();
                const imgElement = document.createElement('img');
                imgElement.src = imageUrl;
                imgElement.style.cssText = 'max-width: 100%; height: auto; display: block; margin: 10px 0;';
                quillEditor.appendChild(imgElement);
              } else {
                throw new Error('No valid Quill instance found and DOM editor not available');
              }
            }
          } catch (error) {
            console.error("Error uploading image:", error);
            alert(`Failed to upload image: ${error.message}`);
          } finally {
            uploadingRef.current = false;
            input.remove();
          }
        } else {
          uploadingRef.current = false;
          input.remove();
        }
      } catch (error) {
        console.error('Error in image handler:', error);
        uploadingRef.current = false;
        input.remove();
      }
    };

    input.onabort = () => {
      uploadingRef.current = false;
      input.remove();
    };

    input.onclick = () => {
      input.onclick = null;
    };

    input.click();
  };

  const handleUpdate = async () => {
    if (!validateTitle()) return;

    if (!title.trim() || !category || !author.trim()) {
      alert("Please fill all required fields!");
      return;
    }

    try {
      const plainText = extractPlainText(editorContent);
      const blogData = {
        title: title.trim(),
        category,
        author: author.trim(),
        tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
        content: editorContent,
        description: buildExcerpt(plainText, 150),
      };

      const result = await apiPut(`/blogs/${id}`, blogData);

      if (result && result.success) {
        setShowSuccessPopup(true);
        setTimeout(() => setShowSuccessPopup(false), 2500);
        setTimeout(() => navigate("/admin/posted-blogs"), 2600);
      } else {
        alert(result?.data?.message || result?.message || 'Failed to update blog');
      }
    } catch (error) {
      console.error('Error updating blog:', error);
      alert('Error updating blog: ' + error.message);
    }
  };

  const handleDelete = async () => {
    try {
      const result = await apiDelete(`/blogs/${id}`);

      if (result && result.success) {
        setShowDeleteConfirm(false);
        setShowDeleteSuccess(true);
        setTimeout(() => setShowDeleteSuccess(false), 2500);
        setTimeout(() => navigate("/admin/posted-blogs"), 2600);
      } else {
        alert(result?.message || 'Failed to delete blog');
      }
    } catch (error) {
      console.error('Error deleting blog:', error);
      alert('Error deleting blog: ' + error.message);
    }
  };

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const result = await apiGet(`/blogs/${id}`);
        if (result && result.success && result.data && result.data.success) {
          const blog = result.data.data;
          setTitle(blog.title || "");
          setCategory(blog.category || "");
          setAuthor(blog.author || "");
          setTags(Array.isArray(blog.tags) ? blog.tags.join(", ") : "");
          setEditorContent(normalizeEditorImageSources(blog.content || ""));
        } else {
          alert(result?.data?.message || result?.message || "Failed to load blog");
        }
      } catch (error) {
        console.error("Error fetching blog:", error);
        alert("Error fetching blog: " + error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1 && node.classList && node.classList.contains('ql-editor')) {
            if (node.__quill) {
              updateGlobalQuillInstance(node.__quill);
            }
          }
        });
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    const interval = setInterval(() => {
      if (quillRef.current && typeof quillRef.current.getSelection === 'function') {
        clearInterval(interval);
      }
    }, 500);

    return () => {
      observer.disconnect();
      clearInterval(interval);
      uploadingRef.current = false;
    };
  }, [updateGlobalQuillInstance]);

  if (loading) {
    return (
      <div className="new-blog-wrapper">
        <h1 className="new-blog-heading">Edit Blog</h1>
        <div className="new-blog-section">
          <p style={{ color: "#AEB9E1", fontFamily: "Source Sans Pro" }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="new-blog-wrapper">
      <h1 className="new-blog-heading">Edit Blog</h1>

      <div className="new-blog-section">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Blog Title</label>
            <input
              type="text"
              placeholder="Add a blog title"
              className={`form-input ${titleError ? "error" : ""}`}
              value={title}
              onChange={handleTitleChange}
            />
            {titleError && (
              <span className="field-error" style={{ marginTop: "6px", display: "block" }}>
                {titleError}
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Choose a category</option>
              <option value="Web Development">Web Development</option>
              <option value="App Development">App Development</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="AI/ML Development">AI/ML Development</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Author</label>
            <input
              type="text"
              placeholder="Add an author name"
              className="form-input"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group full-width">
          <label className="form-label">Tags</label>
          <textarea
            className="form-textarea"
            placeholder="Write blog description..."
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          ></textarea>
        </div>

        <div className="tags-editor-divider"></div>

        <div className="editor-outer-container">
          <QuillProvider quillInstance={quillRef.current}>
            <CustomToolbar />
          </QuillProvider>
          {editorError ? (
            <div className="editor-error">
              <p>Error: {editorError}</p>
              <button onClick={() => setEditorError(null)}>Retry</button>
            </div>
          ) : (
            <ReactQuill
              ref={quillRef}
              value={editorContent}
              onChange={handleTextChange}
              onChangeSelection={(range, source, editor) => {
                if (range && typeof range.index !== 'undefined') {
                  // no-op
                }
              }}
              modules={{
                "toolbar": {
                  container: "#custom-toolbar",
                  handlers: {
                    pin: () => alert("Document pinned!"),
                    image: imageHandler,
                  },
                },
                "clipboard": {
                  matchVisual: false,
                },
                "keyboard": {
                  bindings: {
                    tab: {
                      key: 9,
                      handler: function() {
                        return true;
                      }
                    }
                  }
                }
              }}
              formats={[
                "font",
                "size",
                "bold",
                "italic",
                "underline",
                "strike",
                "color",
                "background",
                "list",
                "align",
                "script",
                "image",
              ]}
              placeholder="Start writing your blog here..."
              theme="snow"
              bounds={".blog-editor"}
              onFocus={() => {}}
              onBlur={() => {}}
              className="blog-editor"
              onError={handleError}
              onEditorReady={handleEditorReady}
            />
          )}
        </div>
        <div className="tags-editor-divider"></div>

        <div className="form-actions">
          <PostButton label="Update" onClick={handleUpdate} />
        </div>
      </div>

      {showSuccessPopup && (
        <Popup title="Success!" message="Blog updated successfully!" />
      )}

      {showDeleteConfirm && (
        <DeleteConfirmPopup
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
        />
      )}

      {showDeleteSuccess && (
        <DeletePopup title="Deleted!" message="Blog deleted successfully." />
      )}
    </div>
  );
}