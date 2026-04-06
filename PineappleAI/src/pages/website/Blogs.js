import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import "../../styles/Blogs.css";

// Import icons
import searchIcon from "../../assets/icons/B-search.png";
import userIcon from "../../assets/icons/user.png";
import calendarIcon from "../../assets/icons/calendar.png";
import arrowRight from "../../assets/icons/arrow.png";
import arrowCircle from "../../assets/icons/C-arow.png";
import prevIcon from "../../assets/icons/pre-page.png";
import nextIcon from "../../assets/icons/next-page.png";

// Import sample images
import blogImg from "../../assets/images/blog-img1.png";
import blogimg2 from "../../assets/images/blog-img2.png";
import blogimg3 from "../../assets/images/blog-img3.png";

// Import post images
import postImg1 from "../../assets/images/post-img1.png";
import postImg2 from "../../assets/images/post-img2.png";
import postImg3 from "../../assets/images/post-img3.png";
import postImg4 from "../../assets/images/post-img4.png";
import postImg5 from "../../assets/images/post-img5.png";
import postImg6 from "../../assets/images/post-img6.png";
import { API_BASE_URL } from "../../config/api";
import { resolveApiImageUrl } from "../../utils/imageUtils";

// Fallback blog data
const fallbackBlogData = [
  {
    id: 1,
    title: "Design Principles",
    description: "Understanding the fundamental principles of good design that stand the test of time.",
    author: "S.Sanjeevan",
    date: "02 September 2025",
    category: "Web Design",
    tags: ["Design", "UI/UX"],
    image: blogImg
  },
  {
    id: 2,
    title: "UI/UX Best Practices",
    description: "Exploring the latest best practices in user interface and user experience design.",
    author: "A.Jathu",
    date: "05 September 2025",
    category: "UI/UX",
    tags: ["UI", "UX"],
    image: blogimg2
  }
];

const recentPosts = [
  { id: 1, img: postImg1, title: "The Rise of AI in Web Development" },
  { id: 2, img: postImg2, title: "Sustainable Tech Practices for 2025" },
  { id: 3, img: postImg3, title: "Building Accessible Digital Experiences" },
  { id: 4, img: postImg4, title: "Cloud Migration Best Practices" },
  { id: 5, img: postImg5, title: "Future of Remote Work Technologies" },
  { id: 6, img: postImg6, title: "Cybersecurity Trends to Watch" },
];

const categories = [
  "Web Design",
  "App Development",
  "Cloud Computing",
  "Artificial Intelligence",
  "Cybersecurity",
  "Digital Marketing",
  "Career Development",
];

const tags = [
  "Design",
  "Developing",
  "UI/UX",
  "SEO",
  "Writing",
  "Consulting",
  "Testing",
  "Cloud",
  "Career",
  "React",
  "Hosting",
  "Agile",
];

