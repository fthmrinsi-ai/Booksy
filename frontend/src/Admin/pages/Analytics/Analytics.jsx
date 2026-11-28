import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  Package,
  Percent,
  Printer,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Sidebar from "../../components/Sidebar/Sidebar";
import AdminNavbar from "../../components/AdminNavbar/AdminNavbar";
import api from "../../services/api";
import "./Analytics.css";

const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const emptyAnalytics = {
  overview: {
    totalSales: 0,
    totalOrders: 0,
    totalRevenue: 0,
    productsSold: 0,
    averageOrderValue: 0,
    totalDiscounts: 0,
    totalRefunds: 0,
    netRevenue: 0,
  },
  summary: {
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    returnedOrders: 0,
  },
  paymentReport: {
    methods: {},
    statuses: {},
  },
  charts: {
    dailySales: [],
    monthlySales: [],
    yearlySales: [],
    categorySales: [],
    paymentMethodSales: [],
  },
};

const Analytics = () => {
  const [period, setPeriod] = useState("last30days");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [analytics, setAnalytics] = useState(emptyAnalytics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = { period };

      if (period === "custom") {
        if (!from || !to) {
          setLoading(false);
          return;
        }

        params.from = from;
        params.to = to;
      }

      const token =
        localStorage.getItem("adminToken") || localStorage.getItem("token");

      const response = await api.get("/admin/analytics", {
        params,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      setAnalytics({
        ...emptyAnalytics,
        ...response.data,
        overview: {
          ...emptyAnalytics.overview,
          ...response.data.overview,
        },
        summary: {
          ...emptyAnalytics.summary,
          ...response.data.summary,
        },
        paymentReport: {
          ...emptyAnalytics.paymentReport,
          ...response.data.paymentReport,
        },
        charts: {
          ...emptyAnalytics.charts,
          ...response.data.charts,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load analytics. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [period, from, to]);

  useEffect(() => {
    if (period !== "custom") {
      loadAnalytics();
    }
  }, [period, loadAnalytics]);

  const overview = analytics.overview;
  const summary = analytics.summary;
  const payments = analytics.paymentReport;
  const charts = analytics.charts;

  const overviewCards = [
    {
      title: "Total Sales",
      value: formatCurrency(overview.totalSales),
      icon: TrendingUp,
      description: "Non-cancelled order value",
    },
    {
      title: "Total Orders",
      value: formatNumber(overview.totalOrders),
      icon: ShoppingBag,
      description: "Orders in selected period",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(overview.totalRevenue),
      icon: IndianRupee,
      description: "Delivered order value",
    },
    {
      title: "Products Sold",
      value: formatNumber(overview.productsSold),
      icon: Package,
      description: "Units in non-cancelled orders",
    },
    {
      title: "Average Order Value",
      value: formatCurrency(overview.averageOrderValue),
      icon: Wallet,
      description: "Average non-cancelled order",
    },
    {
      title: "Total Discounts",
      value: formatCurrency(overview.totalDiscounts),
      icon: Percent,
      description: "Discounts on non-cancelled orders",
    },
    {
      title: "Total Refunds",
      value: formatCurrency(overview.totalRefunds),
      icon: RefreshCw,
      description: "Refund tracking not configured",
    },
    {
      title: "Net Revenue",
      value: formatCurrency(overview.netRevenue),
      icon: IndianRupee,
      description: "Revenue after recorded refunds",
    },
  ];

  const summaryCards = [
    { title: "Total Orders", value: summary.totalOrders },
    { title: "Completed", value: summary.completedOrders },
    { title: "Pending", value: summary.pendingOrders },
    { title: "Cancelled", value: summary.cancelledOrders },
    { title: "Returned", value: summary.returnedOrders },
  ];

  const paymentMethods = [
    { name: "COD", label: "Cash on Delivery" },
    { name: "UPI", label: "UPI" },
    { name: "Card", label: "Credit / Debit Card" },
    { name: "Online", label: "Online Payments" },
  ];

  const paymentStatuses = [
    { name: "Paid", label: "Payment Success" },
    { name: "Pending", label: "Payment Pending" },
    { name: "Failed", label: "Payment Failed" },
  ];

  const paymentMethodRows = paymentMethods.map((method) => ({
    ...method,
    count: payments.methods?.[method.name]?.count || 0,
    amount: payments.methods?.[method.name]?.amount || 0,
  }));

  const paymentStatusRows = paymentStatuses.map((status) => ({
    ...status,
    count: payments.statuses?.[status.name]?.count || 0,
    amount: payments.statuses?.[status.name]?.amount || 0,
  }));

  const reportDate = useMemo(() => new Date().toLocaleDateString("en-IN"), []);

  const exportExcel = () => {
    const workbook = XLSX.utils.book_new();

    const overviewSheet = XLSX.utils.json_to_sheet(
      overviewCards.map((item) => ({
        Metric: item.title,
        Value: item.value,
      })),
    );

    const summarySheet = XLSX.utils.json_to_sheet(
      summaryCards.map((item) => ({
        Status: item.title,
        Orders: item.value,
      })),
    );

    const paymentSheet = XLSX.utils.json_to_sheet([
      ...paymentMethodRows.map((item) => ({
        Category: item.label,
        Orders: item.count,
        Amount: item.amount,
      })),
      ...paymentStatusRows.map((item) => ({
        Category: item.label,
        Orders: item.count,
        Amount: item.amount,
      })),
    ]);

    const dailySheet = XLSX.utils.json_to_sheet(charts.dailySales);
    const monthlySheet = XLSX.utils.json_to_sheet(charts.monthlySales);
    const yearlySheet = XLSX.utils.json_to_sheet(charts.yearlySales);
    const categorySheet = XLSX.utils.json_to_sheet(charts.categorySales);
    const paymentChartSheet = XLSX.utils.json_to_sheet(
      charts.paymentMethodSales,
    );

    XLSX.utils.book_append_sheet(workbook, overviewSheet, "Overview");
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Order Summary");
    XLSX.utils.book_append_sheet(workbook, paymentSheet, "Payments");
    XLSX.utils.book_append_sheet(workbook, dailySheet, "Daily Sales");
    XLSX.utils.book_append_sheet(workbook, monthlySheet, "Monthly Sales");
    XLSX.utils.book_append_sheet(workbook, yearlySheet, "Yearly Sales");
    XLSX.utils.book_append_sheet(workbook, categorySheet, "Categories");
    XLSX.utils.book_append_sheet(
      workbook,
      paymentChartSheet,
      "Payment Methods",
    );

    XLSX.writeFile(workbook, "Booksy-Analytics-Report.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("Booksy Analytics Report", 14, 18);

    doc.setFontSize(10);
    doc.text(`Generated on: ${reportDate}`, 14, 26);

    autoTable(doc, {
      startY: 34,
      head: [["Metric", "Value"]],
      body: overviewCards.map((item) => [item.title, item.value]),
      theme: "grid",
      headStyles: { fillColor: [0, 59, 47] },
    });

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [["Order Status", "Orders"]],
      body: summaryCards.map((item) => [item.title, formatNumber(item.value)]),
      theme: "grid",
      headStyles: { fillColor: [0, 59, 47] },
    });

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [["Payment Method", "Orders", "Amount"]],
      body: paymentMethodRows.map((item) => [
        item.label,
        formatNumber(item.count),
        formatCurrency(item.amount),
      ]),
      theme: "grid",
      headStyles: { fillColor: [0, 59, 47] },
    });

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [["Category", "Quantity", "Sales"]],
      body: charts.categorySales.map((item) => [
        item._id,
        formatNumber(item.quantity),
        formatCurrency(item.sales),
      ]),
      theme: "grid",
      headStyles: { fillColor: [0, 59, 47] },
    });

    doc.save("Booksy-Analytics-Report.pdf");
  };

  const renderBarChart = (items, labelKey, valueKey, formatter) => {
    if (!items?.length) {
      return <div className="analytics-empty">No data available</div>;
    }

    const maxValue = Math.max(
      ...items.map((item) => Number(item[valueKey]) || 0),
      1,
    );

    return (
      <div className="analytics-bar-chart">
        {items.map((item, index) => {
          const value = Number(item[valueKey]) || 0;
          const height = Math.max((value / maxValue) * 100, 3);

          return (
            <div
              className="analytics-bar-item"
              key={`${item[labelKey]}-${index}`}
            >
              <div className="analytics-bar-value">{formatter(value)}</div>
              <div className="analytics-bar-track">
                <div
                  className="analytics-bar-fill"
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="analytics-bar-label">{item[labelKey]}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="admin-analytics-page">
      <Sidebar />
      <AdminNavbar />

      <main className="analytics-content">
        <div className="analytics-header">
          <div>
            <span className="analytics-eyebrow">REPORTS & INSIGHTS</span>
            <h1>Analytics</h1>
            <p>Track sales, orders, revenue and payment performance.</p>
          </div>

          <div className="analytics-actions">
            <button onClick={exportExcel} className="analytics-action-button">
              <FileSpreadsheet size={17} />
              Export Excel
            </button>
            <button onClick={exportPDF} className="analytics-action-button">
              <FileText size={17} />
              Download PDF
            </button>
            <button
              onClick={() => window.print()}
              className="analytics-action-button analytics-print-button"
            >
              <Printer size={17} />
              Print
            </button>
          </div>
        </div>

        <section className="analytics-filter-panel">
          <div className="analytics-filter-title">
            <CalendarDays size={19} />
            <span>Sales Period</span>
          </div>

          <div className="analytics-filter-controls">
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last7days">Last 7 Days</option>
              <option value="last30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
              <option value="custom">Custom Date Range</option>
            </select>

            {period === "custom" && (
              <>
                <input
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(event) => setFrom(event.target.value)}
                />
                <input
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(event) => setTo(event.target.value)}
                />
                <button
                  onClick={loadAnalytics}
                  disabled={!from || !to || from > to}
                  className="analytics-apply-button"
                >
                  Apply
                </button>
              </>
            )}

            <button
              onClick={loadAnalytics}
              className="analytics-refresh-button"
              title="Refresh report"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </section>

        {error && <div className="analytics-error">{error}</div>}

        {loading ? (
          <div className="analytics-loading">Loading analytics...</div>
        ) : (
          <>
            <section className="analytics-section">
              <div className="analytics-section-heading">
                <div>
                  <h2>Sales Overview</h2>
                  <p>Your store performance at a glance</p>
                </div>
              </div>

              <div className="analytics-overview-grid">
                {overviewCards.map((item) => {
                  const Icon = item.icon;

                  return (
                    <article
                      className="analytics-overview-card"
                      key={item.title}
                    >
                      <div className="analytics-card-top">
                        <div className="analytics-card-icon">
                          <Icon size={20} />
                        </div>
                      </div>
                      <span className="analytics-card-title">{item.title}</span>
                      <strong>{item.value}</strong>
                      <small>{item.description}</small>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="analytics-section">
              <div className="analytics-section-heading">
                <div>
                  <h2>Sales Summary</h2>
                  <p>Order status breakdown for the selected period</p>
                </div>
              </div>

              <div className="analytics-summary-grid">
                {summaryCards.map((item) => (
                  <div className="analytics-summary-card" key={item.title}>
                    <span>{item.title}</span>
                    <strong>{formatNumber(item.value)}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="analytics-section">
              <div className="analytics-section-heading">
                <div>
                  <h2>Payment Report</h2>
                  <p>Payment methods and payment status</p>
                </div>
              </div>

              <div className="analytics-payment-grid">
                <div className="analytics-panel">
                  <h3>Payment Methods</h3>
                  {paymentMethodRows.map((item) => (
                    <div className="analytics-payment-row" key={item.name}>
                      <div>
                        <strong>{item.label}</strong>
                        <span>{formatNumber(item.count)} orders</span>
                      </div>
                      <strong>{formatCurrency(item.amount)}</strong>
                    </div>
                  ))}
                </div>

                <div className="analytics-panel">
                  <h3>Payment Status</h3>
                  {paymentStatusRows.map((item) => (
                    <div className="analytics-payment-row" key={item.name}>
                      <div>
                        <strong>{item.label}</strong>
                        <span>{formatNumber(item.count)} orders</span>
                      </div>
                      <strong>{formatCurrency(item.amount)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <p className="analytics-note">
                Your current order schema supports COD only. UPI, card, online
                payment, refunds and returns will remain unavailable until those
                features are added to the backend.
              </p>
            </section>

            <section className="analytics-section">
              <div className="analytics-section-heading">
                <div>
                  <h2>Sales Charts</h2>
                  <p>Sales trends and category performance</p>
                </div>
              </div>

              <div className="analytics-chart-grid">
                <div className="analytics-panel analytics-chart-panel">
                  <h3>Daily Sales</h3>
                  {renderBarChart(
                    charts.dailySales,
                    "_id",
                    "sales",
                    formatCurrency,
                  )}
                </div>

                <div className="analytics-panel analytics-chart-panel">
                  <h3>Monthly Sales</h3>
                  {renderBarChart(
                    charts.monthlySales,
                    "_id",
                    "sales",
                    formatCurrency,
                  )}
                </div>

                <div className="analytics-panel analytics-chart-panel">
                  <h3>Yearly Sales</h3>
                  {renderBarChart(
                    charts.yearlySales,
                    "_id",
                    "sales",
                    formatCurrency,
                  )}
                </div>

                <div className="analytics-panel analytics-chart-panel">
                  <h3>Sales by Category</h3>
                  {renderBarChart(
                    charts.categorySales,
                    "_id",
                    "sales",
                    formatCurrency,
                  )}
                </div>

                <div className="analytics-panel analytics-chart-panel">
                  <h3>Sales by Payment Method</h3>
                  {renderBarChart(
                    charts.paymentMethodSales,
                    "name",
                    "sales",
                    formatCurrency,
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Analytics;
