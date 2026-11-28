import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import { getOrders, updateOrderStatus } from "../../services/orderService";

import "./Orders.css";

const orderStatuses = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const returnStatuses = [
  "Not Requested",
  "Requested",
  "Approved",
  "Rejected",
  "Completed",
];

const cancellableStatuses = ["Pending", "Confirmed", "Processing", "Packed"];

const getNextStatus = (currentStatus) => {
  const index = orderStatuses.indexOf(currentStatus);

  return index >= 0 && index < orderStatuses.length - 1
    ? orderStatuses[index + 1]
    : null;
};

const Orders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [returnFilter, setReturnFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ordersPerPage = 10;

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getOrders();

        if (response.success) {
          setOrders(response.orders || []);
        } else {
          setError(response.message || "Unable to load orders.");
        }
      } catch (error) {
        console.error("Get admin orders error:", error);
        setError(error.response?.data?.message || "Unable to load orders.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const statusOptions = ["All", ...orderStatuses, "Cancelled"];

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();

      result = result.filter((order) => {
        return (
          order.orderId?.toLowerCase().includes(search) ||
          order.user?.name?.toLowerCase().includes(search) ||
          order.user?.email?.toLowerCase().includes(search)
        );
      });
    }

    if (statusFilter !== "All") {
      result = result.filter((order) => order.status === statusFilter);
    }

    if (returnFilter !== "All") {
      result = result.filter(
        (order) => (order.returnStatus || "Not Requested") === returnFilter,
      );
    }

    result.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "amount-high") {
        return Number(b.total || 0) - Number(a.total || 0);
      }

      if (sortBy === "amount-low") {
        return Number(a.total || 0) - Number(b.total || 0);
      }

      return 0;
    });

    return result;
  }, [orders, searchTerm, statusFilter, returnFilter, sortBy]);

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  const startIndex = (currentPage - 1) * ordersPerPage;

  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, returnFilter, sortBy]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setError("");

      const currentOrder = orders.find((order) => order._id === id);

      if (!currentOrder) return;

      const nextStatus = getNextStatus(currentOrder.status);

      const isCancellation =
        newStatus === "Cancelled" &&
        cancellableStatuses.includes(currentOrder.status);

      if (newStatus !== nextStatus && !isCancellation) {
        setError(
          "Invalid status change. You can only move to the next status or cancel an eligible order.",
        );
        return;
      }

      const response = await updateOrderStatus(id, newStatus);

      if (response.success) {
        setOrders((previousOrders) =>
          previousOrders.map((order) =>
            order._id === id
              ? {
                  ...order,
                  ...response.order,
                  status: response.order?.status || newStatus,
                }
              : order,
          ),
        );
      } else {
        setError(response.message || "Unable to update order status.");
      }
    } catch (error) {
      console.error("Update order status error:", error);

      setError(
        error.response?.data?.message || "Unable to update order status.",
      );
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setReturnFilter("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasFilters =
    searchTerm ||
    statusFilter !== "All" ||
    returnFilter !== "All" ||
    sortBy !== "newest";

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getExportData = () => {
    return filteredOrders.map((order) => ({
      "Order ID": order.orderId || order._id || "",
      Customer: order.user?.name || "Unknown User",
      Email: order.user?.email || "",
      "Order Date": order.createdAt
        ? new Date(order.createdAt).toLocaleString("en-IN")
        : "",
      "Total Amount (INR)": Number(order.total || 0),
      "Payment Method": order.paymentMethod || "",
      "Payment Status": order.paymentStatus || "",
      "Order Status": order.status || "",
      "Cancellation Reason": order.cancelReason || "",
      "Return Status": order.returnStatus || "Not Requested",
      "Return Reason": order.returnReason || "",
    }));
  };

  const handleExport = (format) => {
    if (filteredOrders.length === 0) return;

    const exportData = getExportData();

    const fileName = `Booksy_Orders_${new Date().toISOString().slice(0, 10)}`;

    if (format === "excel") {
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();

      worksheet["!cols"] = Object.keys(exportData[0]).map(() => ({
        wch: 22,
      }));

      XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");

      XLSX.writeFile(workbook, `${fileName}.xlsx`);
    }

    if (format === "csv") {
      const headers = Object.keys(exportData[0]);

      const escapeCSV = (value) => {
        const text = String(value ?? "");
        return `"${text.replace(/"/g, '""')}"`;
      };

      const csvContent = [
        headers.map(escapeCSV).join(","),
        ...exportData.map((row) =>
          headers.map((header) => escapeCSV(row[header])).join(","),
        ),
      ].join("\n");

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

      doc.setFontSize(18);
      doc.text("Booksy - Orders Report", 14, 16);

      doc.setFontSize(10);
      doc.text(`Total Orders: ${filteredOrders.length}`, 14, 23);
      doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 14, 29);

      let startY = 35;

      if (statusFilter !== "All") {
        doc.text(`Status Filter: ${statusFilter}`, 14, startY);
        startY += 6;
      }

      if (returnFilter !== "All") {
        doc.text(`Return Filter: ${returnFilter}`, 14, startY);
        startY += 6;
      }

      const headers = Object.keys(exportData[0]);

      const rows = exportData.map((row) =>
        headers.map((header) => String(row[header] ?? "")),
      );

      autoTable(doc, {
        head: [headers],
        body: rows,
        startY,
        styles: {
          fontSize: 7,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [0, 59, 47],
          textColor: 255,
        },
        alternateRowStyles: {
          fillColor: [245, 248, 246],
        },
      });

      doc.save(`${fileName}.pdf`);
    }

    setShowExportMenu(false);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return "admin-order-status pending";
      case "Confirmed":
        return "admin-order-status confirmed";
      case "Processing":
        return "admin-order-status processing";
      case "Packed":
        return "admin-order-status packed";
      case "Shipped":
        return "admin-order-status shipped";
      case "Out for Delivery":
        return "admin-order-status out-delivery";
      case "Delivered":
        return "admin-order-status delivered";
      case "Cancelled":
        return "admin-order-status cancelled";
      default:
        return "admin-order-status";
    }
  };

  const getReturnClass = (status) => {
    switch (status) {
      case "Requested":
        return "admin-return-status requested";
      case "Approved":
        return "admin-return-status approved";
      case "Rejected":
        return "admin-return-status rejected";
      case "Completed":
        return "admin-return-status completed";
      default:
        return "admin-return-status not-requested";
    }
  };

  return (
    <div className="admin-orders-page">
      <Sidebar />
      <AdminNavbar />

      <main className="admin-orders-main">
        <div className="admin-orders-header">
          <div>
            <h1>Orders</h1>
            <p>View, track, and manage all customer orders.</p>
          </div>

          <div className="admin-orders-export">
            <button
              type="button"
              className="admin-export-btn"
              onClick={() => setShowExportMenu((previous) => !previous)}
              disabled={loading || filteredOrders.length === 0}
            >
              <Download size={16} />
              Export
              <ChevronDown size={15} />
            </button>

            {showExportMenu && (
              <div className="admin-export-menu">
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

        <div className="admin-orders-filter">
          <div className="admin-order-search">
            <Search size={16} />

            <input
              type="text"
              placeholder="Search by Order ID or Customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="admin-order-filter-control">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All Orders" : status}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-order-filter-control">
            <select
              value={returnFilter}
              onChange={(e) => setReturnFilter(e.target.value)}
            >
              <option value="All">All Returns</option>

              {returnStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-order-filter-control">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount-high">Amount: High to Low</option>
              <option value="amount-low">Amount: Low to High</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              className="clear-order-filters"
              onClick={handleClearFilters}
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>

        {error && <div className="admin-orders-error">{error}</div>}

        <div className="admin-orders-table-container">
          {loading ? (
            <div className="admin-orders-empty">Loading orders...</div>
          ) : currentOrders.length === 0 ? (
            <div className="admin-orders-empty">
              <h3>No orders found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <>
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>RETURN</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {currentOrders.map((order) => {
                    const returnStatus = order.returnStatus || "Not Requested";

                    return (
                      <tr key={order._id}>
                        <td>
                          <span className="admin-order-id">
                            #{order.orderId || order._id}
                          </span>
                        </td>

                        <td>
                          <div className="admin-order-customer">
                            <div className="admin-order-avatar">
                              {order.user?.name?.charAt(0)?.toUpperCase() ||
                                "U"}
                            </div>

                            <div>
                              <strong>
                                {order.user?.name || "Unknown User"}
                              </strong>

                              <span>{order.user?.email || "No email"}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="admin-order-date">
                            {formatDate(order.createdAt)}
                          </span>
                        </td>

                        <td>
                          <strong className="admin-order-amount">
                            ₹{Number(order.total || 0).toFixed(2)}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={
                              order.paymentStatus === "Paid"
                                ? "payment-status paid"
                                : "payment-status pending"
                            }
                          >
                            {order.paymentStatus || "Pending"}
                          </span>
                        </td>

                        <td>
                          <select
                            className={getStatusClass(order.status)}
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order._id, e.target.value)
                            }
                          >
                            <option value={order.status}>{order.status}</option>

                            {getNextStatus(order.status) && (
                              <option value={getNextStatus(order.status)}>
                                {getNextStatus(order.status)}
                              </option>
                            )}

                            {cancellableStatuses.includes(order.status) && (
                              <option value="Cancelled">Cancelled</option>
                            )}
                          </select>
                        </td>

                        <td>
                          <span className={getReturnClass(returnStatus)}>
                            {returnStatus}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="admin-view-order-btn"
                            onClick={() =>
                              navigate(`/admin/orders/${order._id}`)
                            }
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="admin-orders-pagination">
                <span>
                  Showing {startIndex + 1} to{" "}
                  {Math.min(startIndex + ordersPerPage, filteredOrders.length)}{" "}
                  of {filteredOrders.length} orders
                </span>

                <div className="admin-pagination-buttons">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(page - 1, 1))
                    }
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={currentPage === page ? "active" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages || totalPages === 0}
                    onClick={() =>
                      setCurrentPage((page) => Math.min(page + 1, totalPages))
                    }
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Orders;
