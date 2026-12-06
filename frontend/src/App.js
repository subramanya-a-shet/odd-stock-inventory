import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import "./App.css";
import TaglineSection from "./TaglineSection";

const api = axios.create({
  baseURL: "",
});

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("asc");

  // Auto-dismiss messages after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Fetch all products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/products");
      setProducts(res.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch products");
    }
    setLoading(false);
  };

  useEffect(() => {
    // Inline initial fetch to avoid referencing external deps
    const run = async () => {
      setLoading(true);
      try {
        const res = await api.get("/products");
        setProducts(res.data);
        setError("");
      } catch (err) {
        setError("Failed to fetch products");
      }
      setLoading(false);
    };
    run();
  }, []);

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Derived list with filter and sorting
  const filteredProducts = useMemo(() => {
    let filtered = products;
    
    // Apply filter
    const q = filter.trim().toLowerCase();
    if (q) {
      filtered = products.filter((p) =>
        String(p.id).includes(q) ||
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }
    
    // Apply sorting
    return filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      // Handle numeric fields
      if (sortField === "id" || sortField === "price" || sortField === "quantity") {
        aVal = Number(aVal);
        bVal = Number(bVal);
      } else {
        // Handle string fields
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }
      
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [products, filter, sortField, sortDirection]);

  const totalUnits = useMemo(
    () => products.reduce((total, product) => total + Number(product.quantity || 0), 0),
    [products]
  );
  const catalogValue = useMemo(
    () =>
      products.reduce(
        (total, product) => total + Number(product.price || 0) * Number(product.quantity || 0),
        0
      ),
    [products]
  );

  // Handle form input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Reset form
  const resetForm = () => {
    setForm({ id: "", name: "", description: "", price: "", quantity: "" });
    setEditId(null);
  };

  // Create or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      if (editId) {
        await api.put(`/product/${editId}`, {
          ...form,
          id: Number(form.id),
          price: Number(form.price),
          quantity: Number(form.quantity),
        });
        setMessage("Product updated successfully");
      } else {
        await api.post("/product", {
          ...form,
          id: Number(form.id),
          price: Number(form.price),
          quantity: Number(form.quantity),
        });
        setMessage("Product created successfully");
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.detail || "Operation failed");
    }
    setLoading(false);
  };

  // Edit product
  const handleEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
    });
    setEditId(product.id);
    setMessage("");
    setError("");
  };

  // Delete product
  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this product?");
    if (!ok) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      await api.delete(`/product/${id}`);
      setMessage("Product deleted successfully");
      fetchProducts();
    } catch (err) {
      setError("Delete failed");
    }
    setLoading(false);
  };

  const currency = (n) =>
    typeof n === "number" ? n.toFixed(2) : Number(n || 0).toFixed(2);

  return (
    <div className="app-bg">
      <header className="topbar">
        <div className="brand">
          <span className="brand-badge" aria-hidden="true">+</span>
          <div>
            <h1>ODD STOCK</h1>
            <p className="brand-caption">Inventory, off the grid</p>
          </div>
        </div>
        <div className="top-actions">
          <span className="top-status"><span className="status-dot" /> CONTROL ROOM</span>
          <button className="btn btn-light" onClick={fetchProducts} disabled={loading}>
            <span aria-hidden="true">↻</span> Refresh
          </button>
        </div>
      </header>

      <div className="container">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">FIELD NOTES / INVENTORY 001</p>
            <h2>Make every item<br /><span>count.</span></h2>
            <p className="hero-description">
              A little order for the beautiful chaos of running a business.
            </p>
          </div>
          <div className="hero-stamp" aria-hidden="true">
            <span>STOCK</span>
            <strong>+</strong>
            <span>IN MOTION</span>
          </div>
        </section>

        <div className="stats">
          <div className="metric-card">
            <span className="metric-label">CATALOG ITEMS</span>
            <strong>{products.length.toString().padStart(2, "0")}</strong>
            <span className="metric-note">Unique entries</span>
          </div>
          <div className="metric-card metric-card-lime">
            <span className="metric-label">UNITS ON HAND</span>
            <strong>{totalUnits.toLocaleString()}</strong>
            <span className="metric-note">Across your catalog</span>
          </div>
          <div className="metric-card metric-card-violet">
            <span className="metric-label">CATALOG VALUE</span>
            <strong>${currency(catalogValue)}</strong>
            <span className="metric-note">At listed prices</span>
          </div>
          <label className="search">
            <span className="search-icon" aria-hidden="true">/</span>
            <input
              type="text"
              placeholder="Search by id, name or description..."
              aria-label="Search products by ID, name or description"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <span className="search-shortcut">FIND</span>
          </label>
        </div>

        <div className="content-grid">
          <div className="sidebar-stack">
            <div className="card form-card">
              <div className="card-kicker">{editId ? "EDIT MODE / 02" : "NEW ENTRY / 01"}</div>
              <h2>{editId ? "Edit product" : "Add a product"}</h2>
              <p className="card-intro">Give every item a place in the picture.</p>
              <form onSubmit={handleSubmit} className="product-form">
                <input
                  type="number"
                  name="id"
                  placeholder="ID"
                  aria-label="Product ID"
                  value={form.id}
                  onChange={handleChange}
                  required
                  disabled={!!editId}
                />
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  aria-label="Product name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
                <input
                  type="text"
                  name="description"
                  placeholder="Description"
                  aria-label="Product description"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
                <input
                  type="number"
                  name="price"
                  placeholder="Price"
                  aria-label="Product price"
                  value={form.price}
                  onChange={handleChange}
                  required
                  step="0.01"
                />
                <input
                  type="number"
                  name="quantity"
                  placeholder="Quantity"
                  aria-label="Product quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
                <div className="form-actions">
                  <button className="btn btn-primary" type="submit" disabled={loading}>
                    {editId ? "Save changes" : "Add to inventory"} <span aria-hidden="true">-&gt;</span>
                  </button>
                  {editId && (
                    <button
                      className="btn btn-secondary"
                      type="button"
                      onClick={() => {
                        resetForm();
                        setMessage("");
                        setError("");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
              {message && <div className="success-msg" role="status">{message}</div>}
              {error && <div className="error-msg" role="alert">{error}</div>}
            </div>

            <TaglineSection />
          </div>

          <div className="card list-card">
            <div className="list-heading">
              <div>
                <div className="card-kicker">MASTER CATALOG</div>
                <h2>All products <span className="item-count">{products.length}</span></h2>
              </div>
              <span className="live-tag"><span className="status-dot" /> LIVE VIEW</span>
            </div>
            {loading ? (
              <div className="loader">Loading...</div>
            ) : (
              <div className="scroll-x">
                <table className="product-table">
                  <thead>
                    <tr>
                      <th 
                        className={`sortable ${sortField === 'id' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('id')}
                      >
                        ID
                      </th>
                      <th 
                        className={`sortable ${sortField === 'name' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('name')}
                      >
                        Name
                      </th>
                      <th>Description</th>
                      <th 
                        className={`sortable ${sortField === 'price' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('price')}
                      >
                        Price
                      </th>
                      <th 
                        className={`sortable ${sortField === 'quantity' ? `sort-${sortDirection}` : ''}`}
                        onClick={() => handleSort('quantity')}
                      >
                        Quantity
                      </th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td className="name-cell">{p.name}</td>
                        <td className="desc-cell" title={p.description}>{p.description}</td>
                        <td className="price-cell">${currency(p.price)}</td>
                        <td>
                          <span className="qty-badge">{p.quantity}</span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button className="btn btn-edit" onClick={() => handleEdit(p)}>
                              Edit
                            </button>
                            <button className="btn btn-delete" onClick={() => handleDelete(p.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={6} className="empty">
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
