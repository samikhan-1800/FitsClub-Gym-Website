const { getPool, sql } = require('../config/db.config');

// USERS
const getAllUsers = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query('SELECT * FROM Users');
        res.json({ success: true, users: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching users' });
    }
};
const createUser = async (req, res) => {
    console.log('createUser called with body:', req.body);
    try {
        const { fullName, email, password, isAdmin } = req.body;
        const membershipType = 'basic'; // or whatever default you want
        const avatar = 'assets/images/download.jpg'; // or NULL or a default path

        const pool = await getPool();
        await pool.request()
            .input('fullName', sql.NVarChar, fullName)
            .input('email', sql.NVarChar, email)
            .input('password', sql.NVarChar, password)
            .input('isAdmin', sql.Bit, isAdmin ? 1 : 0)
            .input('membershipType', sql.NVarChar, membershipType)
            .input('avatar', sql.NVarChar, avatar)
            .query('INSERT INTO Users (fullName, email, password, isAdmin, membershipType, avatar) VALUES (@fullName, @email, @password, @isAdmin, @membershipType, @avatar)');
        res.json({ success: true, message: 'User created' });
    } catch (err) {
        console.error('Create user error:', err);
        res.status(500).json({ success: false, message: 'Error creating user' });
    }
};
const updateUser = async (req, res) => {
    try {
        const { fullName, email, isAdmin } = req.body;
        const { id } = req.params;
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, id)
            .input('fullName', sql.NVarChar, fullName)
            .input('email', sql.NVarChar, email)
            .input('isAdmin', sql.Bit, isAdmin ? 1 : 0)
            .query('UPDATE Users SET fullName=@fullName, email=@email, isAdmin=@isAdmin WHERE id=@id');
        res.json({ success: true, message: 'User updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error updating user' });
    }
};
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await getPool();
        
        // First delete all related data
        await pool.request()
            .input('userId', sql.Int, id)
            .query(`
                DELETE FROM ProgramEnrollments WHERE userId = @userId;
                DELETE FROM Cart WHERE userId = @userId;
                DELETE FROM OrderItems WHERE orderId IN (SELECT id FROM Orders WHERE userId = @userId);
                DELETE FROM Orders WHERE userId = @userId;
            `);
            
        // Then delete the user
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Users WHERE id = @id');
            
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (err) {
        console.error('Delete user error:', err);
        res.status(500).json({ success: false, message: 'Error deleting user' });
    }
};

// PROGRAMS
const getAllPrograms = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query('SELECT * FROM Programs');
        res.json({ success: true, programs: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching programs' });
    }
};
const createProgram = async (req, res) => {
    try {
        const { name, price, description, image, duration } = req.body;
        
        // Validate required fields
        if (!name || !price) {
            return res.status(400).json({ 
                success: false, 
                message: 'Name and price are required fields' 
            });
        }

        const pool = await getPool();
        const result = await pool.request()
            .input('name', sql.NVarChar, name)
            .input('price', sql.Decimal(18,2), price)
            .input('description', sql.NVarChar, description || '')
            .input('image', sql.NVarChar, image || 'assets/images/program-default.jpg')
            .input('duration', sql.Int, duration)
            .query(`
                INSERT INTO Programs (name, price, description, image, duration) 
                VALUES (@name, @price, @description, @image, @duration);
                SELECT SCOPE_IDENTITY() as id;
            `);

        const newProgramId = result.recordset[0].id;
        
        // Fetch the created program
        const programResult = await pool.request()
            .input('id', sql.Int, newProgramId)
            .query('SELECT * FROM Programs WHERE id = @id');

        res.json({ 
            success: true, 
            message: 'Program created successfully',
            program: programResult.recordset[0]
        });
    } catch (err) {
        console.error('Create program error:', err);
        res.status(500).json({ 
            success: false, 
            message: 'Error creating program: ' + err.message 
        });
    }
};
const updateProgram = async (req, res) => {
    try {
        const { name, price, description, image } = req.body;
        const { id } = req.params;

        // Validate required fields
        if (!name || !price) {
            return res.status(400).json({ 
                success: false, 
                message: 'Name and price are required fields' 
            });
        }

        const pool = await getPool();
        
        // Check if program exists
        const checkResult = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Programs WHERE id = @id');
            
        if (checkResult.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Program not found'
            });
        }

        await pool.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .input('price', sql.Decimal(18,2), price)
            .input('description', sql.NVarChar, description || '')
            .input('image', sql.NVarChar, image || 'assets/images/program-default.jpg')
            .query(`
                UPDATE Programs 
                SET name = @name, 
                    price = @price, 
                    description = @description,
                    image = @image
                WHERE id = @id
            `);

        // Fetch the updated program
        const programResult = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Programs WHERE id = @id');

        res.json({ 
            success: true, 
            message: 'Program updated successfully',
            program: programResult.recordset[0]
        });
    } catch (err) {
        console.error('Update program error:', err);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating program: ' + err.message 
        });
    }
};
const deleteProgram = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await getPool();
        
        // First delete all enrollments for this program
        await pool.request()
            .input('programId', sql.Int, id)
            .query('DELETE FROM ProgramEnrollments WHERE programId = @programId');
            
        // Then delete the program
        await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Programs WHERE id = @id');
            
        res.json({ success: true, message: 'Program deleted successfully' });
    } catch (err) {
        console.error('Delete program error:', err);
        res.status(500).json({ success: false, message: 'Error deleting program' });
    }
};

