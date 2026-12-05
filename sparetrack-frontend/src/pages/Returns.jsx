import { useEffect, useState } from "react";
import {
  Package,
  Clock,
  ClipboardList,
  Search,
  RefreshCw,
  Undo2,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import "./Returns.css";

export default function Returns({ onRefresh }) {
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [components, setComponents] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState("");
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
      setError("Unable to load borrowing records.");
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

  const activeIssues = issues.filter((issue) => !issue.returnedOn);

  const borrowedUnits = activeIssues.reduce(
    (total, issue) => total + issue.quantity,
    0,
  );

  const overdueCount = activeIssues.filter(
    (issue) => issue.dueOn < today,
  ).length;

  const filteredIssues = activeIssues.filter((issue) => {
    const student = getStudent(issue.studentId);
    const component = getComponent(issue.componentId);

    const searchableText = [
      student?.name,
      student?.rollNo,
      component?.name,
      `ISS-${String(issue.id).padStart(3, "0")}`,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(search.trim().toLowerCase());
  });

  function formatDate(date) {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  async function handleReturn() {
    if (!selected || processing) return;

    setProcessing(true);
    setError("");
    setSuccess("");

    try {
      await api.post(`/issues/${selected.id}/return`);

      setSuccess(
        `${selected.quantity} unit(s) returned successfully. Inventory updated.`,
      );

      setSelected(null);

      await loadData();

      if (onRefresh) {
        try {
          await onRefresh();
        } catch {
          setError("Return saved, but dashboard refresh failed.");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process return. Please refresh the records.",
      );

      setSelected(null);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="returns-page">
      <div className="returns-header">
        <span className="returns-eyebrow">ASSET RECOVERY</span>

        <h1>Return management</h1>

        <p>Track borrowed laboratory assets and process component returns.</p>
      </div>

      <div className="returns-stats">
        <div className="returns-stat">
          <div className="returns-icon">
            <ClipboardList size={23} />
          </div>
          <p>Active issues</p>
          <h2>{activeIssues.length}</h2>
        </div>

        <div className="returns-stat">
          <div className="returns-icon">
            <Package size={23} />
          </div>
          <p>Borrowed units</p>
          <h2>{borrowedUnits}</h2>
        </div>

        <div className="returns-stat">
          <div className="returns-icon danger">
            <Clock size={23} />
          </div>
          <p>Overdue returns</p>
          <h2>{overdueCount}</h2>
        </div>
      </div>

      {success && (
        <div className="returns-success" role="status">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {error && (
        <div className="returns-error" role="alert">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="returns-table-card">
        <div className="returns-table-header">
          <div>
            <h3>Pending returns</h3>
            <p>{filteredIssues.length} borrowing records</p>
          </div>

          <div className="returns-actions">
            <div className="returns-search">
              <Search size={18} />
              <input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="returns-refresh"
              onClick={loadData}
              disabled={loading || processing}
              title="Refresh records"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        <div className="returns-table-wrapper">
          <table className="returns-table">
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Student</th>
                <th>Component</th>
                <th>Quantity</th>
                <th>Issued on</th>
                <th>Due date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="returns-empty">
                    Loading borrowing records...
                  </td>
                </tr>
              ) : filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan="8" className="returns-empty">
                    <Package size={35} />

                    <h3>{search ? "No matching records" : "All caught up!"}</h3>

                    <p>
                      {search
                        ? "Try a different search."
                        : "No pending component returns."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => {
                  const student = getStudent(issue.studentId);

                  const component = getComponent(issue.componentId);

                  const overdue = issue.dueOn < today;

                  return (
                    <tr key={issue.id}>
                      <td>
                        ISS-
                        {String(issue.id).padStart(3, "0")}
                      </td>

                      <td>
                        <div className="returns-person">
                          <strong>
                            {student?.name || `Student #${issue.studentId}`}
                          </strong>

                          <small>{student?.rollNo}</small>
                        </div>
                      </td>

                      <td>
                        <strong>
                          {component?.name || `Asset #${issue.componentId}`}
                        </strong>
                      </td>

                      <td>{issue.quantity}</td>

                      <td>{formatDate(issue.issuedOn)}</td>

                      <td>{formatDate(issue.dueOn)}</td>

                      <td>
                        <span
                          className={`returns-status ${
                            overdue ? "late" : "pending"
                          }`}
                        >
                          {overdue ? "Overdue" : "Borrowed"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="returns-btn"
                          disabled={processing}
                          onClick={() => {
                            setError("");
                            setSelected(issue);
                          }}
                        >
                          <Undo2 size={15} />
                          Return
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="returns-footer">
          Showing {filteredIssues.length} of {activeIssues.length} active
          transactions
        </div>
      </div>

      {selected && (
        <div className="returns-overlay">
          <div
            className="returns-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="return-title"
          >
            <div className="returns-modal-header">
              <div className="returns-modal-icon">
                <Undo2 size={25} />
              </div>

              <button
                className="returns-close"
                disabled={processing}
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <h2 id="return-title">Confirm asset return</h2>

            <p>Verify the following details before completing the return.</p>

            <div className="returns-details">
              <div>
                <span>Student</span>
                <strong>
                  {getStudent(selected.studentId)?.name ||
                    `Student #${selected.studentId}`}
                </strong>
              </div>

              <div>
                <span>Component</span>
                <strong>
                  {getComponent(selected.componentId)?.name ||
                    `Asset #${selected.componentId}`}
                </strong>
              </div>

              <div>
                <span>Returning quantity</span>
                <strong>{selected.quantity} units</strong>
              </div>

              <div>
                <span>Return date</span>
                <strong>{formatDate(today)}</strong>
              </div>
            </div>

            <div className="returns-note">
              All borrowed units in this transaction will be restored to
              inventory.
            </div>

            <div className="returns-modal-actions">
              <button
                className="returns-cancel"
                disabled={processing}
                onClick={() => setSelected(null)}
              >
                Cancel
              </button>

              <button
                className="returns-btn"
                onClick={handleReturn}
                disabled={processing}
              >
                <CheckCircle2 size={17} />

                {processing ? "Processing..." : "Confirm return"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
