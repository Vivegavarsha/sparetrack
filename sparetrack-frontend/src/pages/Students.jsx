import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Package,
  AlertTriangle,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";
import "./Students.css";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [issues, setIssues] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    rollNo: "",
    password: "",
  });

  const today = new Date();

  const todayString =
    today.getFullYear() +
    "-" +
    String(today.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(today.getDate()).padStart(2, "0");

  // Fetch students and borrowing records

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [studentResponse, issueResponse] = await Promise.all([
        api.get("/students"),
        api.get("/issues"),
      ]);

      if (
        !Array.isArray(studentResponse.data) ||
        !Array.isArray(issueResponse.data)
      ) {
        throw new Error("Unexpected API response");
      }

      setStudents(studentResponse.data);
      setIssues(issueResponse.data);
    } catch (err) {
      setError("Unable to load student records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Prevent background scrolling when modal is open

  useEffect(() => {
    if (!showModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showModal]);

  // Calculate student statistics

  const activeIssues = issues.filter((issue) => !issue.returnedOn);

  const overdueIssues = activeIssues.filter(
    (issue) => issue.dueOn < todayString,
  );

  const borrowingStudents = new Set(
    activeIssues.map((issue) => issue.studentId),
  ).size;

  const overdueStudents = new Set(overdueIssues.map((issue) => issue.studentId))
    .size;

  // Search students

  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase().trim();

    return (
      (student.name || "").toLowerCase().includes(query) ||
      (student.rollNo || "").toLowerCase().includes(query)
    );
  });

  // Calculate borrowed quantity

  const getBorrowedQuantity = (studentId) => {
    return activeIssues
      .filter((issue) => issue.studentId === studentId)
      .reduce((total, issue) => total + issue.quantity, 0);
  };

  // Determine student status

  const getStudentStatus = (studentId) => {
    if (overdueIssues.some((issue) => issue.studentId === studentId)) {
      return "Overdue";
    }

    if (activeIssues.some((issue) => issue.studentId === studentId)) {
      return "Borrowing";
    }

    return "Clear";
  };

  // Open registration modal

  const openModal = () => {
    setForm({
      name: "",
      rollNo: "",
      password: "",
    });

    setFormError("");
    setSuccess("");
    setShowPassword(false);
    setShowModal(true);
  };

  // Close registration modal

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setShowPassword(false);
    setFormError("");

    setForm({
      name: "",
      rollNo: "",
      password: "",
    });
  };

  // Handle form inputs

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Register student and create login account

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setFormError("");
    setSuccess("");

    const name = form.name.trim();
    const rollNo = form.rollNo.trim().toUpperCase();
    const password = form.password;

    if (!name || !rollNo) {
      setFormError("Enter student name and roll number.");
      return;
    }

    if (name.length > 100) {
      setFormError("Student name is too long.");
      return;
    }

    if (rollNo.length > 20) {
      setFormError("Roll number is too long.");
      return;
    }

    if (password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setFormError("Password exceeds the maximum length.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/students", {
        name,
        rollNo,
        password,
      });

      setSuccess(`Student ${rollNo} and login account created successfully.`);

      setForm({
        name: "",
        rollNo: "",
        password: "",
      });

      setShowModal(false);
      setShowPassword(false);

      await loadData();
    } catch (err) {
      const status = err.response?.status;

      if (status === 409) {
        setFormError("This roll number or username already exists.");
      } else if (status === 400) {
        setFormError("Invalid student details or password.");
      } else if (status === 401) {
        setFormError("Authentication failed. Please log in again.");
      } else if (status === 403) {
        setFormError("You do not have permission to create student accounts.");
      } else if (!err.response) {
        setFormError(
          "Cannot connect to the server. Check whether the backend is running.",
        );
      } else {
        setFormError(
          `Unable to create student account. Server error: ${status}.`,
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="st-page">
      {/* Page header */}

      <div className="st-header">
        <div>
          <p className="st-eyebrow">USER MANAGEMENT</p>

          <h1>Student management</h1>

          <p className="st-subtitle">
            Manage student profiles, login accounts and borrowing activity.
          </p>
        </div>

        <button type="button" className="st-primary-btn" onClick={openModal}>
          <UserPlus size={18} />
          Add Student
        </button>
      </div>

      {/* Statistics */}

      <div className="st-stats">
        <div className="st-stat-card">
          <Users size={22} />
          <span>Registered students</span>
          <h2>{students.length}</h2>
        </div>

        <div className="st-stat-card">
          <Package size={22} />
          <span>Borrowing students</span>
          <h2>{borrowingStudents}</h2>
        </div>

        <div className="st-stat-card">
          <AlertTriangle size={22} />
          <span>Overdue students</span>
          <h2>{overdueStudents}</h2>
        </div>
      </div>

      {/* Success notification */}

      {success && (
        <div className="st-success" role="status">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* Error notification */}

      {error && (
        <div className="st-error" role="alert">
          {error}
        </div>
      )}

      {/* Student directory */}

      <div className="st-table-card">
        <div className="st-toolbar">
          <div>
            <h2>Student directory</h2>

            <p>{filteredStudents.length} student records</p>
          </div>

          <div className="st-toolbar-actions">
            <div className="st-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search name or roll number..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <button
              type="button"
              className="st-secondary-btn"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>
        </div>

        {/* Student table */}

        <div className="st-table-wrapper">
          <table className="st-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student name</th>
                <th>Roll number</th>
                <th>Borrowed units</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading student records...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5">No students found.</td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const status = getStudentStatus(student.id);

                  return (
                    <tr key={student.id}>
                      <td>
                        STU-
                        {String(student.id).padStart(3, "0")}
                      </td>

                      <td>
                        <div className="st-student-name">
                          <div className="st-avatar">
                            {(student.name || "?").charAt(0).toUpperCase()}
                          </div>

                          <strong>{student.name}</strong>
                        </div>
                      </td>

                      <td>{student.rollNo}</td>

                      <td>{getBorrowedQuantity(student.id)}</td>

                      <td>
                        <span className={"st-status " + status.toLowerCase()}>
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
      </div>

      {/* Registration modal using React Portal */}

      {showModal &&
        createPortal(
          <div
            className="st-modal-overlay"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <div
              className="st-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="student-modal-title"
            >
              {/* Modal header */}

              <div className="st-modal-header">
                <div>
                  <h2 id="student-modal-title">Register new student</h2>

                  <p>Create a student profile and login account.</p>
                </div>

                <button
                  type="button"
                  className="st-close-btn"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label="Close"
                >
                  <X size={22} />
                </button>
              </div>

              {/* Registration form */}

              <form onSubmit={handleSubmit}>
                {/* Student name */}

                <div className="st-form-group">
                  <label htmlFor="student-name">Student name</label>

                  <input
                    id="student-name"
                    type="text"
                    name="name"
                    placeholder="Enter full name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    autoComplete="off"
                    autoFocus
                    disabled={saving}
                    required
                  />
                </div>

                {/* Roll number */}

                <div className="st-form-group">
                  <label htmlFor="student-roll">Roll number</label>

                  <input
                    id="student-roll"
                    type="text"
                    name="rollNo"
                    placeholder="Enter roll number"
                    value={form.rollNo}
                    onChange={handleChange}
                    maxLength={20}
                    autoComplete="off"
                    disabled={saving}
                    required
                  />

                  <small>This will be the student's login username.</small>
                </div>

                {/* Password field */}

                <div className="st-form-group">
                  <label htmlFor="student-password">Initial password</label>

                  <div className="st-password-wrapper">
                    <input
                      id="student-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Minimum 8 characters"
                      value={form.password}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
                      disabled={saving}
                      required
                    />

                    <button
                      type="button"
                      className="st-password-toggle"
                      onClick={() => setShowPassword((previous) => !previous)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      disabled={saving}
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>

                  <small>Use a unique password for each student.</small>
                </div>

                {/* Security information */}

                <div className="st-security-note">
                  <ShieldCheck size={21} />

                  <span>
                    Login passwords are stored using BCrypt password hashing.
                  </span>
                </div>

                {/* Registration errors */}

                {formError && (
                  <div className="st-error" role="alert">
                    {formError}
                  </div>
                )}

                {/* Modal buttons */}

                <div className="st-modal-actions">
                  <button
                    type="button"
                    className="st-secondary-btn"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="st-primary-btn"
                    disabled={saving}
                  >
                    <UserPlus size={17} />

                    {saving ? "Creating account..." : "Create student account"}
                  </button>
                </div>
              </form>
            </div>
          </div>,

          document.body,
        )}
    </div>
  );
}
