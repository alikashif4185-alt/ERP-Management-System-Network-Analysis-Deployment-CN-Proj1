import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Suppliers.css";

const initialForm = {
    supplier_name: "",
    email: "",
    phone: "",
    address: ""
};

function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState(initialForm);

    const fetchSuppliers = async () => {
        try {
            const response = await api.get("/v1/suppliers");
            setSuppliers(response.data.suppliers || []);
        } catch (error) {
            setMessage("Unable to load suppliers. Please login first.");
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleEdit = (supplier) => {
        setEditingId(supplier.supplier_id);

        setForm({
            supplier_name: supplier.supplier_name || "",
            email: supplier.email || "",
            phone: supplier.phone || "",
            address: supplier.address || ""
        });

        setMessage("Editing supplier. Update the fields below.");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/v1/suppliers/${editingId}`, form);
                setMessage("Supplier updated successfully!");
            } else {
                await api.post("/v1/suppliers", form);
                setMessage("Supplier added successfully!");
            }

            setForm(initialForm);
            setEditingId(null);
            fetchSuppliers();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Supplier operation failed."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this supplier?")) {
            return;
        }

        try {
            await api.delete(`/v1/suppliers/${id}`);
            setMessage("Supplier deleted successfully!");
            fetchSuppliers();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to delete supplier."
            );
        }
    };

    const cancelEdit = () => {
        setForm(initialForm);
        setEditingId(null);
        setMessage("");
    };

    const filteredSuppliers = suppliers.filter((supplier) =>
        [
            supplier.supplier_name,
            supplier.email,
            supplier.phone
        ].some((value) =>
            String(value || "").toLowerCase().includes(search.toLowerCase())
        )
    );

    return (
        <div className="supplier-layout">
            <Sidebar />

            <main className="supplier-content">
                <div className="supplier-header">
                    <div>
                        <span className="supplier-eyebrow">ERP MANAGEMENT</span>
                        <h1>Supplier Management</h1>
                        <p>Manage your suppliers and their contact information.</p>
                    </div>

                    <div className="supplier-total">
                        <span>Total Suppliers</span>
                        <strong>{suppliers.length}</strong>
                    </div>
                </div>

                {message && (
                    <div className="supplier-message">{message}</div>
                )}

                <section className="supplier-form-card">
                    <div className="supplier-section-heading">
                        <div>
                            <h2>{editingId ? "Edit Supplier" : "Add New Supplier"}</h2>
                            <p>Enter the supplier details below.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="supplier-form-grid">
                            <div className="supplier-field">
                                <label>Supplier Name *</label>
                                <input
                                    name="supplier_name"
                                    placeholder="Enter supplier name"
                                    value={form.supplier_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="supplier-field">
                                <label>Email Address</label>
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="supplier-field">
                                <label>Phone Number</label>
                                <input
                                    name="phone"
                                    placeholder="Enter phone number"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="supplier-field supplier-address-field">
                                <label>Address</label>
                                <input
                                    name="address"
                                    placeholder="Enter supplier address"
                                    value={form.address}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="supplier-form-actions">
                            <button type="submit" className="supplier-primary-btn">
                                {editingId ? "Update Supplier" : "Add Supplier"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="supplier-cancel-btn"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="supplier-records-card">
                    <div className="supplier-records-header">
                        <div>
                            <h2>Supplier Records</h2>
                            <p>View and manage all registered suppliers.</p>
                        </div>

                        <input
                            className="supplier-search"
                            placeholder="Search suppliers..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="supplier-table-wrapper">
                        <table className="supplier-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Supplier Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSuppliers.map((supplier) => (
                                    <tr key={supplier.supplier_id}>
                                        <td>{supplier.supplier_id}</td>
                                        <td><strong>{supplier.supplier_name}</strong></td>
                                        <td>{supplier.email || "-"}</td>
                                        <td>{supplier.phone || "-"}</td>
                                        <td>{supplier.address || "-"}</td>
                                        <td>
                                            <div className="supplier-actions">
                                                <button
                                                    className="supplier-edit-btn"
                                                    onClick={() => handleEdit(supplier)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="supplier-delete-btn"
                                                    onClick={() => handleDelete(supplier.supplier_id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredSuppliers.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="supplier-empty">
                                            No suppliers found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Suppliers;
