import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import Sidebar from "./components/admin_panel/sidebar";
import AdminHeader from "./components/admin_panel/admin_header";
import ProtectedRoute from "./components/admin_panel/ProtectedRoute";
import { DEPLOYMENT_INFO } from "./version";

// Auth
import SignIn from "./pages/admin_panel/auth/signin";

// Sections
import ProductSelection from "./pages/admin_panel/sections/product_selection";
import ClientReview from "./pages/admin_panel/sections/client_review";
import Team from "./pages/admin_panel/sections/team";
import MainServices from "./pages/admin_panel/sections/main_services";
import TechStack from "./pages/admin_panel/sections/tech_stack";
import Industry from "./pages/admin_panel/sections/industry";
import CompanyProjects from "./pages/admin_panel/sections/company_projects";
import ClientsProjects from "./pages/admin_panel/sections/clients_projects";
import NewBlog from "./pages/admin_panel/sections/new_blog";
import EditBlog from "./pages/admin_panel/sections/edit_blog";
import PostedBlogs from "./pages/admin_panel/sections/posted_blogs";
import Contact from "./pages/admin_panel/sections/contact";
import NewJobs from "./pages/admin_panel/sections/new_jobs";
import PostedJobs from "./pages/admin_panel/sections/posted_jobs";
import Applications from "./pages/admin_panel/sections/applications";

import "./index.css";

export default function AdminApp() {
  // Sidebar ref allows header to control sidebar
  const sidebarRef = useRef();

  useEffect(() => {
    console.info("[Admin Panel Build]", {
      version: DEPLOYMENT_INFO.version,
      buildDate: DEPLOYMENT_INFO.buildDate,
      environment: DEPLOYMENT_INFO.environment,
      apiOrigin: DEPLOYMENT_INFO.apiOrigin,
      path: window.location.pathname
    });
  }, []);

  const toggleSidebar = () => {
    if (sidebarRef.current) sidebarRef.current.toggleSidebar();
  };

  return (
    <Router>
      <Routes>
        {/* Sign-in route without sidebar and header - redirect authenticated users */}
        <Route path="/admin/signin" element={<SignIn />} />
        <Route path="/admin/login" element={<SignIn />} />
        <Route path="/admin" element={<Navigate to="/admin/team" replace />} />

        {/* Other routes with sidebar and header */}
        <Route
          path="/admin/*"
          element={
            <div className="admin-layout">
              <Sidebar ref={sidebarRef} />
              <div className="admin-main">
                <AdminHeader onToggleSidebar={toggleSidebar} />
                <Routes>
                  <Route path="product-selection" element={<ProtectedRoute><ProductSelection /></ProtectedRoute>} />
                  <Route path="client-review" element={<ProtectedRoute><ClientReview /></ProtectedRoute>} />
                  <Route path="team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
                  <Route path="main-services" element={<ProtectedRoute><MainServices /></ProtectedRoute>} />
                  <Route path="tech-stack" element={<ProtectedRoute><TechStack /></ProtectedRoute>} />
                  <Route path="industry" element={<ProtectedRoute><Industry /></ProtectedRoute>} />
                  <Route path="company-projects" element={<ProtectedRoute><CompanyProjects /></ProtectedRoute>} />
                  <Route path="clients-projects" element={<ProtectedRoute><ClientsProjects /></ProtectedRoute>} />
                  <Route path="new-blog" element={<ProtectedRoute><NewBlog /></ProtectedRoute>} />
                  <Route path="edit-blog/:id" element={<ProtectedRoute><EditBlog /></ProtectedRoute>} />
                  <Route path="posted-blogs" element={<ProtectedRoute><PostedBlogs /></ProtectedRoute>} />
                  <Route path="contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
                  <Route path="new-jobs" element={<ProtectedRoute><NewJobs /></ProtectedRoute>} />
                  <Route path="posted-jobs" element={<ProtectedRoute><PostedJobs /></ProtectedRoute>} />
                  <Route path="applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
                  {/* Redirect root /admin to team if authenticated, otherwise to signin */}
                  <Route path="/" element={<ProtectedRoute><Navigate to="/admin/team" replace /></ProtectedRoute>} />
                </Routes>
              </div>
            </div>
          }
        />
        {/* Redirect any unmatched route to signin */}
        <Route path="*" element={<Navigate to="/admin/signin" replace />} />
      </Routes>
    </Router>
  );
}
