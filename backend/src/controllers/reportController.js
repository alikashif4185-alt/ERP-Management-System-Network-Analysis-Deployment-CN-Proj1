const pool = require("../config/db");

const getReports = async (req, res) => {
    try {
        const [sales] = await pool.query(`
            SELECT
                COUNT(*) AS total_orders,
                COALESCE(SUM(total_amount), 0) AS total_revenue
            FROM orders
            WHERE order_status = 'Completed'
        `);

        const [expenses] = await pool.query(`
            SELECT
                COALESCE(SUM(amount), 0) AS total_expenses,
                COUNT(*) AS expense_count
            FROM expenses
        `);

        const [costs] = await pool.query(`
            SELECT COALESCE(SUM(oi.quantity * p.purchase_price), 0) AS total_cost
            FROM order_items oi
            JOIN orders o ON oi.order_id = o.order_id
            JOIN products p ON oi.product_id = p.product_id
            WHERE o.order_status = 'Completed'
        `);

        const [monthlySales] = await pool.query(`
            SELECT
                DATE_FORMAT(order_date, '%Y-%m') AS month,
                COALESCE(SUM(total_amount), 0) AS revenue,
                COUNT(*) AS orders
            FROM orders
            WHERE order_status = 'Completed'
            GROUP BY DATE_FORMAT(order_date, '%Y-%m')
            ORDER BY month DESC
            LIMIT 12
        `);

        const [expenseCategories] = await pool.query(`
            SELECT
                COALESCE(category, 'Uncategorized') AS category,
                SUM(amount) AS total
            FROM expenses
            GROUP BY category
            ORDER BY total DESC
        `);

        const [lowStockProducts] = await pool.query(`
            SELECT
                product_id,
                product_name,
                sku,
                stock_quantity,
                reorder_level
            FROM products
            WHERE stock_quantity <= reorder_level
            ORDER BY stock_quantity ASC
        `);

        const [orderStatuses] = await pool.query(`
            SELECT order_status, COUNT(*) AS total
            FROM orders
            GROUP BY order_status
        `);

        const totalRevenue = Number(sales[0].total_revenue);
        const totalExpenses = Number(expenses[0].total_expenses);
        const totalCost = Number(costs[0].total_cost);
        const grossProfit = totalRevenue - totalCost;
        const netProfit = grossProfit - totalExpenses;

        res.status(200).json({
            success: true,
            summary: {
                total_orders: Number(sales[0].total_orders),
                total_revenue: totalRevenue,
                total_expenses: totalExpenses,
                total_cost: totalCost,
                gross_profit: grossProfit,
                net_profit: netProfit,
                expense_count: Number(expenses[0].expense_count),
                low_stock_count: lowStockProducts.length
            },
            monthly_sales: monthlySales,
            expense_categories: expenseCategories,
            low_stock_products: lowStockProducts,
            order_statuses: orderStatuses
        });
    } catch (error) {
        console.error("Reports error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to generate reports."
        });
    }
};

module.exports = { getReports };
