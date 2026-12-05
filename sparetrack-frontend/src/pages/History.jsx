import { useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  Package,
  Clock,
  Search,
  RefreshCw,
  Download,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import "./History.css";

export default function History() {
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [components, setComponents] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const now = new Date();

  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [issueRes, studentRes, componentRes] = await Promise.all([
        api.get("/issues"),
        api.get("/students"),
        api.get("/components"),
      ]);

      setIssues(issueRes.data);
      setStudents(studentRes.data);
      setComponents(componentRes.data);
    } catch {
      setError("Unable to load transaction history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function getStudent(id) {
    return students.find((student) => student.id === id);
  }

  function getComponent(id) {
    return components.find((item) => item.id === id);
  }

  function getStatus(issue) {
    if (issue.returnedOn) return "Returned";
    if (issue.dueOn < today) return "Overdue";
    return "Borrowed";
  }

  function getIssueId(id) {
    return `ISS-${String(id).padStart(3, "0")}`;
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const returnedCount = issues.filter(
    (issue) => getStatus(issue) === "Returned",
  ).length;

  const borrowedCount = issues.filter(
    (issue) => getStatus(issue) === "Borrowed",
  ).length;

  const overdueCount = issues.filter(
    (issue) => getStatus(issue) === "Overdue",
  ).length;

  const filteredIssues = issues
    .filter((issue) => {
      const student = getStudent(issue.studentId);
      const component = getComponent(issue.componentId);

      const status = getStatus(issue);

      const matchesFilter = filter === "All" || status === filter;

      const matchesSearch = [
        getIssueId(issue.id),
        student?.name,
        student?.rollNo,
        component?.name,
        status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => b.id - a.id);

  function escapeCSV(value) {
    let text = String(value ?? "");

    // Prevent spreadsheet formula injection.
    if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  }

  function exportCSV() {
    const headers = [
      "Transaction ID",
      "Student",
      "Roll Number",
      "Component",
      "Quantity",
      "Issued On",
      "Due Date",
      "Returned On",
      "Status",
    ];

    const rows = filteredIssues.map((issue) => {
      const student = getStudent(issue.studentId);
      const component = getComponent(issue.componentId);

      return [
        getIssueId(issue.id),
        student?.name || `Student #${issue.studentId}`,
        student?.rollNo || "",
        component?.name || `Asset #${issue.componentId}`,
        issue.quantity,
        issue.issuedOn,
        issue.dueOn,
        issue.returnedOn || "",
        getStatus(issue),
      ];
    });

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `SpareTrack-Transactions-${today}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const statistics = [
    {
      label: "Total transactions",
      value: issues.length,
      icon: ClipboardList,
      color: "green",
    },
    {
      label: "Returned",
      value: returnedCount,
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Borrowed",
      value: borrowedCount,
      icon: Package,
      color: "blue",
    },
    {
      label: "Overdue",
      value: overdueCount,
      icon: Clock,
      color: "red",
    },
  ];

  return (
    <div className="history-page">
      <div className="history-header">
        <div>
          <span className="history-eyebrow">ACTIVITY & RECORDS</span>

          <h1>Transaction history</h1>

          <p>
            Monitor and audit all laboratory asset borrowing and returning
            activities.
          </p>
        </div>

        <button
          className="history-export"
          onClick={exportCSV}
          disabled={loading || Boolean(error) || filteredIssues.length === 0}
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="history-stats">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="history-stat" key={stat.label}>
              <div className={`history-icon ${stat.color}`}>
                <Icon size={23} />
              </div>

              <p>{stat.label}</p>
              <h2>{stat.value}</h2>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="history-error" role="alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="history-table-card">
        <div className="history-table-header">
          <div>
            <h3>Transaction records</h3>

            <p>{filteredIssues.length} records found</p>
          </div>

          <div className="history-actions">
            <div className="history-search">
              <Search size={18} />

              <input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="history-refresh"
              onClick={loadData}
              disabled={loading}
              title="Refresh transactions"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        <div className="history-filters">
          {["All", "Returned", "Borrowed", "Overdue"].map((item) => (
            <button
              key={item}
              className={`history-filter ${filter === item ? "active" : ""}`}
              onClick={() => setFilter(item)}
            >
              {item === "All" ? "All records" : item}
            </button>
          ))}
        </div>

        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Student</th>
                <th>Component</th>
                <th>Quantity</th>
                <th>Issued on</th>
                <th>Due date</th>
                <th>Returned on</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="history-empty">
                    Loading transaction records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="8" className="history-empty">
                    Records unavailable. Please refresh.
                  </td>
                </tr>
              ) : filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan="8" className="history-empty">
                    <ClipboardList size={38} />

                    <h3>No transactions found</h3>

                    <p>Try changing your search or filter.</p>
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => {
                  const student = getStudent(issue.studentId);

                  const component = getComponent(issue.componentId);

                  const status = getStatus(issue);

                  return (
                    <tr key={issue.id}>
                      <td className="history-id">{getIssueId(issue.id)}</td>

                      <td>
                        <div className="history-person">
                          <strong>
                            {student?.name || `Student #${issue.studentId}`}
                          </strong>

                          <small>{student?.rollNo}</small>
                        </div>
                      </td>

                      <td>
                        {component?.name || `Asset #${issue.componentId}`}
                      </td>

                      <td>{issue.quantity}</td>

                      <td>{formatDate(issue.issuedOn)}</td>

                      <td>{formatDate(issue.dueOn)}</td>

                      <td>{formatDate(issue.returnedOn)}</td>

                      <td>
                        <span
                          className={`history-status ${status.toLowerCase()}`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="history-footer">
          Showing {filteredIssues.length} of {issues.length} transactions
        </div>
      </div>
    </div>
  );
}
