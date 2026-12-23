import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("itsm_auth") === "true"
  );
  const [loginEmail, setLoginEmail] = useState("admin@itsm.com");
  const [loginPassword, setLoginPassword] = useState("admin123");
  const [loginError, setLoginError] = useState("");

  // Navigation State
  const [activeTab, setActiveTab] = useState("dashboard");

  // Dashboard Data State
  const [devices, setDevices] = useState([]);
  const [health, setHealth] = useState({ api: "Checking...", db: "Checking..." });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState({
    name: "",
    asset_id: "",
    assigned_to: "",
    status: "Active",
  });

  // Check API & DB Health
  const fetchHealth = async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setHealth({
        api: data.api === "Connected" ? "Connected" : "Disconnected",
        db: data.database === "Healthy" ? "Healthy" : "Unhealthy",
      });
    } catch {
      setHealth({ api: "Disconnected", db: "Unhealthy" });
    }
  };

  // Load devices
  const fetchDevices = async () => {
    try {
      const res = await fetch("/api/devices");
      const data = await res.json();
      setDevices(Array.isArray(data) ? data : []);
    } catch {
      setDevices([]);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchHealth();
      fetchDevices();
    }
  }, [isLoggedIn]);

  // Handle Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail === "admin@itsm.com" && loginPassword === "admin123") {
      localStorage.setItem("itsm_auth", "true");
      setIsLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Invalid email or password. Use admin@itsm.com / admin123");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("itsm_auth");
    setIsLoggedIn(false);
  };

  // Add Device
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setForm({ name: "", asset_id: "", assigned_to: "", status: "Active" });
      fetchDevices();
    } catch (err) {
      console.error("Error adding device:", err);
    }
  };

  // Delete Device
  const handleDelete = async (id) => {
    try {
      await fetch(`/api/devices/${id}`, { method: "DELETE" });
      fetchDevices();
    } catch (err) {
      console.error("Error deleting device:", err);
    }
  };

  const filteredDevices = devices.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.asset_id.toLowerCase().includes(search.toLowerCase()) ||
      d.assigned_to.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // --- LOGIN PAGE ---
  if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-visual">
            <img
              src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80"
              alt="Data Center Infrastructure"
              className="login-bg-img"
            />
            <div className="login-overlay">
              <div className="brand-badge">ITSM CLOUD PORTAL</div>
              <h2>Enterprise IT Service & Device Management</h2>
              <p>
                Centralized asset lifecycle tracking powered by Microsoft Azure
                3-Tier Architecture, React, FastAPI & PostgreSQL.
              </p>
              <div className="login-features">
                <span>✓ Real-time Asset Tracking</span>
                <span>✓ Private VNet Security</span>
                <span>✓ Automated DevSecOps CI/CD</span>
              </div>
            </div>
          </div>

          <div className="login-form-panel">
            <div className="login-card">
              <h1>Welcome back</h1>
              <p className="login-subtitle">
                Sign in with your administrator account to continue.
              </p>

              {loginError && <div className="error-alert">{loginError}</div>}

              <form onSubmit={handleLogin}>
                <div className="input-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="admin@itsm.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="login-btn">
                  Sign In to Portal
                </button>
              </form>

              <div className="demo-creds">
                <strong>Demo Credentials:</strong> admin@itsm.com / admin123
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN DASHBOARD ---
  const activeCount = devices.filter((d) => d.status === "Active").length;
  const repairCount = devices.filter((d) => d.status === "Repair").length;
  const retiredCount = devices.filter((d) => d.status === "Retired").length;

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-box">IT</div>
          <div>
            <h3>ITSM Portal</h3>
            <span>Azure 3-Tier</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={activeTab === "dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard Overview
          </button>
          <button
            className={activeTab === "assets" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveTab("assets")}
          >
            Device Inventory
          </button>
          <button
            className={activeTab === "architecture" ? "nav-item active" : "nav-item"}
            onClick={() => setActiveTab("architecture")}
          >
            System Status
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <img
              src="https://ui-avatars.com/api/?name=Manas+Kar&background=0284c7&color=fff"
              alt="Admin"
            />
            <div>
              <strong>Manas Kar</strong>
              <span>Admin • DevSecOps</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>IT Service & Device Management</h1>
            <p className="topbar-sub">
              Manage enterprise hardware, assignments, and live cloud health
            </p>
          </div>
          <div className="badges">
            <span className={`badge ${health.api === "Connected" ? "ok" : "err"}`}>
              <span className="dot"></span> API: {health.api}
            </span>
            <span className={`badge ${health.db === "Healthy" ? "ok" : "err"}`}>
              <span className="dot"></span> DB: {health.db}
            </span>
          </div>
        </header>

        {/* Hero Banner */}
        <section className="hero-banner">
          <div>
            <h2>Hardware Asset Control Center</h2>
            <p>Track, assign, and audit company laptops and IT devices in real time.</p>
          </div>
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80"
            alt="Enterprise Workspace"
          />
        </section>

        {/* KPI Cards */}
        <section className="summary-grid">
          <div className="kpi-card blue">
            <span>Total Devices</span>
            <h2>{devices.length}</h2>
            <small>Registered in inventory</small>
          </div>
          <div className="kpi-card green">
            <span>Active Devices</span>
            <h2>{activeCount}</h2>
            <small>Currently assigned & running</small>
          </div>
          <div className="kpi-card amber">
            <span>In Repair</span>
            <h2>{repairCount}</h2>
            <small>Pending maintenance</small>
          </div>
          <div className="kpi-card slate">
            <span>Retired</span>
            <h2>{retiredCount}</h2>
            <small>Decommissioned assets</small>
          </div>
        </section>

        {/* Add Device Panel */}
        <section className="panel">
          <h3>Register New Device</h3>
          <form className="add-form" onSubmit={handleSubmit}>
            <input
              placeholder="Device Name (e.g. Dell Latitude 5420)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              placeholder="Asset ID (e.g. AST-1001)"
              value={form.asset_id}
              onChange={(e) => setForm({ ...form, asset_id: e.target.value })}
              required
            />
            <input
              placeholder="Assigned Employee"
              value={form.assigned_to}
              onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
              required
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Active">Active</option>
              <option value="Repair">Repair</option>
              <option value="Retired">Retired</option>
            </select>
            <button type="submit" className="primary-btn">
              + Add Device
            </button>
          </form>
        </section>

        {/* Table Panel */}
        <section className="panel">
          <div className="panel-header">
            <h3>Device Inventory</h3>
            <div className="filters">
              <input
                placeholder="Search device, asset ID, or employee..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Repair">Repair</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Device Name</th>
                  <th>Asset ID</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No devices found. Add a device above or connect the Backend API.
                    </td>
                  </tr>
                ) : (
                  filteredDevices.map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.name}</strong></td>
                      <td><code>{d.asset_id}</code></td>
                      <td>{d.assigned_to}</td>
                      <td>
                        <span className={`status ${d.status.toLowerCase()}`}>
                          {d.status}
                        </span>
                      </td>
                      <td>
                        <button className="del-btn" onClick={() => handleDelete(d.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
