import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Employees.css";

const initialForm = {
    category_id: "",
    product_name: "",
    sku: "",
    description: "",
    purchase_price: "",
    selling_price: "",
    stock_quantity: 0,
    reorder_level: 5
};

function Inventory() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [categoryName, setCategoryName] = useState("");
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");

    const fetchData = async () => {
        try {
            const [productResponse, categoryResponse] = await Promise.all([
                api.get("/v1/products"),
                api.get("/v1/categories")
            ]);

            setProducts(productResponse.data.products || []);
            setCategories(categoryResponse.data.categories || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load inventory. Please login first."
            );
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const productData = {
            ...form,
            category_id: form.category_id || null,
            purchase_price: form.purchase_price || 0,
            stock_quantity: Number(form.stock_quantity),
            reorder_level: Number(form.reorder_level)
        };

        try {
            if (editingId) {
                await api.put(`/v1/products/${editingId}`, productData);
                setMessage("Product updated successfully!");
            } else {
                await api.post("/v1/products", productData);
                setMessage("Product added successfully!");
            }

            setForm(initialForm);
            setEditingId(null);
            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to save product."
            );
        }
    };

    const handleEdit = (product) => {
        setEditingId(product.product_id);

        setForm({
            category_id: product.category_id || "",
            product_name: product.product_name || "",
            sku: product.sku || "",
            description: product.description || "",
            purchase_price: product.purchase_price ?? "",
            selling_price: product.selling_price ?? "",
            stock_quantity: product.stock_quantity ?? 0,
            reorder_level: product.reorder_level ?? 5
        });

        setMessage("Editing product. Update the fields below.");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {
            await api.delete(`/v1/products/${id}`);
            setMessage("Product deleted successfully!");
            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to delete product."
            );
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(initialForm);
        setMessage("");
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();

        if (!categoryName.trim()) {
            setMessage("Please enter a category name.");
            return;
        }

        try {
            await api.post("/v1/categories", {
                category_name: categoryName.trim()
            });

            setCategoryName("");
            setMessage("Category added successfully!");
            await fetchData();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to add category."
            );
        }
    };

    const filteredProducts = products.filter((product) =>
        `${product.product_name} ${product.sku} ${product.category_name || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const lowStock = products.filter(
        (product) => Number(product.stock_quantity) <= Number(product.reorder_level)
    ).length;

    return (
        <div className="employee-layout">
            <Sidebar />

            <main className="employee-content">
                <div className="employee-header">
                    <div>
                        <span className="employee-eyebrow">
                            INVENTORY MANAGEMENT
                        </span>
                        <h1>Inventory Management</h1>
                        <p>Manage products, categories, prices and stock.</p>
                    </div>

                    <div className="employee-total">
                        <span>Total Products</span>
                        <strong>{products.length}</strong>
                    </div>
                </div>

                {message && (
                    <div className="employee-message">{message}</div>
                )}

                <section className="employee-form-card">
                    <div className="employee-section-heading">
                        <div>
                            <h2>Product Categories</h2>
                            <p>Add categories to organize your inventory.</p>
                        </div>
                    </div>

                    <form onSubmit={handleAddCategory}>
                        <div className="employee-form-grid">
                            <div className="employee-field">
                                <label>Category Name</label>
                                <input
                                    value={categoryName}
                                    onChange={(e) => setCategoryName(e.target.value)}
                                    placeholder="Enter category name"
                                    required
                                />
                            </div>
                        </div>

                        <div className="employee-form-actions">
                            <button type="submit" className="employee-primary-btn">
                                + Add Category
                            </button>
                        </div>
                    </form>
                </section>

                <section className="employee-form-card">
                    <div className="employee-section-heading">
                        <div>
                            <h2>{editingId ? "Update Product" : "Add New Product"}</h2>
                            <p>Enter product and stock information.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="employee-form-grid">
                            <div className="employee-field">
                                <label>Product Name</label>
                                <input
                                    name="product_name"
                                    value={form.product_name}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    required
                                />
                            </div>

                            <div className="employee-field">
                                <label>SKU</label>
                                <input
                                    name="sku"
                                    value={form.sku}
                                    onChange={handleChange}
                                    placeholder="Unique product SKU"
                                    required
                                />
                            </div>

                            <div className="employee-field">
                                <label>Category</label>
                                <select
                                    name="category_id"
                                    value={form.category_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Category</option>
                                    {categories.map((category) => (
                                        <option
                                            key={category.category_id}
                                            value={category.category_id}
                                        >
                                            {category.category_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="employee-field">
                                <label>Purchase Price</label>
                                <input
                                    type="number"
                                    name="purchase_price"
                                    min="0"
                                    step="0.01"
                                    value={form.purchase_price}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="employee-field">
                                <label>Selling Price</label>
                                <input
                                    type="number"
                                    name="selling_price"
                                    min="0"
                                    step="0.01"
                                    value={form.selling_price}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    required
                                />
                            </div>

                            <div className="employee-field">
                                <label>Stock Quantity</label>
                                <input
                                    type="number"
                                    name="stock_quantity"
                                    min="0"
                                    value={form.stock_quantity}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="employee-field">
                                <label>Reorder Level</label>
                                <input
                                    type="number"
                                    name="reorder_level"
                                    min="0"
                                    value={form.reorder_level}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="employee-field">
                                <label>Description</label>
                                <input
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Product description"
                                />
                            </div>
                        </div>

                        <div className="employee-form-actions">
                            <button type="submit" className="employee-primary-btn">
                                {editingId ? "Update Product" : "+ Add Product"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="employee-cancel-btn"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="employee-records-card">
                    <div className="employee-records-header">
                        <div>
                            <h2>Product Records</h2>
                            <p>
                                {lowStock} product(s) at or below reorder level.
                            </p>
                        </div>

                        <input
                            className="employee-search"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="employee-table-wrapper">
                        <table className="employee-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Category</th>
                                    <th>Purchase Price</th>
                                    <th>Selling Price</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr key={product.product_id}>
                                        <td><strong>{product.product_name}</strong></td>
                                        <td>{product.sku}</td>
                                        <td>{product.category_name || "N/A"}</td>
                                        <td>{Number(product.purchase_price || 0).toFixed(2)}</td>
                                        <td>{Number(product.selling_price || 0).toFixed(2)}</td>
                                        <td>
                                            {product.stock_quantity}
                                            {Number(product.stock_quantity) <= Number(product.reorder_level) && (
                                                <span style={{ color: "#d97706", marginLeft: "6px" }}>
                                                    Low
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="employee-actions">
                                                <button
                                                    className="employee-edit-btn"
                                                    onClick={() => handleEdit(product)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="employee-delete-btn"
                                                    onClick={() => handleDelete(product.product_id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredProducts.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="employee-empty">
                                            No products found.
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

export default Inventory;
