import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [devices, setDevices] = useState([]);
  const [health, setHealth] = useState({ api: "Checking...", db: "Checking..." });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState({ name: "", asset_id: "", assigned_to: "", status: "Active" });

  // Check API & DB Health on load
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

  // Load devices from PostgreSQL via FastAPI
  const fetchDevices = async () => {
    try {
      const res = await fetch("/api/devices");
      const data = await res.json();
      setDevices(data);
    } catch (err) {
      console.error("Failed to load devices:", err);
    }
  };

  useEffect(() => {
    fetchHealth();
    fetchDevices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch("/api/devices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", asset_id: "", assigned_to: "", status: "Active" });
    fetchDevices();
  };

  const handleDelete = async (id) => {
    await fetch(`/api/devices/${id}`, { method: "DELETE" });
    fetchDevices();
  };

  const filteredDevices = devices.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.asset_id.toLowerCase().includes(search.toLowerCase()) ||
      d.assigned_to.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container">
      <header className="header">
        <h1>IT Service & Device Portal</h1>
        <div className="badges">
          <span className={`badge ${health.api === "Connected" ? "ok" : "err"}`}>
            API: {health.api}
          </span>
          <span className={`badge ${health.db === "Healthy" ? "ok" : "err"}`}>
            DB: {health.db}
          </span>
        </div>
      </header>

      <div className="summary">
        <div className="card"><h3>Total Devices</h3><p>{devices.length}</p></div>
        <div className="card"><h3>Active</h3><p>{devices.filter(d => d.status === "Active").length}</p></div>
        <div className="card"><h3>In Repair</h3><p>{devices.filter(d => d.status === "Repair").length}</p></div>
      </div>

      <form className="add-form" onSubmit={handleSubmit}>
        <input placeholder="Device Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
        <input placeholder="Asset ID" value={form.asset_id} onChange={e => setForm({...form, asset_id: e.target.value})} required />
        <input placeholder="Assigned To" value={form.assigned_to} onChange={e => setForm({...form, assigned_to: e.target.value})} required />
        <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
          <option value="Active">Active</option>
          <option value="Repair">Repair</option>
          <option value="Retired">Retired</option>
        </select>
        <button type="submit">+ Add Device</button>
      </form>

      <div className="filters">
        <input placeholder="Search by name, asset ID, or user..." value={search} onChange={e => setSearch(e.target.value)} />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Repair">Repair</option>
          <option value="Retired">Retired</option>
        </select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Device Name</th><th>Asset ID</th><th>Assigned To</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredDevices.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.asset_id}</td>
              <td>{d.assigned_to}</td>
              <td><span className={`status ${d.status.toLowerCase()}`}>{d.status}</span></td>
              <td><button className="del-btn" onClick={() => handleDelete(d.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
