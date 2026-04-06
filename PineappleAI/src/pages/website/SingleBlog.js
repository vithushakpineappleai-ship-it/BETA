import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useMediaQuery } from "react-responsive";
import "../../styles/SingleBlog.css";

// =============================
// Assets
// =============================
import blogHero from "../../assets/images/Single-blog-1.png";
import authorIcon from "../../assets/icons/author.png";
import calendarIcon from "../../assets/icons/calendar.png";
import shareIcon from "../../assets/icons/share.png";
import tagUnderline from "../../assets/icons/tag-underline.png"; 
import arrowLeft from "../../assets/icons/arrow-left.png";
import arrowRight from "../../assets/icons/arrow-right.png";
import { API_BASE_URL } from "../../config/api";
import { resolveApiImageUrl } from "../../utils/imageUtils";

const extractFirstImageSrc = (html) => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

const removeFirstImageTag = (html) => {
  if (!html) return "";
  return html.replace(/<img[^>]*>/i, "");
};

const resolveImageUrl = (src) => {
  return resolveApiImageUrl(src);
};

// =============================
// Tag Cloud Data
// =============================
const tagsRow1 = ["Design", "Developing", "UI/UX", "SEO"];
const tagsRow2 = ["Writing", "Consulting", "Testing", "Cloud"];
const tagsRow3 = ["Career", "React", "Hosting", "Agile"];

