import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Package,
  Users,
  Search,
  RefreshCw,
  CheckCircle2,
  Undo2,
  Clock,
} from "lucide-react";
import api from "../services/api";
import "./Overdue.css";

export default function Overdue() {
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [components, setComponents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [issueRes, studentRes, componentRes] = await Promise.all([
        api.get("/issues/overdue"),
        api.get("/students"),
        api.get("/components"),
      ]);

      setIssues(issueRes.data);
      setStudents(studentRes.data);
      setComponents(componentRes.data);
    } catch {
      setError("Unable to load overdue records.");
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

  function daysOverdue(dueOn) {
    const now = new Date();

    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

    const due = Date.parse(`${dueOn}T00:00:00Z`);

    return Math.max(0, Math.floor((today - due) / 86400000));
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const overdueUnits = issues.reduce((sum, issue) => sum + issue.quantity, 0);

  const affectedStudents = new Set(issues.map((issue) => issue.studentId)).size;

  const filteredIssues = issues
    .filter((issue) => {
      const student = getStudent(issue.studentId);
      const component = getComponent(issue.componentId);

      return [
        student?.name,
        student?.rollNo,
        component?.name,
        `ISS-${String(issue.id).padStart(3, "0")}`,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase());
    })
    .sort((a, b) => daysOverdue(b.dueOn) - daysOverdue(a.dueOn));

  async function handleReturn() {
    if (!selected || processing) return;

    setProcessing(true);
    setError("");
    setSuccess("");

    try {
      await api.post(`/issues/${selected.id}/return`);

      setSuccess(
        "Overdue component returned successfully. Inventory restored.",
      );

      setSelected(null);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process return. Please refresh.",
      );

      setSelected(null);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="overdue-page">
      <div className="overdue-header">
        <span className="overdue-eyebrow">DEADLINE MONITORING</span>

        <h1>Overdue management</h1>

        <p>Monitor missed return deadlines and recover laboratory assets.</p>
      </div>

      <div className="overdue-stats">
        <div className="overdue-stat">
          <div className="overdue-icon">
            <AlertTriangle size={23} />
          </div>

          <p>Overdue transactions</p>
          <h2>{issues.length}</h2>
        </div>

        <div className="overdue-stat">
          <div className="overdue-icon">
            <Package size={23} />
          </div>

          <p>Overdue units</p>
          <h2>{overdueUnits}</h2>
        </div>

        <div className="overdue-stat">
          <div className="overdue-icon">
            <Users size={23} />
          </div>

          <p>Affected students</p>
          <h2>{affectedStudents}</h2>
        </div>
      </div>

      {success && (
        <div className="overdue-success" role="status">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {error && (
        <div className="overdue-error" role="alert">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <div className="overdue-warning">
          <AlertTriangle size={21} />

          <div>
            <strong>Attention required</strong>

            <p>
              {issues.length} transaction(s) have passed their return deadline.
            </p>
          </div>
        </div>
      )}

      <div className="overdue-table-card">
        <div className="overdue-table-header">
          <div>
            <h3>Overdue transactions</h3>
            <p>{filteredIssues.length} records found</p>
          </div>

          <div className="overdue-actions">
            <div className="overdue-search">
              <Search size={18} />

              <input
                placeholder="Search records..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="overdue-refresh"
              onClick={loadData}
              disabled={loading || processing}
              title="Refresh records"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        <div className="overdue-table-wrapper">
          <table className="overdue-table">
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Student</th>
                <th>Component</th>
                <th>Quantity</th>
                <th>Due date</th>
                <th>Delay</th>
                <th>Priority</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="overdue-empty">
                    Loading overdue records...
                  </td>
                </tr>
              ) : error && issues.length === 0 ? (
                <tr>
                  <td colSpan="8" className="overdue-empty">
                    Records unavailable. Please refresh.
                  </td>
                </tr>
              ) : filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan="8" className="overdue-empty">
                    <div className="overdue-empty-icon">
                      <CheckCircle2 size={38} />
                    </div>

                    <h3>
                      {search
                        ? "No matching records"
                        : "Everything is on track!"}
                    </h3>

                    <p>
                      {search
                        ? "Try a different search."
                        : "There are no overdue laboratory assets."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => {
                  const student = getStudent(issue.studentId);

                  const component = getComponent(issue.componentId);

                  const days = daysOverdue(issue.dueOn);

                  const priority =
                    days >= 7 ? "high" : days >= 3 ? "medium" : "low";

                  return (
                    <tr key={issue.id}>
                      <td>
                        ISS-
                        {String(issue.id).padStart(3, "0")}
                      </td>

                      <td>
                        <div className="overdue-person">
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

                      <td>{formatDate(issue.dueOn)}</td>

                      <td>
                        <span className="overdue-delay">
                          <Clock size={14} />
                          {days} {days === 1 ? "day" : "days"}
                        </span>
                      </td>

                      <td>
                        <span className={`overdue-priority ${priority}`}>
                          {priority === "high"
                            ? "High"
                            : priority === "medium"
                              ? "Medium"
                              : "Low"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="overdue-btn"
                          disabled={processing}
                          onClick={() => setSelected(issue)}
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

        <div className="overdue-footer">
          Showing {filteredIssues.length} of {issues.length} overdue
          transactions
        </div>
      </div>

      {selected && (
        <div className="overdue-overlay">
          <div
            className="overdue-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="overdue-modal-title"
          >
            <div className="overdue-icon">
              <Undo2 size={25} />
            </div>

            <h2 id="overdue-modal-title">Confirm overdue return</h2>

            <p>
              Return all borrowed units and restore the available inventory.
            </p>

            <div className="overdue-details">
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
                <span>Quantity</span>
                <strong>{selected.quantity} units</strong>
              </div>

              <div>
                <span>Days overdue</span>
                <strong>{daysOverdue(selected.dueOn)} days</strong>
              </div>
            </div>

            <div className="overdue-modal-actions">
              <button
                className="overdue-cancel"
                disabled={processing}
                onClick={() => setSelected(null)}
              >
                Cancel
              </button>

              <button
                className="overdue-btn"
                disabled={processing}
                onClick={handleReturn}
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
