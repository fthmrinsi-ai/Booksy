import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
  getUsers,
  deleteUser,
  toggleUserBlock,
} from "../../services/userService";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";

import "./Users.css";

const ITEMS_PER_PAGE = 10;

const Users = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupTitle, setPopupTitle] = useState("Success");
  const [popupIsError, setPopupIsError] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers();

      if (response.success) {
        setUsers(response.users || []);
      } else {
        setError(response.message || "Unable to load users");
      }
    } catch (error) {
      console.error("Load users error:", error);
      setError(error.response?.data?.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return users;

    return users.filter((user) => {
      return (
        user.name?.toLowerCase().includes(value) ||
        user.email?.toLowerCase().includes(value) ||
        user._id?.toLowerCase().includes(value)
      );
    });
  }, [users, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / ITEMS_PER_PAGE),
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentUsers = filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const firstItem = filteredUsers.length === 0 ? 0 : startIndex + 1;

  const lastItem = Math.min(startIndex + ITEMS_PER_PAGE, filteredUsers.length);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);

    return pages;
  };

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const showMessage = (message, isError = false) => {
    setPopupMessage(message);
    setPopupIsError(isError);
    setPopupTitle(isError ? "Error" : "Success");
    setShowPopup(true);
  };

  const handleDeleteUser = async (id) => {
    try {
      const response = await deleteUser(id);

      if (response?.success === false) {
        throw new Error(response.message || "Failed to delete user.");
      }

      await loadUsers();
      showMessage("User deleted successfully.");
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete user.",
        true,
      );
    }
  };

  const handleToggleBlock = async (user) => {
    try {
      const response = await toggleUserBlock(user._id);

      if (response.success) {
        await loadUsers();
        showMessage(response.message || "User status updated successfully.");
      } else {
        showMessage(response.message || "Unable to update user status.", true);
      }
    } catch (error) {
      showMessage(
        error.response?.data?.message || "Failed to update user status.",
        true,
      );
    }
  };

  const getExportData = () => {
    return filteredUsers.map((user) => ({
      "User ID": user._id || "",
      "Customer Name": user.name || "",
      Email: user.email || "",
      Contact: user.contact || "Not provided",
      Status: user.isBlocked ? "Blocked" : "Active",
      "Joined Date": user.createdAt
        ? new Date(user.createdAt).toLocaleDateString()
        : "",
    }));
  };

  const exportExcel = () => {
    const data = getExportData();

    if (!data.length) {
      showMessage("There are no users to export.", true);
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    XLSX.writeFile(workbook, "Booksy_Users.xlsx");

    setShowExportMenu(false);
  };

  const exportCSV = () => {
    const data = getExportData();

    if (!data.length) {
      showMessage("There are no users to export.", true);
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Booksy_Users.csv";
    link.click();

    URL.revokeObjectURL(url);
    setShowExportMenu(false);
  };

  const exportPDF = () => {
    const data = getExportData();

    if (!data.length) {
      showMessage("There are no users to export.", true);
      return;
    }

    const doc = new jsPDF("landscape");

    doc.setFontSize(18);
    doc.setTextColor(0, 59, 47);
    doc.text("Booksy - Users Report", 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Total Users: ${data.length}`, 14, 26);

    autoTable(doc, {
      startY: 33,
      head: [Object.keys(data[0])],
      body: data.map((user) => Object.values(user)),
      theme: "grid",
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [0, 59, 47],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [245, 248, 245],
      },
    });

    doc.save("Booksy_Users.pdf");
    setShowExportMenu(false);
  };

  return (
    <div className="admin-users-page">
      <Sidebar />
      <AdminNavbar />

      <main className="users-main">
        <div className="users-header">
          <div>
            <h1>Users</h1>
            <p>Manage customer accounts, view activity, and update status.</p>
          </div>

          <div className="users-actions">
            <div className="users-export">
              <button
                className="user-action-btn export-btn"
                onClick={() => setShowExportMenu((prev) => !prev)}
              >
                <Download size={15} />
                Export
                <ChevronDown size={14} />
              </button>

              {showExportMenu && (
                <div className="users-export-menu">
                  <button onClick={exportExcel}>
                    <FileSpreadsheet size={16} />
                    Export Excel
                  </button>

                  <button onClick={exportCSV}>
                    <FileText size={16} />
                    Export CSV
                  </button>

                  <button onClick={exportPDF}>
                    <FileText size={16} />
                    Export PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="users-error">
            {error}
            <button onClick={loadUsers}>Retry</button>
          </div>
        )}

        <div className="users-table-card">
          <div className="users-toolbar">
            <div>
              <h2>All Users</h2>
              <p>{filteredUsers.length} registered users</p>
            </div>

            <div className="users-search-wrapper">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="users-table-container">
            {loading ? (
              <div className="no-users">Loading users...</div>
            ) : error ? (
              <div className="no-users">Unable to display users.</div>
            ) : (
              <table className="users-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>CONTACT</th>
                    <th>STATUS</th>
                    <th>JOINED</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {currentUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {getInitials(user.name)}
                          </div>

                          <div className="user-name">
                            <strong>{user.name || "Unnamed User"}</strong>
                            <span>ID: #{user._id}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="contact-info">
                          <span>{user.email || "No email"}</span>
                          <small>{user.contact || "No contact added"}</small>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`user-status ${
                            user.isBlocked ? "blocked" : "active"
                          }`}
                        >
                          <span className="status-dot"></span>
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td>
                        <span className="joined-date">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </td>

                      <td>
                        <div className="user-action-buttons">
                          <button
                            className="view-user-btn"
                            onClick={() => navigate(`/admin/users/${user._id}`)}
                          >
                            View
                          </button>

                          <button
                            type="button"
                            className={
                              user.isBlocked
                                ? "unblock-user-btn"
                                : "block-user-btn"
                            }
                            onClick={() => handleToggleBlock(user)}
                          >
                            {user.isBlocked ? "Unblock" : "Block"}
                          </button>

                          <button
                            className="delete-user-btn"
                            onClick={() => handleDeleteUser(user._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {!loading && !error && filteredUsers.length === 0 && (
              <div className="no-users">
                {search ? "No matching users found." : "No users found."}
              </div>
            )}
          </div>

          {!loading && !error && filteredUsers.length > 0 && (
            <div className="users-pagination">
              <span>
                Showing {firstItem} to {lastItem} of {filteredUsers.length}{" "}
                users
              </span>

              <div className="pagination-buttons">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                >
                  ‹
                </button>

                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span className="pagination-dots" key={`dots-${index}`}>
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      className={
                        currentPage === page ? "pagination-active" : ""
                      }
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showPopup && (
        <div
          className="delete-popup-overlay"
          onClick={() => setShowPopup(false)}
        >
          <div
            className={`delete-popup ${popupIsError ? "error-popup" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-popup-icon">{popupIsError ? "!" : "✓"}</div>

            <h3>{popupTitle}</h3>
            <p>{popupMessage}</p>

            <button type="button" onClick={() => setShowPopup(false)}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
