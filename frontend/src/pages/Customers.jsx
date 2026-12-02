
import { useEffect, useState } from "react";
import api from "../services/api";

function Customers() {
  const emptyForm = {
    customer_name: "",
    email: "",
    phone: "",
    address: ""
  };

  const [form, setForm] = useState(emptyForm);
  const [customers, setCustomers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchCustomers = async () => {
    try {
      const response = await api.get("/v1/customers");
      setCustomers(response.data.customers);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Could not load customers. Please log in."
      );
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

      setForm(emptyForm);
      setEditingId(null);
      fetchCustomers();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Operation failed."
      );
    }
  };

  const handleEdit = (customer) => {
    setForm({
      customer_name: customer.customer_name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || ""
    });

    setEditingId(customer.customer_id);
    setMessage("");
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
        error.response?.data?.message || "Could not delete customer."
      );
    }
  };

  const cancelEdit = () => {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1>Customer Management</h1>
      <p>Add and manage your ERP customers.</p>

      {message && <p>{message}</p>}

      <form onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Customer" : "Add New Customer"}</h2>

        <input
          name="customer_name"
          placeholder="Customer Name"
          value={form.customer_name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
        />

        <input
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={handleChange}
        />

        <textarea
          name="address"
          placeholder="Customer Address"
          value={form.address}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId ? "Update Customer" : "Add Customer"}
        </button>

        {editingId && (
          <button type="button" onClick={cancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>

      <h2>Customer List</h2>

      <table border="1" cellPadding="10" cellSpacing="0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Address</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {customers.map((customer) => (
            <tr key={customer.customer_id}>
              <td>{customer.customer_id}</td>
              <td>{customer.customer_name}</td>
              <td>{customer.email}</td>
              <td>{customer.phone}</td>
              <td>{customer.address}</td>
              <td>
                <button onClick={() => handleEdit(customer)}>
                  Edit
                </button>

                <button onClick={() => handleDelete(customer.customer_id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {customers.length === 0 && (
            <tr>
              <td colSpan="6">No customers found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Customers;
