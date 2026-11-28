import { useEffect, useState } from "react";
import axios from "axios";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import "./Dashboard.css";
import { Download, ChevronDown, FileSpreadsheet, FileText } from "lucide-react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const API_URL = "http://localhost:5000/api/admin/dashboard";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const formatShortDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const getStatusClass = (status) => {
  const value = (status || "").toLowerCase();

  if (value === "delivered") return "delivered";
  if (value === "shipped" || value === "out for delivery") return "shipped";
  if (value === "pending") return "pending";
  if (value === "cancelled") return "cancelled";

  return "processing";
};

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("adminToken");

        const response = await axios.get(API_URL, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!response.data.success) {
          throw new Error(response.data.message || "Unable to load dashboard");
        }

        setDashboard(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = dashboard?.stats || {};
  const recentOrders = dashboard?.recentOrders || [];
  const topSellingBooks = dashboard?.topSellingBooks || [];
  const lowStockBooks = dashboard?.lowStockBooks || [];
  const recentUsers = dashboard?.recentUsers || [];
  const exportSummary = [
    { Metric: "Total Revenue", Value: Number(stats.totalRevenue || 0) },
    { Metric: "Total Orders", Value: Number(stats.totalOrders || 0) },
    { Metric: "Total Customers", Value: Number(stats.totalCustomers || 0) },
    { Metric: "Total Books", Value: Number(stats.totalBooks || 0) },
  ];

  const exportOrders = recentOrders.map((order) => ({
    "Order ID": order.orderId || order._id || "",
    Customer: order.customer || "Customer",
    Books: order.products || "No book details",
    Amount: Number(order.total || 0),
    Status: order.status || "Pending",
    "Order Date": order.createdAt
      ? new Date(order.createdAt).toLocaleString("en-IN")
      : "",
  }));

  const exportUsers = recentUsers.map((user) => ({
    Name: user.name || "Unknown User",
    Email: user.email || "",
    "Registration Date": user.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-IN")
      : "",
  }));

  const exportTopBooks = topSellingBooks.map((book) => ({
    "Book Title": book.title || "",
    "Quantity Sold": Number(book.quantitySold || 0),
    "Sales Percentage": Number(book.percentage || 0),
  }));

  const exportLowStock = lowStockBooks.map((book) => ({
    "Book Title": book.title || "",
    ISBN: book.isbn || "",
    Author: book.author || "",
    "Stock Quantity": Number(book.stockQuantity || 0),
  }));

  const handleExport = (format) => {
    const fileName = `Booksy_Dashboard_Report_${new Date()
      .toISOString()
      .slice(0, 10)}`;

    if (format === "excel") {
      const workbook = XLSX.utils.book_new();

      const sheets = [
        ["Summary", exportSummary],
        ["Recent Orders", exportOrders],
        ["Recent Users", exportUsers],
        ["Top Selling Books", exportTopBooks],
        ["Low Stock", exportLowStock],
      ];

      sheets.forEach(([sheetName, data]) => {
        const worksheet = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      });

      XLSX.writeFile(workbook, `${fileName}.xlsx`);
    }

    if (format === "csv") {
      const csvRows = [
        [
          "Section",
          "Metric",
          "Value",
          "Order ID",
          "Customer",
          "Email",
          "Date",
          "Amount",
          "Status",
          "Book",
          "Quantity",
          "ISBN",
          "Stock",
        ],
      ];

      exportSummary.forEach((item) => {
        csvRows.push([
          "Summary",
          item.Metric,
          item.Value,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
      });

      exportOrders.forEach((order) => {
        csvRows.push([
          "Recent Orders",
          "",
          "",
          order["Order ID"],
          order.Customer,
          "",
          order["Order Date"],
          order.Amount,
          order.Status,
          order.Books,
          "",
          "",
          "",
        ]);
      });

      exportUsers.forEach((user) => {
        csvRows.push([
          "Recent Users",
          "",
          "",
          "",
          user.Name,
          user.Email,
          user["Registration Date"],
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
      });

      exportTopBooks.forEach((book) => {
        csvRows.push([
          "Top Selling Books",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          book["Book Title"],
          book["Quantity Sold"],
          "",
          "",
        ]);
      });

      exportLowStock.forEach((book) => {
        csvRows.push([
          "Low Stock",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          book["Book Title"],
          "",
          book.ISBN,
          book["Stock Quantity"],
        ]);
      });

      const escapeCSV = (value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

      const csvContent = csvRows
        .map((row) => row.map(escapeCSV).join(","))
        .join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${fileName}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    if (format === "pdf") {
      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const addSectionTitle = (title, y) => {
        doc.setFontSize(12);
        doc.setTextColor(0, 59, 47);
        doc.text(title, 14, y);
      };

      const tableOptions = {
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [0, 59, 47],
          textColor: 255,
        },
        alternateRowStyles: {
          fillColor: [245, 248, 246],
        },
      };

      doc.setFontSize(20);
      doc.setTextColor(0, 59, 47);
      doc.text("BOOKSY - ADMIN DASHBOARD REPORT", 14, 17);

      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 14, 24);

      addSectionTitle("Dashboard Summary", 35);

      autoTable(doc, {
        ...tableOptions,
        head: [["Metric", "Value"]],
        body: exportSummary.map((item) => [
          item.Metric,
          item.Metric === "Total Revenue"
            ? formatCurrency(item.Value)
            : item.Value.toLocaleString("en-IN"),
        ]),
        startY: 40,
        tableWidth: 130,
      });

      let nextY = doc.lastAutoTable.finalY + 12;

      addSectionTitle("Recent Orders", nextY);

      autoTable(doc, {
        ...tableOptions,
        head: [["Order ID", "Customer", "Books", "Amount", "Status"]],
        body: exportOrders.map((order) => [
          order["Order ID"],
          order.Customer,
          order.Books,
          formatCurrency(order.Amount),
          order.Status,
        ]),
        startY: nextY + 5,
      });

      nextY = doc.lastAutoTable.finalY + 12;

      addSectionTitle("Recent Users", nextY);

      autoTable(doc, {
        ...tableOptions,
        head: [["Name", "Email", "Registration Date"]],
        body: exportUsers.map((user) => [
          user.Name,
          user.Email,
          user["Registration Date"],
        ]),
        startY: nextY + 5,
      });

      nextY = doc.lastAutoTable.finalY + 12;

      addSectionTitle("Top Selling Books", nextY);

      autoTable(doc, {
        ...tableOptions,
        head: [["Book Title", "Quantity Sold", "Sales Percentage"]],
        body: exportTopBooks.map((book) => [
          book["Book Title"],
          book["Quantity Sold"],
          `${book["Sales Percentage"]}%`,
        ]),
        startY: nextY + 5,
      });

      nextY = doc.lastAutoTable.finalY + 12;

      addSectionTitle("Low Stock Books", nextY);

      autoTable(doc, {
        ...tableOptions,
        head: [["Book Title", "ISBN", "Author", "Stock Quantity"]],
        body: exportLowStock.map((book) => [
          book["Book Title"],
          book.ISBN,
          book.Author,
          book["Stock Quantity"],
        ]),
        startY: nextY + 5,
      });

      doc.save(`${fileName}.pdf`);
    }

    setShowExportMenu(false);
  };
  return (
    <div className="admin-dashboard">
      <AdminNavbar />
      <Sidebar />

      <main className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard Overview</h1>
            <p>
              Welcome back, here's what's happening with your Booksy store
              today.
            </p>
          </div>

          <div className="dashboard-header-actions">
            <span className="dashboard-date">{formatDate(new Date())}</span>

            <div className="dashboard-export">
              <button
                type="button"
                className="dashboard-export-btn"
                onClick={() => setShowExportMenu((previous) => !previous)}
                disabled={loading || !dashboard}
              >
                <Download size={16} />
                Export
                <ChevronDown size={15} />
              </button>

              {showExportMenu && (
                <div className="dashboard-export-menu">
                  <button type="button" onClick={() => handleExport("excel")}>
                    <FileSpreadsheet size={16} />
                    Excel (.xlsx)
                  </button>

                  <button type="button" onClick={() => handleExport("csv")}>
                    <FileSpreadsheet size={16} />
                    CSV (.csv)
                  </button>

                  <button type="button" onClick={() => handleExport("pdf")}>
                    <FileText size={16} />
                    PDF (.pdf)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {error && (
          <div className="dashboard-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">₹</span>
            </div>
            <p>Total Revenue</p>
            <h2>
              {loading ? "Loading..." : formatCurrency(stats.totalRevenue)}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">▣</span>
            </div>
            <p>Total Orders</p>
            <h2>
              {loading
                ? "Loading..."
                : Number(stats.totalOrders || 0).toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">♙</span>
            </div>
            <p>Total Customers</p>
            <h2>
              {loading
                ? "Loading..."
                : Number(stats.totalCustomers || 0).toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span className="stat-icon">◈</span>
            </div>
            <p>Total Books</p>
            <h2>
              {loading
                ? "Loading..."
                : Number(stats.totalBooks || 0).toLocaleString("en-IN")}
            </h2>
          </div>
        </section>

        {/* Recent Orders and Inventory */}
        <section className="dashboard-main-grid">
          <div className="recent-orders">
            <div className="section-heading">
              <h2>Recent Orders</h2>
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Book</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5">Loading recent orders...</td>
                    </tr>
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="5">No orders found.</td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td>{order.orderId || order._id}</td>
                        <td>{order.customer || "Customer"}</td>
                        <td
                          className="dashboard-order-products"
                          title={order.products || ""}
                        >
                          {order.products || "No book details"}
                        </td>
                        <td className="order-price">
                          {formatCurrency(order.total)}
                        </td>
                        <td>
                          <span
                            className={`order-status ${getStatusClass(
                              order.status,
                            )}`}
                          >
                            {order.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Recent Users */}
            <div className="recent-users">
              <div className="section-heading">
                <h2>Recent Users</h2>
              </div>

              <div className="recent-users-list">
                {loading ? (
                  <p className="dashboard-message">Loading users...</p>
                ) : recentUsers.length === 0 ? (
                  <p className="dashboard-message">No users found.</p>
                ) : (
                  recentUsers.slice(0, 5).map((user) => (
                    <div className="recent-user-item" key={user._id}>
                      <div className="recent-user-avatar">
                        {user.profileImage ? (
                          <img src={user.profileImage} alt={user.name} />
                        ) : (
                          <span>
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="recent-user-info">
                        <strong>{user.name || "Unknown User"}</strong>
                        <span>{user.email}</span>
                      </div>

                      <small>{formatShortDate(user.createdAt)}</small>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <aside className="dashboard-right">
            {/* Top Selling Books */}
            <div className="top-selling">
              <div className="section-heading">
                <h2>Top Selling Books</h2>
              </div>

              {loading ? (
                <p className="dashboard-message">Loading books...</p>
              ) : topSellingBooks.length === 0 ? (
                <p className="dashboard-message">
                  No sales data available yet.
                </p>
              ) : (
                topSellingBooks.map((book, index) => (
                  <div className="selling-item" key={`${book.title}-${index}`}>
                    <div className="selling-book-info">
                      <span title={book.title}>{book.title}</span>
                      <small>{book.quantitySold} sold</small>
                    </div>

                    <div
                      className="selling-bar"
                      aria-label={`${book.title}: ${book.quantitySold} sold`}
                    >
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, book.percentage || 0),
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Low Stock Alerts */}
            <div className="low-stock">
              <h2>⚠ Low Stock Alerts</h2>

              {loading ? (
                <p className="dashboard-message">Loading stock...</p>
              ) : lowStockBooks.length === 0 ? (
                <p className="dashboard-message">
                  No low-stock books right now.
                </p>
              ) : (
                lowStockBooks.map((book) => (
                  <div className="low-stock-item" key={book._id}>
                    <strong>{book.title}</strong>
                    <span>• {book.stockQuantity} left</span>
                    <small>
                      {book.isbn ? `ISBN: ${book.isbn}` : book.author || ""}
                    </small>
                  </div>
                ))
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