// PRODUCTS
const getAllProducts = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query('SELECT * FROM Products');
        res.json({ success: true, products: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching products' });
    }
};
const createProduct = async (req, res) => {
    try {
        const { name, price } = req.body;
        const pool = await getPool();
        await pool.request()
            .input('name', sql.NVarChar, name)
            .input('price', sql.Decimal(18,2), price)
            .query('INSERT INTO Products (name, price) VALUES (@name, @price)');
        res.json({ success: true, message: 'Product created' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error creating product' });
    }
};
const updateProduct = async (req, res) => {
    try {
        const { name, price } = req.body;
        const { id } = req.params;
        const pool = await getPool();
        await pool.request()
            .input('id', sql.Int, id)
            .input('name', sql.NVarChar, name)
            .input('price', sql.Decimal(18,2), price)
            .query('UPDATE Products SET name=@name, price=@price WHERE id=@id');
        res.json({ success: true, message: 'Product updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error updating product' });
    }
};
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await getPool();
        
        // First delete all cart items for this product
        await pool.request()
            .input('productId', sql.Int, id)
            .query('DELETE FROM Cart WHERE productId = @productId');
            
        // Then delete all order items for this product
        await pool.request()
            .input('productId', sql.Int, id)
            .query('DELETE FROM OrderItems WHERE productId = @productId');
            
        // Finally delete the product
        await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Products WHERE id = @id');
            
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (err) {
        console.error('Delete product error:', err);
        res.status(500).json({ success: false, message: 'Error deleting product' });
    }
};

// ORDERS
const getAllOrders = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT 
                o.id,
                o.orderDate,
                o.total,
                o.status,
                u.fullName as userName,
                u.email as userEmail,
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
            LEFT JOIN Users u ON o.userId = u.id
            ORDER BY o.orderDate DESC
        `);

        // Ensure all orders have a status
        const orders = result.recordset.map(order => ({
            ...order,
            status: order.status || 'pending'
        }));

        res.json({ success: true, orders });
    } catch (err) {
        console.error('Get orders error:', err);
        res.status(500).json({ success: false, message: 'Error fetching orders' });
    }
};

const updateOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        // Validate status
        const validStatuses = ['pending', 'confirmed', 'delivered'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: pending, confirmed, delivered'
            });
        }
        
        const pool = await getPool();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('status', sql.NVarChar, status)
            .query(`
                UPDATE Orders 
                SET status = @status
                WHERE id = @id;
                
                SELECT o.*, u.fullName as userName, u.email as userEmail
                FROM Orders o
                LEFT JOIN Users u ON o.userId = u.id
                WHERE o.id = @id;
            `);
            
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        
        res.json({ 
            success: true, 
            message: 'Order status updated successfully',
            order: result.recordset[0]
        });
    } catch (err) {
        console.error('Update order error:', err);
        res.status(500).json({ success: false, message: 'Error updating order status' });
    }
};
const deleteOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await getPool();
        
        // First delete all order items
        await pool.request()
            .input('orderId', sql.Int, id)
            .query('DELETE FROM OrderItems WHERE orderId = @orderId');
            
        // Then delete the order
        await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Orders WHERE id = @id');
            
        res.json({ success: true, message: 'Order deleted successfully' });
    } catch (err) {
        console.error('Delete order error:', err);
        res.status(500).json({ success: false, message: 'Error deleting order' });
    }
};

const getAdminStats = async (req, res) => {
    try {
        const pool = await getPool();
        const users = await pool.request().query('SELECT COUNT(*) as count FROM Users');
        const programs = await pool.request().query('SELECT COUNT(*) as count FROM Programs');
        const products = await pool.request().query('SELECT COUNT(*) as count FROM Products');
        res.json({
            success: true,
            stats: {
                users: users.recordset[0].count,
                programs: programs.recordset[0].count,
                products: products.recordset[0].count
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching stats' });
    }
};

module.exports = {
    getAllUsers, createUser, updateUser, deleteUser,
    getAllPrograms, createProgram, updateProgram, deleteProgram,
    getAllProducts, createProduct, updateProduct, deleteProduct,
    getAllOrders,
    updateOrder,
    deleteOrder,
    getAdminStats
}; 