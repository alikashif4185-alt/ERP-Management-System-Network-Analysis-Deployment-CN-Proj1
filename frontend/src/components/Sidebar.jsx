
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Package,
    Contact,
    Truck,
    ShoppingCart,
    Wallet,
    BarChart3,
    KeyRound
} from "lucide-react";

function Sidebar() {
    return (
        <aside className="sidebar">
            <h2>ERP System</h2>

            <nav>
                <NavLink to="/dashboard">
                    <LayoutDashboard size={18} />
                    Dashboard
                </NavLink>

                <NavLink to="/employees">
                    <Users size={18} />
                    Employees
                </NavLink>

                <NavLink to="/inventory">
                    <Package size={18} />
                    Inventory
                </NavLink>

                <NavLink to="/customers">
                    <Contact size={18} />
                    Customers
                </NavLink>

                <NavLink to="/suppliers">
                    <Truck size={18} />
                    Suppliers
                </NavLink>

                <NavLink to="/sales">
                    <ShoppingCart size={18} />
                    Sales & Orders
                </NavLink>

                <NavLink to="/expenses">
                    <Wallet size={18} />
                    Expenses
                </NavLink>

                <NavLink to="/reports">
                    <BarChart3 size={18} />
                    Reports
                </NavLink>
                <NavLink to="/change-password">
                <KeyRound size={18} />
                 Change Password
                </NavLink>
            </nav>
        </aside>
    );
}

export default Sidebar;
