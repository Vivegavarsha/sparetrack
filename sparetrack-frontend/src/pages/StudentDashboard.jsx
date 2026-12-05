import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  History,
  LogOut,
  Layers,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  Search,
  RefreshCw,
  ArrowRight,
  Cpu,
  Clock,
} from "lucide-react";
import api from "../services/api";
import "./StudentDashboard.css";

export default function StudentDashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Overview");

  const [issues, setIssues] = useState([]);
  const [components, setComponents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const now = new Date();

  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const menu = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Browse assets", icon: Package },
    { name: "My borrowings", icon: ClipboardList },
    { name: "My history", icon: History },
  ];

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [issueRes, componentRes] = await Promise.all([
        api.get("/student/issues"),
        api.get("/components"),
      ]);

      setIssues(issueRes.data);
      setComponents(componentRes.data);
    } catch {
      setError("Unable to load your workspace. Please refresh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function navigate(page) {
    setActivePage(page);
    setSearch("");
  }

  function getComponent(id) {
    return components.find((item) => item.id === id);
  }

  function getStatus(issue) {
    if (issue.returnedOn) return "Returned";
    if (issue.dueOn < today) return "Overdue";
    return "Borrowed";
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const activeIssues = issues.filter((issue) => !issue.returnedOn);

  const overdueIssues = activeIssues.filter((issue) => issue.dueOn < today);

  const upcomingIssues = activeIssues
    .filter((issue) => issue.dueOn >= today)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn));

  const returnedIssues = issues.filter((issue) => issue.returnedOn);

  const filteredComponents = components.filter((component) =>
    component.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const statistics = [
    {
      label: "Active borrowings",
      value: activeIssues.length,
      icon: Package,
      color: "green",
    },
    {
      label: "Upcoming returns",
      value: upcomingIssues.length,
      icon: CalendarDays,
      color: "blue",
    },
    {
      label: "Overdue",
      value: overdueIssues.length,
      icon: AlertTriangle,
      color: "red",
    },
    {
      label: "Total returned",
      value: returnedIssues.length,
      icon: CheckCircle2,
      color: "green",
    },
  ];

  function renderTransactions(records) {
    const filtered = records.filter((issue) =>
      [
        getComponent(issue.componentId)?.name,
        `ISS-${String(issue.id).padStart(3, "0")}`,
        getStatus(issue),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    );

    return (
      <div className="sd-table-wrapper">
        <table className="sd-table">
          <thead>
            <tr>
              <th>Issue ID</th>
              <th>Component</th>
              <th>Quantity</th>
              <th>Issued on</th>
              <th>Due date</th>
              <th>Returned on</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="7" className="sd-empty">
                  <ClipboardList size={35} />
                  <h3>No records found</h3>
                  <p>Your transactions will appear here.</p>
                </td>
              </tr>
            ) : (
              filtered.map((issue) => (
                <tr key={issue.id}>
                  <td>
                    ISS-
                    {String(issue.id).padStart(3, "0")}
                  </td>

                  <td>
                    {getComponent(issue.componentId)?.name ||
                      `Asset #${issue.componentId}`}
                  </td>

                  <td>{issue.quantity}</td>
                  <td>{formatDate(issue.issuedOn)}</td>
                  <td>{formatDate(issue.dueOn)}</td>
                  <td>{formatDate(issue.returnedOn)}</td>

                  <td>
                    <span
                      className={`sd-status ${getStatus(issue).toLowerCase()}`}
                    >
                      {getStatus(issue)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="sd-layout">
      <aside className="sd-sidebar">
        <div className="sd-brand">
          <div className="sd-brand-icon">
            <Layers size={24} />
          </div>

          <div>
            <h2>SpareTrack</h2>
            <small>LAB MANAGEMENT</small>
          </div>
        </div>

        <p className="sd-menu-label">STUDENT WORKSPACE</p>

        <nav className="sd-navigation">
          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`sd-nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => navigate(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sd-sidebar-bottom">
          <div className="sd-profile">
            <div className="sd-avatar">
              {user?.username?.charAt(0).toUpperCase() || "S"}
            </div>

            <div>
              <strong>{user?.username || "Student"}</strong>
              <small>Student account</small>
            </div>
          </div>

          <button className="sd-logout" onClick={onLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="sd-main">
        <header className="sd-topbar">
          <div>
            <span className="sd-eyebrow">STUDENT PORTAL</span>
            <h2>{activePage}</h2>
          </div>

          <button
            className="sd-refresh"
            onClick={loadData}
            disabled={loading}
            title="Refresh workspace"
          >
            <RefreshCw size={18} />
          </button>
        </header>

        {error && (
          <div className="sd-error" role="alert">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="sd-loading">Loading your workspace...</div>
        ) : error ? (
          <div className="sd-loading">
            Please refresh to retrieve your records.
          </div>
        ) : (
          <>
            {activePage === "Overview" && (
              <>
                <div className="sd-welcome">
                  <h1>Welcome back, {user?.username || "Student"}!</h1>

                  <p>Manage your laboratory resources in one place.</p>
                </div>

                <div className="sd-hero">
                  <div className="sd-hero-content">
                    <span>YOUR LABORATORY WORKSPACE</span>

                    <h1>Explore. Borrow. Build.</h1>

                    <p>
                      Everything you need for your next innovation starts here.
                    </p>

                    <button onClick={() => navigate("Browse assets")}>
                      Explore inventory
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <Cpu size={150} strokeWidth={0.8} className="sd-hero-icon" />
                </div>

                <div className="sd-stats">
                  {statistics.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div className="sd-stat" key={stat.label}>
                        <div className={`sd-stat-icon ${stat.color}`}>
                          <Icon size={23} />
                        </div>

                        <p>{stat.label}</p>
                        <h2>{stat.value}</h2>
                      </div>
                    );
                  })}
                </div>

                {overdueIssues.length > 0 && (
                  <div className="sd-alert">
                    <AlertTriangle size={24} />

                    <div>
                      <strong>Return deadline missed</strong>

                      <p>
                        You have {overdueIssues.length} overdue transaction(s).
                        Please contact your laboratory administrator.
                      </p>
                    </div>
                  </div>
                )}

                <section className="sd-card">
                  <div className="sd-card-header">
                    <div>
                      <h3>Upcoming deadlines</h3>
                      <p>Keep track of your return dates.</p>
                    </div>

                    <button
                      className="sd-text-button"
                      onClick={() => navigate("My borrowings")}
                    >
                      View all
                      <ArrowRight size={15} />
                    </button>
                  </div>

                  {upcomingIssues.length === 0 ? (
                    <div className="sd-empty">
                      <CheckCircle2 size={36} />
                      <h3>No upcoming returns</h3>
                      <p>You're all caught up!</p>
                    </div>
                  ) : (
                    upcomingIssues.slice(0, 5).map((issue) => (
                      <div className="sd-deadline" key={issue.id}>
                        <div className="sd-asset-icon">
                          <Cpu size={24} />
                        </div>

                        <div className="sd-deadline-info">
                          <strong>
                            {getComponent(issue.componentId)?.name ||
                              `Asset #${issue.componentId}`}
                          </strong>

                          <small>{issue.quantity} units</small>
                        </div>

                        <span className="sd-due-date">
                          <Clock size={15} />
                          Due {formatDate(issue.dueOn)}
                        </span>
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {activePage === "Browse assets" && (
              <>
                <div className="sd-welcome">
                  <h1>Explore laboratory assets</h1>

                  <p>
                    Discover available components for your academic projects.
                  </p>
                </div>

                <div className="sd-search">
                  <Search size={18} />

                  <input
                    placeholder="Search components..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="sd-assets">
                  {filteredComponents.map((item) => (
                    <div className="sd-asset-card" key={item.id}>
                      <div className="sd-asset-top">
                        <div className="sd-asset-icon">
                          <Cpu size={30} />
                        </div>

                        <span
                          className={`sd-status ${
                            item.availableQty > 0 ? "returned" : "overdue"
                          }`}
                        >
                          {item.availableQty > 0 ? "Available" : "Out of stock"}
                        </span>
                      </div>

                      <small>
                        AST-
                        {String(item.id).padStart(3, "0")}
                      </small>

                      <h3>{item.name}</h3>

                      <div className="sd-stock-label">
                        <span>Available stock</span>

                        <strong>
                          {item.availableQty}/{item.totalQty}
                        </strong>
                      </div>

                      <div className="sd-stock-track">
                        <div
                          style={{
                            width: `${
                              item.totalQty > 0
                                ? (item.availableQty / item.totalQty) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>

                      <p className="sd-asset-note">
                        Contact your lab administrator to borrow this component.
                      </p>
                    </div>
                  ))}
                </div>

                {filteredComponents.length === 0 && (
                  <div className="sd-empty">
                    <Package size={36} />
                    <h3>No components found</h3>
                  </div>
                )}
              </>
            )}

            {(activePage === "My borrowings" ||
              activePage === "My history") && (
              <>
                <div className="sd-welcome">
                  <h1>{activePage}</h1>

                  <p>
                    {activePage === "My borrowings"
                      ? "Track your currently borrowed components."
                      : "Review your complete borrowing and return history."}
                  </p>
                </div>

                <section className="sd-card">
                  <div className="sd-card-header">
                    <h3>Transaction records</h3>

                    <div className="sd-search">
                      <Search size={18} />

                      <input
                        placeholder="Search records..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  {renderTransactions(
                    activePage === "My borrowings" ? activeIssues : issues,
                  )}
                </section>
              </>
            )}
          </>
        )}

        <footer className="sd-footer">
          SpareTrack · Laboratory Resource Management
        </footer>
      </main>
    </div>
  );
}