const TagCloud = ({ blogTags }) => {
  // If blogTags are provided, use them; otherwise use the default rows
  const allRows = blogTags 
    ? [blogTags] 
    : [tagsRow1, tagsRow2, tagsRow3];

  return (
    <div className="tag-cloud">
      {/* Tag Heading */}
      <div className="tag-heading">
        Tag
        <img
          src={tagUnderline}
          alt="underline"
          className="tag-heading-underline"
        />
      </div>

      {/* Tag Rows */}
      {allRows.map((row, rowIndex) => (
        <div key={rowIndex} className={`tag-row row-${rowIndex + 1}`}>
          {row.map((tag, i) => (
            <div key={i} className="tag">
              {tag}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

// =============================
// Single Blog Page Component
// =============================
const SingleBlog = () => {
  const { id } = useParams();
  const [blogPost, setBlogPost] = useState(null);
  const [allBlogs, setAllBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMobile = useMediaQuery({ maxWidth: 767 });
  
  // Fallback blog post
  const fallbackBlogPost = {
    id: 1,
    title: "Design Principles",
    description: "Understanding the fundamental principles of good design that stand the test of time.",
    author: "S.Sanjeevan",
    date: "02 September 2025",
    category: "Web Design",
    tags: ["Design", "UI/UX"],
    content: "<h2>Introduction to Design Principles</h2><p>Understanding the fundamentals of web design is crucial for success in today's digital landscape. This comprehensive guide will walk you through the essential concepts and best practices.</p><h2>Key Principles and Methodologies</h2><p>Modern approaches to web design involve a combination of technical expertise and creative thinking. Our research shows that teams implementing these methodologies see up to 40% improvement in project outcomes.</p><h2>Implementation Strategies</h2><p>Successful adoption requires careful planning and execution. Start with small pilot projects and gradually scale your efforts based on measurable results and feedback.</p>",
    image: blogHero
  };
  
  useEffect(() => {
    const fetchBlogData = async () => {
      try {
        // Fetch the current blog post
        const blogResponse = await fetch(`${API_BASE_URL}/blogs/${id}`);
        
        if (!blogResponse.ok) {
          throw new Error('Blog post not found');
        }
        
        const blogData = await blogResponse.json();
        
        if (blogData.success && blogData.data) {
          // Format the current blog post
          const contentHtml = blogData.data.content || "";
          const contentCover = extractFirstImageSrc(contentHtml);
          const featuredImage = resolveImageUrl(blogData.data.featuredImage);
          const coverImage = featuredImage || resolveImageUrl(contentCover);
          const contentWithoutCover = removeFirstImageTag(contentHtml);

          const formattedBlog = {
            id: blogData.data._id,
            title: blogData.data.title,
            description: blogData.data.description,
            author: blogData.data.author,
            date: new Date(blogData.data.publishDate || blogData.data.createdAt).toLocaleDateString('en-GB', {
              day: "2-digit",
              month: "long",
              year: "numeric",
            }),
            category: blogData.data.category,
            tags: blogData.data.tags || [],
            content: contentWithoutCover,
            image: coverImage || blogHero
          };
          setBlogPost(formattedBlog);
        } else {
          throw new Error(blogData.message || 'Failed to fetch blog post');
        }
      } catch (err) {
        console.error('Error fetching blog post:', err);
        setError(err.message);
        setBlogPost(fallbackBlogPost);
      }
    };
    
    const fetchAllBlogs = async () => {
      try {
        // Fetch all published blogs for navigation
        const allBlogsResponse = await fetch(`${API_BASE_URL}/blog-data/frontend-data`);
        const allBlogsData = await allBlogsResponse.json();
        
        if (Array.isArray(allBlogsData)) {
          setAllBlogs(allBlogsData);
        } else {
          setAllBlogs([fallbackBlogPost]);
        }
      } catch (err) {
        console.error('Error fetching all blogs:', err);
        setAllBlogs([fallbackBlogPost]);
      } finally {
        setLoading(false);
      }
    };
    
    // Execute both fetches concurrently
    Promise.all([fetchBlogData(), fetchAllBlogs()]);
  }, [id]);

  if (loading) {
    return <div className="single-blog-page"><div className="loading">Loading blog post...</div></div>;
  }
  
  if (error) {
    return <div className="single-blog-page"><div className="error">Error: {error}</div></div>;
  }
  
  if (!blogPost) {
    return <div className="single-blog-page"><div className="error">Blog post not found</div></div>;
  }
  
  return (
    <div className="single-blog-page">
      {/* Blog Hero Section */}
      <div className="blog-hero">
        <img src={blogPost.image || blogHero} alt="Blog Hero" className="blog-hero-img" />
      </div>

      {/* Blog Content Section */}
      <div className="blog-content">
        <div className="blog-meta">
          <div className="blog-chip">{blogPost.category}</div>
          <div className="blog-author">
            <img src={authorIcon} alt="Author" className="author-icon" />
            <span className="author-name">{blogPost.author}</span>
          </div>
          <div className="blog-date">
            <img src={calendarIcon} alt="Date" className="date-icon" />
            <span className="date-text">{blogPost.date}</span>
          </div>
          <div className="blog-share">
            <img src={shareIcon} alt="Share" className="share-icon" />
          </div>
        </div>

        <h1 className="blog-title">{blogPost.title}</h1>

      </div>

      {/* Render the actual blog content */}
      <div className="blog-full-content" dangerouslySetInnerHTML={{ __html: blogPost.content }} />


      {/* Tag Cloud Section */}
      <TagCloud blogTags={blogPost.tags} />

      {/* Post Navigation / Slide Bar */}
      <div className="post-slide-bar">
        {/* Previous Post */}
        {allBlogs.length > 0 && blogPost && (
          <Link 
            to={`/single-blog/${allBlogs[allBlogs.findIndex(blog => blog.id === blogPost.id) - 1]?.id || allBlogs[allBlogs.length - 1].id}`} 
            className="prev-post"
            onClick={(e) => {
              if (allBlogs.length === 0 || !blogPost) e.preventDefault();
            }}
          >
            <div className="arrow-left">
              <img src={arrowLeft} alt="Previous" />
            </div>
            <div className="text">
              <div className="label">Previous Post</div>
              <div className="title">
                {allBlogs[allBlogs.findIndex(blog => blog.id === blogPost.id) - 1]?.title || allBlogs[allBlogs.length - 1]?.title || "Previous Article"}
              </div>
            </div>
          </Link>
        )}

        {/* Next Post */}
        {allBlogs.length > 0 && blogPost && (
          <Link 
            to={`/single-blog/${allBlogs[allBlogs.findIndex(blog => blog.id === blogPost.id) + 1]?.id || allBlogs[0].id}`} 
            className="next-post"
            onClick={(e) => {
              if (allBlogs.length === 0 || !blogPost) e.preventDefault();
            }}
          >
            <div className="text">
              <div className="label">Next Post</div>
              <div className="title">
                {allBlogs[allBlogs.findIndex(blog => blog.id === blogPost.id) + 1]?.title || allBlogs[0]?.title || "Next Article"}
              </div>
            </div>
            <div className="arrow-right">
              <img src={arrowRight} alt="Next" />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
};

export default SingleBlog;
