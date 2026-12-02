import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Employees.css";

const emptyItem = { product_id: "", quantity: 1 };

function Orders() {
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [customerId, setCustomerId] = useState("");
    const [items, setItems] = useState([{ ...emptyItem }]);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const loadData = async () => {
        try {
            const [orderRes, customerRes, productRes] = await Promise.all([
                api.get("/v1/orders"),
                api.get("/v1/customers"),
                api.get("/v1/products")
            ]);

            setOrders(orderRes.data.orders || []);
            setCustomers(customerRes.data.customers || []);
            setProducts(productRes.data.products || []);
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to load sales data.");
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const updateItem = (index, field, value) => {
        setItems(current => current.map((item, i) =>
            i === index ? { ...item, [field]: value } : item
        ));
    };

    const addItem = () => setItems(current => [...current, { ...emptyItem }]);

    const removeItem = index => {
        setItems(current => current.filter((_, i) => i !== index));
    };

    const total = items.reduce((sum, item) => {
        const product = products.find(p =>
            String(p.product_id) === String(item.product_id)
        );
        return sum + (product ? Number(product.selling_price) * Number(item.quantity || 0) : 0);
    }, 0);

    const createOrder = async event => {
        event.preventDefault();
        setMessage("");

        if (!customerId || items.some(item => !item.product_id || Number(item.quantity) <= 0)) {
            setMessage("Select a customer and valid products and quantities.");
            return;
        }

        setLoading(true);

        try {
            await api.post("/v1/orders", {
                customer_id: Number(customerId),
                items: items.map(item => ({
                    product_id: Number(item.product_id),
                    quantity: Number(item.quantity)
                }))
            });

            setMessage("Order created successfully.");
            setCustomerId("");
            setItems([{ ...emptyItem }]);
            await loadData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to create order.");
        } finally {
            setLoading(false);
        }
    };

    const changeStatus = async (id, order_status) => {
        try {
            await api.put(`/v1/orders/${id}/status`, { order_status });
            setMessage("Order status updated.");
            await loadData();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to update order.");
        }
    };

    const filteredOrders = orders.filter(order =>
        String(order.order_id).includes(search) ||
        (order.customer_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (order.order_status || "").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="employee-layout">
            <Sidebar />

            <main className="employee-content">
                <header className="employee-header">
                    <div>
                        <p className="employee-eyebrow">ERP MANAGEMENT</p>
                        <h1>Sales & Orders</h1>
                        <p>Create customer orders and manage sales.</p>
                    </div>
                    <div className="employee-total">
                        <span>Total Orders</span>
                        <h2>{orders.length}</h2>
                    </div>
                </header>

                {message && <p className="employee-message">{message}</p>}

                <section className="employee-form-card">
                    <div className="employee-section-heading">
                        <h2>Create New Order</h2>
                    </div>

                    <form onSubmit={createOrder}>
                        <div className="employee-form-grid">
                            <div className="employee-field">
                                <label>Customer</label>
                                <select value={customerId}
                                    onChange={e => setCustomerId(e.target.value)} required>
                                    <option value="">Select customer</option>
                                    {customers.map(customer => (
                                        <option key={customer.customer_id} value={customer.customer_id}>
                                            {customer.customer_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="employee-section-heading">
                            <h2>Order Products</h2>
                            <button type="button" className="employee-primary-btn" onClick={addItem}>
                                + Add Product
                            </button>
                        </div>

                        {items.map((item, index) => (
                            <div className="employee-form-grid" key={index}>
                                <div className="employee-field">
                                    <label>Product</label>
                                    <select value={item.product_id}
                                        onChange={e => updateItem(index, "product_id", e.target.value)}
                                        required>
                                        <option value="">Select product</option>
                                        {products.map(product => (
                                            <option key={product.product_id}
                                                value={product.product_id}
                                                disabled={Number(product.stock_quantity) <= 0}>
                                                {product.product_name} — Stock: {product.stock_quantity}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="employee-field">
                                    <label>Quantity</label>
                                    <input type="number" min="1"
                                        value={item.quantity}
                                        onChange={e => updateItem(index, "quantity", e.target.value)}
                                        required />
                                </div>

                                <div className="employee-field">
                                    <label>Subtotal</label>
                                    <input readOnly value={(() => {
                                        const product = products.find(p =>
                                            String(p.product_id) === String(item.product_id)
                                        );
                                        return product
                                            ? (Number(product.selling_price) * Number(item.quantity || 0)).toFixed(2)
                                            : "0.00";
                                    })()} />
                                </div>

                                {items.length > 1 && (
                                    <button type="button" className="employee-delete-btn"
                                        onClick={() => removeItem(index)}>
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))}

                        <div className="employee-form-actions">
                            <h3>Order Total: Rs. {total.toFixed(2)}</h3>
                            <button type="submit" className="employee-primary-btn" disabled={loading}>
                                {loading ? "Creating..." : "Create Order"}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="employee-records-card">
                    <div className="employee-records-header">
                        <h2>Order Records</h2>
                        <input className="employee-search"
                            placeholder="Search orders..."
                            value={search}
                            onChange={e => setSearch(e.target.value)} />
                    </div>

                    <div className="employee-table-wrapper">
                        <table className="employee-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map(order => (
                                    <tr key={order.order_id}>
                                        <td>#{order.order_id}</td>
                                        <td>{order.customer_name}</td>
                                        <td>{new Date(order.order_date).toLocaleDateString()}</td>
                                        <td>
                                            {(order.items || []).map(item =>
                                                `${item.product_name} x ${item.quantity}`
                                            ).join(", ")}
                                        </td>
                                        <td>Rs. {Number(order.total_amount).toFixed(2)}</td>
                                        <td>
                                            <select value={order.order_status}
                                                onChange={e => changeStatus(order.order_id, e.target.value)}>
                                                <option>Pending</option>
                                                <option>Processing</option>
                                                <option>Completed</option>
                                                <option>Cancelled</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                                {filteredOrders.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="employee-empty">
                                            No orders found.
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

export default Orders;
