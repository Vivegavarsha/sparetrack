import { useState, useEffect } from "react";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import api, { setCredentials, clearCredentials } from "./services/api";
import {
  Boxes,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Activity,
  Layers,
  ArrowUpRight,
  LogOut,
} from "lucide-react";
import { BRAND } from "./config";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    document.title = `${BRAND.name} | Workspace`;
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    clearCredentials();

    try {
      const response = await api.get("/auth/me", {
        auth: {
          username: username.trim(),
          password: password,
        },
      });

      setCredentials(username.trim(), password);
      setUser(response.data);
      setPassword("");
      setShowPassword(false);
    } catch (err) {
      clearCredentials();

      if (err.response?.status === 401) {
        setError("Invalid username or password.");
      } else if (err.response?.status === 403) {
        setError("Access denied.");
      } else {
        setError("Unable to connect. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearCredentials();
    setUser(null);
    setUsername("");
    setPassword("");
    setError("");
    setShowPassword(false);
  };

  if (user) {
    const isAdmin = user.roles.includes("ROLE_ADMIN");
    if (isAdmin) {
      return <AdminDashboard user={user} onLogout={handleLogout} />;
    }
    if (user.roles.includes("ROLE_STUDENT")) {
      return <StudentDashboard user={user} onLogout={handleLogout} />;
    }

    return (
      <div className="success-page">
        <div className="success-card">
          <ShieldCheck size={48} color="#059669" />
          <h1>Welcome, {user.username}</h1>

          <p>{isAdmin ? "Administrator Workspace" : "Student Workspace"}</p>

          <p>Authentication successful.</p>

          <button className="login-button" onClick={handleLogout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="login-layout">
      <section className="brand-panel">
        <div className="brand-header">
          <div className="brand-logo">
            <Boxes size={28} />
          </div>

          <span className="brand-name">
            {BRAND.name}
            <span>.</span>
          </span>
        </div>

        <div className="hero-content">
          <div className="eyebrow">
            <span className="status-dot"></span>
            INTELLIGENT LAB OPERATIONS
          </div>

          <h1>
            Every component.
            <br />
            Every movement.
            <br />
            <span>In control.</span>
          </h1>

          <p>
            One unified workspace to manage laboratory inventory, track assets
            and simplify borrowing operations.
          </p>

          <div className="preview-card">
            <div className="preview-header">
              <span>Workspace capabilities</span>
              <Activity size={19} />
            </div>

            <div className="feature-grid">
              <div className="feature-card">
                <Boxes size={23} />
                <strong>Inventory</strong>
                <small>Asset management</small>
              </div>

              <div className="feature-card">
                <Layers size={23} />
                <strong>Tracking</strong>
                <small>Issue and return</small>
              </div>

              <div className="feature-card">
                <ShieldCheck size={23} />
                <strong>Access</strong>
                <small>Role-based control</small>
              </div>
            </div>

            <div className="preview-footer">
              <span>Centralized laboratory workspace</span>
              <ArrowUpRight size={17} />
            </div>
          </div>
        </div>

        <div className="brand-footer">
          <ShieldCheck size={17} />
          Designed for accountable laboratory operations
        </div>
      </section>

      <section className="form-panel">
        <div className="login-container">
          <div className="form-eyebrow">YOUR WORKSPACE / SIGN IN</div>

          <h2>Welcome back.</h2>

          <p className="form-description">
            Enter your credentials to access your workspace.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="username">Username</label>

            <div className="input-wrapper">
              <User size={19} />

              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="password">Password</label>

            <div className="input-wrapper">
              <Lock size={19} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Verifying credentials..." : "Access workspace"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="help-text">
            Need access? Contact your laboratory administrator.
          </div>

          <div className="form-footer">
            © {new Date().getFullYear()} {BRAND.name}
            <br />
            {BRAND.description}
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
