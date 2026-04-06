import React, { useState, useEffect } from "react";
import "../../../styles/admin_panel/contact.css";
import Pagination from "../../../components/admin_panel/pagination";
import { apiGet, apiDelete } from '../../../services/api';

// Arrow icon for sorting (up/down)
import sortIcon from "../../../assets/icons/sort_arrows.png";

// Action icons (Vector + Frame)
import editIcon from "../../../assets/icons/Frame.png";
import deleteIcon from "../../../assets/icons/Vector.png";

export default function Contact() {
  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // State for contacts and loading
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch contacts from API
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const response = await apiGet('/contacts');
        
        console.log('API Response:', response); // Debug: log the response structure
        
        if (response && response.success) {
          // Extract contacts array from the deeply nested response data structure
          // Response structure: response.data.data.contacts
          const contactsArray = response.data?.data?.contacts || response.data?.contacts || [];
          console.log("Extracted contacts:", contactsArray);
          console.log("Full data structure:", response.data);
          setContacts(Array.isArray(contactsArray) ? contactsArray : []);
        } else {
          console.error('Error fetching contacts:', response?.data?.message || 'Unknown error');
          setError(response?.data?.message || 'Failed to fetch contacts');
        }
      } catch (err) {
        console.error('Error fetching contacts:', err);
        setError(err.message || 'Failed to fetch contacts');
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  // Pagination logic
  const totalContacts = contacts.length;
  const paginatedContacts = contacts.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Handlers for pagination
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleRowsPerPageChange = (newRowsPerPage) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1); // Reset to first page when rows per page changes
  };

  // Delete handler
  const handleDelete = async (id) => {
    try {
      const response = await apiDelete(`/contacts/${id}`);
      
      if (response && response.success) {
        // Remove the deleted contact from state
        setContacts(contacts.filter(contact => contact._id !== id));
        // Adjust current page if necessary
        const newTotalPages = Math.max(1, Math.ceil((contacts.length - 1) / rowsPerPage));
        if (currentPage > newTotalPages) {
          setCurrentPage(newTotalPages);
        }
      } else {
        console.error('Delete failed:', response?.data?.message || 'Unknown error');
        alert(`Delete failed: ${response?.data?.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error deleting contact:', err);
      alert(`Error deleting contact: ${err.message}`);
    }
  };

  // Columns
  const columns = ["Name", "Email", "Phone Number", "Services", "Message", "Action"];

  if (loading) {
    return (
      <div className="contact-wrapper">
        <h1 className="contact-page-heading">Contact</h1>
        <div className="loading-container">
          <p>Loading contacts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="contact-wrapper">
        <h1 className="contact-page-heading">Contact</h1>
        <div className="error-container">
          <p>Error: {error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-wrapper">
      {/* Page heading */}
      <h1 className="contact-page-heading">Contact</h1>

      <div className="contact-section">
        <div className="contact-header-wrapper">
          <h2 className="contact-header">All Contacts ({totalContacts})</h2>
          <div className="contact-counter">
            {(currentPage - 1) * rowsPerPage + 1} -{" "}
            {Math.min(currentPage * rowsPerPage, totalContacts)} of {totalContacts}
          </div>
        </div>

        {/* Table headers */}
        <div className="contact-row header-row">
          {columns.map((col) => (
            <div key={col} className="contact-column">
              <span>{col}</span>
              {col !== "Action" && (
                <img src={sortIcon} alt="Sort" className="column-icon" />
              )}
            </div>
          ))}
        </div>

        {/* Render paginated rows dynamically */}
        {paginatedContacts.length > 0 ? (
          paginatedContacts.map((contact, index) => (
            <div
              className={`contact-row ${index % 2 === 0 ? "alt-row" : ""}`}
              key={contact._id || contact.email} // Use _id if available, fallback to email
            >
              <div className="contact-column">{contact.name}</div>
              <div className="contact-column">{contact.email}</div>
              <div className="contact-column">{contact.mobileNumber || 'N/A'}</div>
              <div className="contact-column">{contact.serviceSelected || 'N/A'}</div>
              <div className="contact-column">{contact.message}</div>
              <div className="contact-column contact-actions">
                <button className="icon-btn" title="Edit">
                  <img src={editIcon} alt="Edit" />
                </button>
                <button
                  className="icon-btn"
                  title="Delete"
                  onClick={() => handleDelete(contact._id)}
                >
                  <img src={deleteIcon} alt="Delete" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="contact-row">
            <div className="contact-column" colSpan={columns.length}>
              No contacts found.
            </div>
          </div>
        )}
      </div>

      {/* Pagination Component */}
      <Pagination
        currentPage={currentPage}
        total={totalContacts}
        rowsPerPage={rowsPerPage}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 25, 50]}
        showRowsPerPage={true}
        showArrows={true}
        className="contact-pagination"
      />
    </div>
  );
}