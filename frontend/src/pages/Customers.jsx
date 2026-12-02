import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Customers.css";

const initialForm = {
    customer_name: "",
    email: "",
    phone: "",
    address: ""
};

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState(initialForm);

    const fetchCustomers = async () => {
        try {
            const response = await api.get("/v1/customers");
            setCustomers(response.data.customers || []);
        } catch (error) {
            setMessage("Unable to load customers. Please login first.");
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleEdit = (customer) => {
        setEditingId(customer.customer_id);

        setForm({
            customer_name: customer.customer_name || "",
            email: customer.email || "",
            phone: customer.phone || "",
            address: customer.address || ""
        });

        setMessage("Editing customer. Update the fields below.");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/v1/customers/${editingId}`, form);
                setMessage("Customer updated successfully!");
            } else {
                await api.post("/v1/customers", form);
                setMessage("Customer added successfully!");
            }

            setForm(initialForm);
            setEditingId(null);
            fetchCustomers();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Customer operation failed."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this customer?")) {
            return;
        }

        try {
            await api.delete(`/v1/customers/${id}`);
            setMessage("Customer deleted successfully!");
            fetchCustomers();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to delete customer."
            );
        }
    };

    const cancelEdit = () => {
        setForm(initialForm);
        setEditingId(null);
        setMessage("");
    };

    const filteredCustomers = customers.filter((customer) =>
        [
            customer.customer_name,
            customer.email,
            customer.phone
        ].some((value) =>
            String(value || "").toLowerCase().includes(search.toLowerCase())
        )
    );

    return (
        <div className="customer-layout">
            <Sidebar />

            <main className="customer-content">
                <div className="customer-header">
                    <div>
                        <span className="customer-eyebrow">ERP MANAGEMENT</span>
                        <h1>Customer Management</h1>
                        <p>Manage your customers and their contact information.</p>
                    </div>

                    <div className="customer-total">
                        <span>Total Customers</span>
                        <strong>{customers.length}</strong>
                    </div>
                </div>

                {message && (
                    <div className="customer-message">{message}</div>
                )}

                <section className="customer-form-card">
                    <div className="customer-section-heading">
                        <div>
                            <h2>{editingId ? "Edit Customer" : "Add New Customer"}</h2>
                            <p>Enter the customer details below.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="customer-form-grid">
                            <div className="customer-field">
                                <label>Customer Name *</label>
                                <input
                                    name="customer_name"
                                    placeholder="Enter customer name"
                                    value={form.customer_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="customer-field">
                                <label>Email Address</label>
                                <input
                                    name="email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="customer-field">
                                <label>Phone Number</label>
                                <input
                                    name="phone"
                                    placeholder="Enter phone number"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="customer-field customer-address-field">
                                <label>Address</label>
                                <input
                                    name="address"
                                    placeholder="Enter customer address"
                                    value={form.address}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="customer-form-actions">
                            <button type="submit" className="customer-primary-btn">
                                {editingId ? "Update Customer" : "Add Customer"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="customer-cancel-btn"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="customer-records-card">
                    <div className="customer-records-header">
                        <div>
                            <h2>Customer Records</h2>
                            <p>View and manage all registered customers.</p>
                        </div>

                        <input
                            className="customer-search"
                            placeholder="Search customers..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="customer-table-wrapper">
                        <table className="customer-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Customer Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCustomers.map((customer) => (
                                    <tr key={customer.customer_id}>
                                        <td>{customer.customer_id}</td>
                                        <td><strong>{customer.customer_name}</strong></td>
                                        <td>{customer.email || "-"}</td>
                                        <td>{customer.phone || "-"}</td>
                                        <td>{customer.address || "-"}</td>
                                        <td>
                                            <div className="customer-actions">
                                                <button
                                                    className="customer-edit-btn"
                                                    onClick={() => handleEdit(customer)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="customer-delete-btn"
                                                    onClick={() => handleDelete(customer.customer_id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredCustomers.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="customer-empty">
                                            No customers found.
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

export default Customers;
