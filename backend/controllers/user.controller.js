const { getPool, sql } = require('../config/db.config');

const getProfile = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.user.id)
            .query('SELECT * FROM Users WHERE id = @id');
        if (!result.recordset[0]) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, user: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error loading profile' });
    }
};

const getOrderHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const pool = await getPool();
        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query(`
                SELECT 
                    o.id,
                    o.orderDate,
                    o.total,
                    o.status,
                    (
                        SELECT STRING_AGG(
                            CONCAT(p.name, ' (', oi.quantity, ' x ', oi.price, ')'),
                            ', '
                        )
                        FROM OrderItems oi
                        JOIN Products p ON oi.productId = p.id
                        WHERE oi.orderId = o.id
                    ) as orderItems,
                    (
                        SELECT COUNT(*)
                        FROM OrderItems
                        WHERE orderId = o.id
                    ) as itemCount
                FROM Orders o
                WHERE o.userId = @userId
                ORDER BY o.orderDate DESC
            `);
        res.json({ success: true, orders: result.recordset });
    } catch (err) {
        console.error('Get order history error:', err);
        res.status(500).json({ success: false, message: 'Error fetching order history' });
    }
};

const createOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const { items } = req.body;
        const pool = await getPool();
        
        // Start transaction
        const transaction = await pool.transaction();
        try {
            // Create order with initial status as 'pending'
            const orderResult = await transaction.request()
                .input('userId', sql.Int, userId)
                .input('status', sql.NVarChar, 'pending')
                .query(`
                    INSERT INTO Orders (userId, orderDate, total, status)
                    VALUES (@userId, GETDATE(), 0, @status);
                    SELECT SCOPE_IDENTITY() as orderId;
                `);
            
            const orderId = orderResult.recordset[0].orderId;
            let total = 0;
            
            // Insert order items
            for (const item of items) {
                const productResult = await transaction.request()
                    .input('productId', sql.Int, item.productId)
                    .query('SELECT price FROM Products WHERE id = @productId');
                
                const price = productResult.recordset[0].price;
                total += price * item.quantity;
                
                await transaction.request()
                    .input('orderId', sql.Int, orderId)
                    .input('productId', sql.Int, item.productId)
                    .input('quantity', sql.Int, item.quantity)
                    .input('price', sql.Decimal(18,2), price)
                    .query(`
                        INSERT INTO OrderItems (orderId, productId, quantity, price)
                        VALUES (@orderId, @productId, @quantity, @price)
                    `);
            }
            
            // Update order total
            await transaction.request()
                .input('orderId', sql.Int, orderId)
                .input('total', sql.Decimal(18,2), total)
                .query('UPDATE Orders SET total = @total WHERE id = @orderId');
            
            // Clear user's cart
            await transaction.request()
                .input('userId', sql.Int, userId)
                .query('DELETE FROM Cart WHERE userId = @userId');
            
            await transaction.commit();
            
            res.json({ 
                success: true, 
                message: 'Order created successfully',
                orderId: orderId
            });
        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({ success: false, message: 'Error creating order' });
    }
};

module.exports = { getProfile, getOrderHistory, createOrder }; 