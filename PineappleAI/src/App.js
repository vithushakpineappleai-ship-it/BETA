import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import Chatbot from "./components/Chatbot";
import ScrollToTop from "./components/ScrollToTop"; 
import { DEPLOYMENT_INFO } from "./version";

import Home from "./pages/website/Home";
import About from "./pages/website/About";
import Services from "./pages/website/Services";
import Products from "./pages/website/Products";
import Blogs from "./pages/website/Blogs";
import SingleBlog from "./pages/website/SingleBlog"; 
import Contact from "./pages/website/Contact";
import Careers from "./pages/website/Careers";
import CareerView from "./pages/website/CareerView";

import "./styles/global.css";

function App() {
  useEffect(() => {
    console.info("[PAI Website Build]", {
      version: DEPLOYMENT_INFO.version,
      buildDate: DEPLOYMENT_INFO.buildDate,
      environment: DEPLOYMENT_INFO.environment,
      apiOrigin: DEPLOYMENT_INFO.apiOrigin,
      path: window.location.pathname
    });
  }, []);

  return (
    <Router>
      <Header />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/products" element={<Products />} />
        <Route path="/blogs" element={<Blogs />} />
        {/* ✅ Add dynamic route for SingleBlog */}
        <Route path="/single-blog/:id" element={<SingleBlog />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/careers/:jobId" element={<CareerView />} />
      </Routes>
      <Footer />
      <BackToTop />
      <Chatbot/>
    </Router>
  );
}

export default App;
