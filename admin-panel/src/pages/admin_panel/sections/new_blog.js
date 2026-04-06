import React, { useState, useEffect, useCallback } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "../../../styles/admin_panel/new_blog.css";
import "../../../styles/admin_panel/custom_toolbar.css";
import CustomToolbar, { QuillProvider } from "../../../components/admin_panel/CustomToolbar";
import PostButton from "../../../components/admin_panel/buttons/post_button";
import Popup from "../../../components/admin_panel/popups/success";           // ← added
import { apiPost } from '../../../services/api';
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

export default function NewBlog() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [author, setAuthor] = useState("");
  const [tags, setTags] = useState("");
  const [editorContent, setEditorContent] = useState("");
  const [editorError, setEditorError] = useState(null);
  const [titleError, setTitleError] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);           // ← added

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

  const quillRef = React.useRef(null);

  const updateGlobalQuillInstance = useCallback((quill) => {
    if (quill) {
      window.quillInstance = quill;
      console.log('Global quillInstance updated:', !!window.quillInstance);
    }
  }, []);

  const handleEditorReady = (quill) => {
    try {
      quillRef.current = quill;
      
      console.log('=== handleEditorReady called ===');
      console.log('Received quill object:', quill);
      console.log('Constructor:', quill.constructor?.name);
      console.log('Keys:', Object.keys(quill));
      
      let editor = null;
      
      if (quill.constructor?.name === 'Quill' || 
          (typeof quill.getSelection === 'function' && typeof quill.getLength === 'function')) {
        console.log('Direct Quill instance detected');
        editor = quill;
      }
      else if (quill.editor && typeof quill.editor.getSelection === 'function') {
        console.log('Found editor in editor property');
        editor = quill.editor;
      }
      else if (typeof quill.getEditor === 'function') {
        try {
          const editorFromMethod = quill.getEditor();
          console.log('Editor from getEditor():', editorFromMethod);
          if (editorFromMethod && typeof editorFromMethod.getSelection === 'function') {
            console.log('Using editor from getEditor() method');
            editor = editorFromMethod;
          }
        } catch (e) {
          console.error('Error calling getEditor():', e);
        }
      }
      else if (quill.unprivilegedEditor && typeof quill.unprivilegedEditor.getSelection === 'function') {
        console.log('Found editor in unprivilegedEditor property');
        editor = quill.unprivilegedEditor;
      }
      
      if (editor) {
        console.log('Successfully extracted Quill editor instance');
        updateGlobalQuillInstance(editor);
      } else {
        console.error('Could not extract valid Quill editor instance');
        console.error('Available properties:', Object.keys(quill));
      }
      
      setEditorError(null);
      console.log('=== Quill Editor Ready ===');
      console.log('Quill instance stored globally:', !!window.quillInstance);
      
    } catch (error) {
      console.error('Error initializing editor:', error);
      setEditorError('Failed to initialize editor');
    }
  };

  const handleError = (error) => {
    console.error('Editor error:', error);
    setEditorError('Editor encountered an error');
  };

  const uploadingRef = React.useRef(false);
  
  const imageHandler = () => {
    console.log('Image handler triggered');
    
    if (uploadingRef.current) {
      console.log('Upload already in progress, ignoring click');
      return;
    }
    
    const hasValidQuillRef = quillRef.current && 
                            typeof quillRef.current.insertEmbed === 'function' && 
                            typeof quillRef.current.getSelection === 'function';
    
    const hasValidWindowInstance = window.quillInstance && 
                                  typeof window.quillInstance.insertEmbed === 'function' && 
                                  typeof window.quillInstance.getSelection === 'function';
    
    if (!hasValidQuillRef && !hasValidWindowInstance) {
      const domEditor = document.querySelector('.ql-container .ql-editor');
      if (!domEditor) {
        console.log('No Quill instance available and no DOM editor found');
        alert('Editor not ready. Please wait for the editor to load completely.');
        return;
      }
      console.log('No Quill instance but DOM editor found, will use DOM manipulation');
    } else {
      console.log('Valid Quill instance found:', hasValidQuillRef ? 'quillRef' : 'window.quillInstance');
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
            console.log('Image uploaded successfully:', result);
            
            const imageUrl = resolveApiImageUrl(result.data.url) || result.data.url;
            
            let quillInstance = null;
            let useRef = false;
            
            if (quillRef.current && 
                typeof quillRef.current.insertEmbed === 'function' && 
                typeof quillRef.current.getSelection === 'function') {
              quillInstance = quillRef.current;
              useRef = true;
              console.log('Using quillRef.current as Quill instance');
            } 
            else if (window.quillInstance && 
                     typeof window.quillInstance.insertEmbed === 'function' && 
                     typeof window.quillInstance.getSelection === 'function') {
              quillInstance = window.quillInstance;
              console.log('Using window.quillInstance as Quill instance');
            }
            
            if (quillInstance) {
              const range = quillInstance.getSelection(true);
              console.log('Current selection:', range);
              
              const insertIndex = range ? range.index : quillInstance.getLength();
              console.log('Insert index:', insertIndex);
              
              quillInstance.insertEmbed(insertIndex, 'image', imageUrl);
              quillInstance.setSelection(insertIndex + 1);
              
              console.log(`Image inserted successfully using ${useRef ? 'quillRef' : 'window.quillInstance'}`);
            } else {
              console.log('Falling back to DOM manipulation');
              const quillEditor = document.querySelector('.ql-container .ql-editor');
              if (quillEditor) {
                quillEditor.focus();
                const imgElement = document.createElement('img');
                imgElement.src = imageUrl;
                imgElement.style.cssText = 'max-width: 100%; height: auto; display: block; margin: 10px 0;';
                quillEditor.appendChild(imgElement);
                console.log('Image inserted using DOM manipulation');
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

  const handlePost = async () => {
    if (!validateTitle()) {
      return;
    }

    if (!title || !category || !author) {
      alert("Please fill all required fields!");
      return;
    }

    try {
      const plainText = extractPlainText(editorContent);
      const blogData = {
        title: title.trim(),
        category,
        author,
        tags: tags.split(',').map(tag => tag.trim()),
        content: editorContent,
        description: buildExcerpt(plainText, 150),
      };

      const result = await apiPost('/blogs', blogData);

      if (result && result.success) {
        setShowSuccessPopup(true);
        setTimeout(() => setShowSuccessPopup(false), 2500);

        // Reset form
        setTitle("");
        setCategory("");
        setAuthor("");
        setTags("");
        setEditorContent("");
        setTitleError("");
      } else {
        alert(result?.data?.message || result?.message || 'Failed to save blog');
      }
    } catch (error) {
      console.error('Error saving blog:', error);
      alert('Error saving blog: ' + error.message);
    }
  };

  useEffect(() => {
    console.log('NewBlog component mounted');
    console.log('Initial quillInstance:', !!window.quillInstance);
    console.log('Initial quillRef.current:', !!quillRef.current);
    
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1 && node.classList && node.classList.contains('ql-editor')) {
            console.log('Quill editor node detected in DOM');
            if (node.__quill) {
              updateGlobalQuillInstance(node.__quill);
              console.log('Updated global quillInstance with editor quill instance');
            }
          }
        });
      });
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    
    const interval = setInterval(() => {
      if (quillRef.current && typeof quillRef.current.getSelection === 'function') {
        console.log('quillRef is now ready and valid');
        clearInterval(interval);
      }
    }, 500);
    
    return () => {
      console.log('NewBlog component unmounting');
      observer.disconnect();
      clearInterval(interval);
      uploadingRef.current = false;
      console.log('Component cleanup completed');
    };
  }, [updateGlobalQuillInstance]);

  return (
    <div className="new-blog-wrapper">
      <h1 className="new-blog-heading">New Blog</h1>

      <div className="new-blog-section">
        {/* First Row */}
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

        {/* Tags */}
        <div className="form-group full-width">
          <label className="form-label">Tags</label>
          <textarea
            className="form-textarea"
            placeholder="Write blog description..."
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          ></textarea>
        </div>

        {/* Divider */}
        <div className="tags-editor-divider"></div>

        {/* Editor */}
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
                  // Selection is valid
                }
              }}
              modules={{
                toolbar: {
                  container: "#custom-toolbar",
                  handlers: {
                    pin: () => alert("Document pinned!"),
                    image: imageHandler,
                  },
                },
                clipboard: {
                  matchVisual: false,
                },
                keyboard: {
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
              onFocus={() => console.log('Editor focused')}
              onBlur={() => console.log('Editor blurred')}
              className="blog-editor"
              onError={handleError}
              onEditorReady={handleEditorReady}
            />
          )}
        </div>

        <div className="tags-editor-divider"></div>

        {/* Post Button */}
        <div className="form-actions">
          <PostButton onClick={handlePost} />
        </div>
      </div>

      {/* Success popup */}
      {showSuccessPopup && (
        <Popup 
          title="Success!" 
          message="Blog saved successfully!"
        />
      )}
    </div>
  );
}