import { Filter, Plus, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getUsers,
  deleteUser,
  toggleUserBlock,
} from "../../services/userService";
import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";

import "./Users.css";

const Users = () => {
  const navigate = useNavigate();

  const [search] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [popupMessage, setPopupMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  // LOAD USERS
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers();

      console.log("ADMIN USERS RESPONSE:", response);
      console.log("USERS ARRAY:", response.users);

      if (response.success) {
        setUsers(response.users);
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
  // SEARCH

  const filteredUsers = users.filter((user) => {
    const value = search.toLowerCase();

    return (
      user.name?.toLowerCase().includes(value) ||
      user.email?.toLowerCase().includes(value) ||
      user._id?.toLowerCase().includes(value)
    );
  });

  // GET INITIALS

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };
  const handleDeleteUser = async (id) => {
    try {
      await deleteUser(id);

      setPopupMessage("User deleted successfully.");
      setShowPopup(true);

      loadUsers();
    } catch (error) {
      setPopupMessage(
        error.response?.data?.message || "Failed to delete user.",
      );
      setShowPopup(true);
    }
  };
  const handleToggleBlock = async (user) => {
    try {
      const response = await toggleUserBlock(user._id);

      if (response.success) {
        setPopupMessage(response.message);
        setShowPopup(true);

        loadUsers();
      }
    } catch (error) {
      setPopupMessage(
        error.response?.data?.message || "Failed to update user status.",
      );

      setShowPopup(true);
    }
  };
  return (
    <div className="admin-users-page">
      {/* SIDEBAR */}
      <Sidebar />

      {/* NAVBAR */}
      <AdminNavbar />

      {/* MAIN CONTENT */}
      <main className="users-main">
        {/* HEADER */}
        <div className="users-header">
          <div>
            <h1>Users</h1>

            <p>Manage customer accounts, view activity, and update status.</p>
          </div>

          <div className="users-actions">
            <button className="user-action-btn filter-btn">
              <Filter size={12} />
              Filter
            </button>

            <button
              className="user-action-btn add-user-btn"
              onClick={() => navigate("/admin/users/add")}
            >
              <Plus size={12} />
              Add User
            </button>

            <button className="user-action-btn export-btn">
              <Download size={12} />
              Export
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="users-table-container">
          {loading ? (
            <div className="no-users">Loading users...</div>
          ) : error ? (
            <div className="no-users">{error}</div>
          ) : (
            <>
              <table className="users-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>CONTACT</th>
                    <th>SPENT</th>
                    <th>STATUS</th>
                    <th>JOINED</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      {/* USER */}
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {getInitials(user.name)}
                          </div>

                          <div className="user-name">
                            <strong>{user.name}</strong>

                            <span>ID: #{user._id}</span>
                          </div>
                        </div>
                      </td>

                      {/* CONTACT */}
                      <td>
                        <div className="contact-info">
                          <span>{user.email}</span>

                          <small>{user.contact || "No contact added"}</small>
                        </div>
                      </td>

                      {/* SPENT */}
                      <td>
                        <span className="spent-value">—</span>
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`user-status ${
                            user.isBlocked ? "blocked" : "active"
                          }`}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      {/* JOINED */}
                      <td>
                        <span className="joined-date">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "—"}
                        </span>
                      </td>

                      {/* ACTION */}
                      <td>
                        <div className="user-action-buttons">
                          <button
                            className="view-user-btn"
                            onClick={() => navigate(`/admin/users/${user._id}`)}
                          >
                            View Details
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

              {/* NO USERS */}
              {filteredUsers.length === 0 && (
                <div className="no-users">No users found.</div>
              )}
            </>
          )}

          {/* PAGINATION */}
          {!loading && !error && (
            <div className="users-pagination">
              <span>
                Showing 1 to {filteredUsers.length} of {users.length} results
              </span>

              <div className="pagination-buttons">
                <button>‹</button>

                <button className="pagination-active">1</button>

                <button>2</button>

                <button>3</button>

                <button>...</button>

                <button>›</button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* POPUP  */}
      {showPopup && (
        <div className="delete-popup-overlay">
          <div className="delete-popup">
            <div className="delete-popup-icon">✓</div>

            <h3>Success</h3>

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
