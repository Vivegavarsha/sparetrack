import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  Package,
  Users,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import "./IssueAssets.css";

export default function IssueAssets({ onRefresh }) {
  const [students, setStudents] = useState([]);
  const [components, setComponents] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [componentId, setComponentId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [dueOn, setDueOn] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

  const selectedComponent = components.find(
    (item) => String(item.id) === componentId,
  );

  const selectedStudent = students.find(
    (item) => String(item.id) === studentId,
  );

  async function loadData() {
    setFetching(true);

    try {
      const [studentResponse, componentResponse] = await Promise.all([
        api.get("/students"),
        api.get("/components"),
      ]);

      setStudents(studentResponse.data);
      setComponents(componentResponse.data);
    } catch {
      setError("Unable to load students or components.");
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleIssue(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!studentId || !componentId || !dueOn) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !selectedComponent ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0 ||
      Number(quantity) > selectedComponent.availableQty
    ) {
      setError("Please enter a valid available quantity.");
      return;
    }

    if (dueOn < today) {
      setError("Due date cannot be in the past.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/issues", {
        studentId: Number(studentId),
        componentId: Number(componentId),
        quantity: Number(quantity),
        dueOn,
      });

      setSuccess("Component issued successfully!");

      setStudentId("");
      setComponentId("");
      setQuantity(1);
      setDueOn("");

      await loadData();

      if (onRefresh) {
        try {
          await onRefresh();
        } catch {
          setError("Issue saved, but dashboard refresh failed.");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to issue component. Please check stock.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="issue-page">
      <div className="issue-header">
        <span className="issue-eyebrow">ASSET ALLOCATION</span>

        <h1>Issue laboratory assets</h1>

        <p>
          Allocate laboratory components to registered students and manage
          return deadlines.
        </p>
      </div>

      {success && (
        <div className="issue-success" role="status">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {error && (
        <div className="issue-error" role="alert">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="issue-layout">
        <div className="issue-card">
          <h3>New asset allocation</h3>
          <p>Complete the details to issue a component.</p>

          <form className="issue-form" onSubmit={handleIssue}>
            <label>
              <span>
                <Users size={16} />
                Select student
              </span>

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              >
                <option value="">Choose a student</option>

                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} — {student.rollNo}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>
                <Package size={16} />
                Select component
              </span>

              <select
                value={componentId}
                onChange={(e) => {
                  setComponentId(e.target.value);
                  setQuantity(1);
                }}
                required
              >
                <option value="">Choose a component</option>

                {components.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                    disabled={item.availableQty === 0}
                  >
                    {item.name} ({item.availableQty} available)
                  </option>
                ))}
              </select>
            </label>

            {selectedComponent && (
              <div className="issue-stock">
                <Package size={18} />

                <span>
                  {selectedComponent.availableQty} units available in inventory
                </span>
              </div>
            )}

            <div className="issue-fields">
              <label>
                <span>Quantity</span>

                <input
                  type="number"
                  min="1"
                  step="1"
                  max={selectedComponent?.availableQty}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </label>

              <label>
                <span>
                  <CalendarDays size={16} />
                  Due date
                </span>

                <input
                  type="date"
                  min={today}
                  value={dueOn}
                  onChange={(e) => setDueOn(e.target.value)}
                  required
                />
              </label>
            </div>

            <button
              className="issue-submit"
              type="submit"
              disabled={loading || fetching}
            >
              <ArrowUpRight size={19} />

              {loading
                ? "Processing allocation..."
                : fetching
                  ? "Loading inventory..."
                  : "Issue component"}
            </button>
          </form>
        </div>

        <div className="issue-card issue-summary">
          <div className="issue-summary-icon">
            <Package size={25} />
          </div>

          <h3>Allocation summary</h3>

          <p>Review the transaction before confirming.</p>

          <div className="issue-summary-row">
            <span>Student</span>
            <strong>{selectedStudent?.name || "Not selected"}</strong>
          </div>

          <div className="issue-summary-row">
            <span>Component</span>
            <strong>{selectedComponent?.name || "Not selected"}</strong>
          </div>

          <div className="issue-summary-row">
            <span>Quantity</span>
            <strong>{quantity || 0}</strong>
          </div>

          <div className="issue-summary-row">
            <span>Due date</span>
            <strong>{dueOn || "Not selected"}</strong>
          </div>

          <div className="issue-summary-row">
            <span>Remaining stock</span>
            <strong>
              {selectedComponent
                ? Math.max(0, selectedComponent.availableQty - Number(quantity))
                : "—"}
            </strong>
          </div>

          <div className="issue-note">
            Inventory will be automatically updated after a successful
            allocation.
          </div>
        </div>
      </div>
    </div>
  );
}
