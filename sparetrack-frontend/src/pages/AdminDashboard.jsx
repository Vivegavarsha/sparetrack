import { useState, useEffect } from "react";
import Inventory from "./Inventory";
import Students from "./Students";
import IssueAssets from "./IssueAssets";
import Returns from "./Returns";
import Overdue from "./Overdue";
import TransactionHistory from "./History";
import {
  Boxes,
  LayoutDashboard,
  Users,
  ArrowUpRight,
  Undo2,
  Clock,
  History,
  LogOut,
  PackageCheck,
  ClipboardList,
  RefreshCw,
  Search,
  Menu,
  X,
  CircleUserRound,
} from "lucide-react";

import api from "../services/api";
import { BRAND } from "../config";
import "./AdminDashboard.css";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Inventory", icon: Boxes },
  { name: "Students", icon: Users },
  { name: "Issue assets", icon: ArrowUpRight },
  { name: "Returns", icon: Undo2 },
  { name: "Overdue", icon: Clock },
  { name: "History", icon: History },
];

function AdminDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Overview");
  const [components, setComponents] = useState([]);
  const [students, setStudents] = useState([]);
  const [issues, setIssues] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        componentResponse,
        studentResponse,
        issueResponse,
        overdueResponse,
      ] = await Promise.all([
        api.get("/components"),
        api.get("/students"),
        api.get("/issues"),
        api.get("/issues/overdue"),
      ]);

      setComponents(componentResponse.data);
      setStudents(studentResponse.data);
      setIssues(issueResponse.data);
      setOverdue(overdueResponse.data);
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Authentication expired. Please sign in again."
          : "Unable to load workspace data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalAssets = components.reduce(
    (sum, item) => sum + Number(item.totalQty),
    0,
  );

  const availableAssets = components.reduce(
    (sum, item) => sum + Number(item.availableQty),
    0,
  );

  const borrowedAssets = totalAssets - availableAssets;

  const activeIssues = issues.filter((item) => !item.returnedOn);

  const availability = totalAssets
    ? Math.round((availableAssets / totalAssets) * 100)
    : 0;

  const stats = [
    {
      title: "Total assets",
      value: totalAssets,
      icon: Boxes,
      color: "blue",
    },
    {
      title: "Available assets",
      value: availableAssets,
      icon: PackageCheck,
      color: "green",
    },
    {
      title: "Borrowed assets",
      value: borrowedAssets,
      icon: ArrowUpRight,
      color: "purple",
    },
    {
      title: "Overdue issues",
      value: overdue.length,
      icon: Clock,
      color: "red",
    },
    {
      title: "Registered students",
      value: students.length,
      icon: Users,
      color: "orange",
    },
    {
      title: "Active issues",
      value: activeIssues.length,
      icon: ClipboardList,
      color: "teal",
    },
  ];

  const componentName = (id) =>
    components.find((item) => item.id === id)?.name || `Component #${id}`;

  const studentName = (id) =>
    students.find((item) => item.id === id)?.name || `Student #${id}`;

  const getStatus = (issue) => {
    if (issue.returnedOn) return "Returned";

    if (overdue.some((item) => item.id === issue.id)) {
      return "Overdue";
    }

    return "Borrowed";
  };

  const filteredComponents = components.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredStudents = students.filter((item) =>
    `${item.name} ${item.rollNo}`.toLowerCase().includes(search.toLowerCase()),
  );

  const changePage = (page) => {
    setActivePage(page);
    setSearch("");
    setMenuOpen(false);
  };

  const renderTransactions = (records) => (
    <div className="table-wrapper">
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>Issue ID</th>
            <th>Component</th>
            <th>Student</th>
            <th>Quantity</th>
            <th>Due date</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {records.length === 0 && (
            <tr>
              <td colSpan="6" className="empty-state">
                No transactions found.
              </td>
            </tr>
          )}

          {records.map((issue) => (
            <tr key={issue.id}>
              <td>#{issue.id}</td>
              <td>{componentName(issue.componentId)}</td>
              <td>{studentName(issue.studentId)}</td>
              <td>{issue.quantity}</td>
              <td>{issue.dueOn}</td>

              <td>
                <span
                  className={`status-pill ${getStatus(issue).toLowerCase()}`}
                >
                  {getStatus(issue)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="dashboard-layout">
      {menuOpen && (
        <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />
      )}

      <aside className={`dashboard-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="dashboard-brand">
          <div className="dashboard-logo">
            <Boxes size={25} />
          </div>

          <strong>
            {BRAND.name}
            <span>.</span>
          </strong>

          <button
            className="mobile-close"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">ADMIN WORKSPACE</div>

        <nav className="dashboard-nav">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activePage === name ? "active" : ""}`}
              onClick={() => changePage(name)}
            >
              <Icon size={19} />
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">A</div>

            <div>
              <strong>{user.username}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button className="nav-item logout-item" onClick={onLogout}>
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <button
            className="mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={24} />
          </button>

          <div className="breadcrumb">
            Workspace / <strong>{activePage}</strong>
          </div>

          <div className="header-actions">
            <button
              className="refresh-button"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={17} className={loading ? "spinning" : ""} />
              Refresh
            </button>

            <CircleUserRound size={26} />
          </div>
        </header>

        <div className="dashboard-content">
          <div className="page-heading">
            <div>
              <div className="dashboard-eyebrow">LABORATORY OPERATIONS</div>

              <h1>{activePage}</h1>

              <p>Manage your laboratory assets from one workspace.</p>
            </div>

            <div className="today-date">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          {error && (
            <div className="dashboard-error">
              {error}
              <button onClick={loadData}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="dashboard-loading">
              <RefreshCw className="spinning" size={28} />
              <p>Loading workspace data...</p>
            </div>
          ) : (
            !error && (
              <>
                {activePage === "Overview" && (
                  <>
                    <div className="stats-grid">
                      {stats.map(({ title, value, icon: Icon, color }) => (
                        <div className="stat-card" key={title}>
                          <div className={`stat-icon ${color}`}>
                            <Icon size={23} />
                          </div>

                          <p>{title}</p>
                          <h2>{value}</h2>
                        </div>
                      ))}
                    </div>

                    <div className="utilization-card">
                      <div className="section-heading">
                        <div>
                          <h3>Inventory utilization</h3>
                          <p>Current component availability</p>
                        </div>

                        <strong>{availability}%</strong>
                      </div>

                      <div className="utilization-track">
                        <div
                          className="utilization-fill"
                          style={{ width: `${availability}%` }}
                        />
                      </div>

                      <div className="utilization-footer">
                        <span>{availableAssets} available</span>
                        <span>{borrowedAssets} borrowed</span>
                      </div>
                    </div>

                    <section className="dashboard-section">
                      <div className="section-heading">
                        <div>
                          <h3>Recent transactions</h3>
                          <p>Latest laboratory borrowing activity</p>
                        </div>

                        <button
                          className="text-button"
                          onClick={() => changePage("History")}
                        >
                          View all
                          <ArrowUpRight size={16} />
                        </button>
                      </div>

                      {renderTransactions(issues.slice(0, 5))}
                    </section>
                  </>
                )}

                {activePage === "Inventory" && <Inventory />}

                {activePage === "Students" && <Students />}

                {activePage === "History" && <TransactionHistory />}
                {activePage === "Overdue" && <Overdue />}

                {activePage === "Returns" && <Returns />}

                {activePage === "Issue assets" && <IssueAssets />}
              </>
            )
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
