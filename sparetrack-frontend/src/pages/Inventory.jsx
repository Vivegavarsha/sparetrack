import { useState, useEffect } from "react";
import {
  Boxes,
  PackageCheck,
  Package,
  ArrowUpRight,
  Search,
  Plus,
  X,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import "./Inventory.css";

export default function Inventory() {
  const [components, setComponents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchComponents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/components");
      setComponents(response.data);
    } catch (err) {
      setError("Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComponents();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError("");

    const qty = Number(quantity);

    if (!name.trim() || !Number.isInteger(qty) || qty <= 0) {
      setFormError("Enter a component name and a valid quantity.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/components", {
        name: name.trim(),
        quantity: qty,
      });

      setShowModal(false);
      setName("");
      setQuantity("");
      setSuccess("Component added successfully!");

      await fetchComponents();
    } catch (err) {
      if (err.response?.status === 409) {
        setFormError("This component already exists.");
      } else {
        setFormError("Unable to add component.");
      }
    } finally {
      setSaving(false);
    }
  };

  const totalUnits = components.reduce(
    (sum, item) => sum + Number(item.totalQty),
    0,
  );

  const availableUnits = components.reduce(
    (sum, item) => sum + Number(item.availableQty),
    0,
  );

  const borrowedUnits = totalUnits - availableUnits;

  const filteredComponents = components.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase().trim()),
  );

  const stats = [
    {
      label: "Component types",
      value: components.length,
      icon: Boxes,
    },
    {
      label: "Total units",
      value: totalUnits,
      icon: Package,
    },
    {
      label: "Available units",
      value: availableUnits,
      icon: PackageCheck,
    },
    {
      label: "Borrowed units",
      value: borrowedUnits,
      icon: ArrowUpRight,
    },
  ];

  const getStatus = (item) => {
    if (item.availableQty === 0) {
      return {
        label: "Out of stock",
        className: "out-of-stock",
      };
    }

    if (item.availableQty <= item.totalQty * 0.2) {
      return {
        label: "Low stock",
        className: "low-stock",
      };
    }

    return {
      label: "In stock",
      className: "in-stock",
    };
  };

  return (
    <section className="inventory-page">
      <div className="inventory-heading">
        <div>
          <div className="inventory-eyebrow">ASSET MANAGEMENT</div>

          <h1>Component inventory</h1>

          <p>Manage, monitor and organize laboratory assets.</p>
        </div>

        <button
          className="inventory-primary"
          onClick={() => {
            setFormError("");
            setName("");
            setQuantity("");
            setShowModal(true);
          }}
        >
          <Plus size={19} />
          Add component
        </button>
      </div>

      {success && (
        <div className="inventory-success" role="status">
          <CheckCircle2 size={19} />
          <span>{success}</span>

          <button
            aria-label="Dismiss notification"
            onClick={() => setSuccess("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="inventory-error" role="alert">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="inventory-stats">
        {stats.map((stat) => (
          <div className="inventory-stat-card" key={stat.label}>
            <div className="inventory-stat-icon">
              <stat.icon size={22} />
            </div>

            <p>{stat.label}</p>
            <h2>{loading || error ? "—" : stat.value}</h2>
          </div>
        ))}
      </div>

      <div className="inventory-table-card">
        <div className="inventory-toolbar">
          <div>
            <h3>All components</h3>
            <p>{filteredComponents.length} records found</p>
          </div>

          <div className="inventory-actions">
            <div className="inventory-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search components..."
                aria-label="Search components"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="inventory-refresh"
              onClick={fetchComponents}
              disabled={loading}
              title="Refresh inventory"
              aria-label="Refresh inventory"
            >
              <RefreshCw
                size={18}
                className={loading ? "inventory-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="inventory-table-scroll">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Asset ID</th>
                <th>Total quantity</th>
                <th>Available</th>
                <th>Borrowed</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    Loading inventory...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    Unable to retrieve records. Try refreshing.
                  </td>
                </tr>
              ) : filteredComponents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    <Boxes size={32} />
                    <p>No components found.</p>
                  </td>
                </tr>
              ) : (
                filteredComponents.map((item) => {
                  const status = getStatus(item);

                  const percentage =
                    item.totalQty > 0
                      ? (item.availableQty / item.totalQty) * 100
                      : 0;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="inventory-component">
                          <div className="component-icon">
                            <Package size={19} />
                          </div>
                          <strong>{item.name}</strong>
                        </div>
                      </td>

                      <td>AST-{String(item.id).padStart(3, "0")}</td>

                      <td>{item.totalQty}</td>

                      <td>
                        <div className="inventory-stock">
                          <span>
                            {item.availableQty} / {item.totalQty}
                          </span>

                          <div className="inventory-progress">
                            <div
                              style={{
                                width: `${percentage}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>{item.totalQty - item.availableQty}</td>

                      <td>
                        <span
                          className={`inventory-status ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="inventory-table-footer">
          Showing {filteredComponents.length} of {components.length} components
        </div>
      </div>

      {showModal && (
        <div className="inventory-overlay">
          <div
            className="inventory-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-component-title"
          >
            <div className="inventory-modal-header">
              <div className="inventory-stat-icon">
                <Plus size={24} />
              </div>

              <button
                aria-label="Close dialog"
                className="inventory-close"
                disabled={saving}
                onClick={() => setShowModal(false)}
              >
                <X size={22} />
              </button>
            </div>

            <h2 id="add-component-title">Add new component</h2>

            <p>Register a new asset in your laboratory inventory.</p>

            <form onSubmit={handleAdd}>
              <label htmlFor="component-name">Component name</label>

              <input
                id="component-name"
                type="text"
                placeholder="e.g. Raspberry Pi"
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
                required
                autoFocus
              />

              <label htmlFor="component-quantity">Initial quantity</label>

              <input
                id="component-quantity"
                type="number"
                min="1"
                step="1"
                max="2147483647"
                placeholder="e.g. 15"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />

              {formError && (
                <div className="inventory-error" role="alert">
                  {formError}
                </div>
              )}

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-secondary"
                  disabled={saving}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-primary"
                  disabled={saving}
                >
                  <Plus size={17} />
                  {saving ? "Adding..." : "Add component"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