const stripHtml = (html) => {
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

const extractFirstImageSrc = (html) => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

const resolveImageUrl = (src) => {
  return resolveApiImageUrl(src);
};

const Blogs = () => {
  const [keyword, setKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [blogData, setBlogData] = useState(fallbackBlogData);
  const [loading, setLoading] = useState(true);
  const blogsPerPage = 6;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/blog-data/frontend-data`);
        const data = await response.json();
        
        if (Array.isArray(data)) {
          // Format the data to match frontend expectations
          const formattedBlogs = data.map(blog => {
            const plainText = stripHtml(blog.description || blog.content || "");
            const contentImage = extractFirstImageSrc(blog.content || "");
            const apiImage = blog.image && blog.image !== "/path/to/default/blog-image.jpg" ? blog.image : null;
            const coverImage = resolveImageUrl(apiImage || contentImage);
            return {
            id: blog.id || blog._id,
            title: blog.title,
            description: buildExcerpt(plainText, 150),
            author: blog.author,
            date: blog.date,
            category: blog.category,
            tags: blog.tags || [],
            image: coverImage || blogImg
            };
          });
          setBlogData(formattedBlogs);
        }
      } catch (error) {
        console.error('Error fetching blogs:', error);
        // Use fallback data if API fails
        setBlogData(fallbackBlogData);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    let filtered = blogData;
    
    if (q) {
      filtered = blogData.filter((blog) => {
        const inTitle = blog.title.toLowerCase().includes(q);
        const inDesc = blog.description.toLowerCase().includes(q);
        const inAuthor = blog.author.toLowerCase().includes(q);
        const inTags = blog.tags.some((tag) => tag.toLowerCase().includes(q));
        return inTitle || inDesc || inAuthor || inTags;
      });
    }
    
    return filtered;
  }, [keyword, blogData]);
  
  // Calculate pagination
  const indexOfLastBlog = currentPage * blogsPerPage;
  const indexOfFirstBlog = indexOfLastBlog - blogsPerPage;
  const currentBlogs = filteredBlogs.slice(indexOfFirstBlog, indexOfLastBlog);
  const totalPages = Math.ceil(filteredBlogs.length / blogsPerPage);

  return (
    <div className="blogs-page">
      {/* Header */}
      <div className="blogs-header">
        <h1>Explore Our Blogs</h1>
        <p>Explore our stories, tips & knowledge hub</p>
      </div>

      <div className="blogs-container">
        {/* Left Blogs */}
        <div className="blogs-left">
          <div className="blog-grid">
            {loading ? (
              <p className="loading">Loading blog posts...</p>
            ) : currentBlogs.length === 0 ? (
              <p className="no-results">No posts found for "{keyword}"</p>
            ) : (
              currentBlogs.map((blog) => (
                <div key={blog.id} className="blog-card">
                  <div className="blog-img-wrapper">
                    <img src={blog.image} alt={blog.title} />
                    <button className="blog-category">{blog.category}</button>
                  </div>
                  <div className="blog-content">
                    <div className="blog-meta">
                      <div className="meta-author">
                        <img src={userIcon} alt="author" />
                        <span>{blog.author}</span>
                      </div>
                      <div className="meta-date">
                        <img src={calendarIcon} alt="date" />
                        <span>{blog.date}</span>
                      </div>
                    </div>
                    <h3 className="blog-title">{blog.title}</h3>
                    <p className="blog-description">{blog.description}</p>
                    <div className="blog-tags1">
                      {blog.tags.map((tag, idx) => (
                        <button key={idx} className="tag1">
                          {tag}
                        </button>
                      ))}
                    </div>
                    <Link to={`/single-blog/${blog.id}`} className="explore-link">
                      <span>Explore Article</span>
                      <img src={arrowRight} alt="arrow" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          <div className="pagination">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <img src={prevIcon} alt="Prev" />
            </button>
            
            {/* Generate page buttons */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button 
                key={page}
                onClick={() => setCurrentPage(page)}
                className={currentPage === page ? 'active' : ''}
              >
                {page}
              </button>
            ))}
            
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              <img src={nextIcon} alt="Next" />
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="blogs-right">
          {/* Search Box */}
          <div className="search-box">
            <input
              type="text"
              placeholder="Keyword"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
            />
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                // Filtering happens through the keyword state which triggers useMemo
                // This button is mainly for UX - users expect a search button to work
              }}
            >
              <img src={searchIcon} alt="search" />
            </button>
          </div>

          {/* Categories */}
          <div className="categories">
            <h2>Category</h2>
            <div className="process-underline1">
              <span className="line-lg1"></span>
              <span className="line-sm1"></span>
            </div>
            {categories.map((cat, idx) => (
              <button key={idx} className="category-btn">
                <img src={arrowCircle} alt="arrow" />
                {cat}
              </button>
            ))}
          </div>

          {/* Recent Posts */}
          <div className="recent-posts">
            <h2>Recent Post</h2>
            <div className="process-underline2">
              <span className="line-lg2"></span>
              <span className="line-sm2"></span>
            </div>
            {recentPosts.map((post) => (
              <button key={post.id} className="recent-post-card">
                <img src={post.img} alt={post.title} />
                <p>{post.title}</p>
              </button>
            ))}
          </div>

          {/* Tags */}
          <div className="tags-section">
            <h2>Tags</h2>
            <div className="process-underline3">
              <span className="line-lg3"></span>
              <span className="line-sm3"></span>
            </div>
            <div className="tags-grid">
              {tags.map((tag, idx) => (
                <button key={idx} className="tag-btn">
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blogs;
