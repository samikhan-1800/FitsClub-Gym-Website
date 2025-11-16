const { getPool, sql } = require('../config/db.config');

const getAllProducts = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM Products');
    res.json({ success: true, products: result.recordset });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ success: false, message: 'Error fetching products' });
  }
};

const getCart = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('userId', sql.Int, req.userId)
      .query(`
        SELECT c.*, p.name, p.price, p.image
        FROM Cart c
        INNER JOIN Products p ON c.productId = p.id
        WHERE c.userId = @userId
      `);

    res.json({
      success: true,
      cart: result.recordset
    });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching cart!'
    });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    // Check if product exists
    const pool = await getPool();
    const productCheck = await pool.request()
      .input('productId', sql.Int, productId)
      .query('SELECT * FROM Products WHERE id = @productId');

    if (productCheck.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found!'
      });
    }

    // Check if product already in cart
    const cartCheck = await pool.request()
      .input('userId', sql.Int, req.userId)
      .input('productId', sql.Int, productId)
      .query('SELECT * FROM Cart WHERE userId = @userId AND productId = @productId');

    if (cartCheck.recordset.length > 0) {
      // Update quantity
      await pool.request()
        .input('userId', sql.Int, req.userId)
        .input('productId', sql.Int, productId)
        .input('quantity', sql.Int, quantity)
        .query('UPDATE Cart SET quantity = @quantity WHERE userId = @userId AND productId = @productId');
    } else {
      // Add to cart
      await pool.request()
        .input('userId', sql.Int, req.userId)
        .input('productId', sql.Int, productId)
        .input('quantity', sql.Int, quantity)
        .query('INSERT INTO Cart (userId, productId, quantity) VALUES (@userId, @productId, @quantity)');
    }

    res.json({
      success: true,
      message: 'Product added to cart!'
    });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({
      success: false,
      message: 'Error adding to cart!'
    });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const pool = await getPool();
    await pool.request()
      .input('userId', sql.Int, req.userId)
      .input('productId', sql.Int, productId)
      .query('DELETE FROM Cart WHERE userId = @userId AND productId = @productId');

    res.json({
      success: true,
      message: 'Product removed from cart!'
    });
  } catch (err) {
    console.error('Remove from cart error:', err);
    res.status(500).json({
      success: false,
      message: 'Error removing from cart!'
    });
  }
};

const placeOrder = async (req, res) => {
  try {
    // Get cart items
    const pool = await getPool();
    const cartItems = await pool.request()
      .input('userId', sql.Int, req.userId)
      .query(`
        SELECT c.*, p.price
        FROM Cart c
        INNER JOIN Products p ON c.productId = p.id
        WHERE c.userId = @userId
      `);

    if (cartItems.recordset.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty!'
      });
    }

    // Calculate total
    const total = cartItems.recordset.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Create order
    const orderResult = await pool.request()
      .input('userId', sql.Int, req.userId)
      .input('total', sql.Decimal(10, 2), total)
      .query(`
        INSERT INTO Orders (userId, total, orderDate)
        VALUES (@userId, @total, GETDATE());
        SELECT SCOPE_IDENTITY() AS orderId;
      `);

    const orderId = orderResult.recordset[0].orderId;

    // Add order items
    for (const item of cartItems.recordset) {
      await pool.request()
        .input('orderId', sql.Int, orderId)
        .input('productId', sql.Int, item.productId)
        .input('quantity', sql.Int, item.quantity)
        .input('price', sql.Decimal(10, 2), item.price)
        .query(`
          INSERT INTO OrderItems (orderId, productId, quantity, price)
          VALUES (@orderId, @productId, @quantity, @price)
        `);
    }

    // Clear cart
    await pool.request()
      .input('userId', sql.Int, req.userId)
      .query('DELETE FROM Cart WHERE userId = @userId');

    res.json({
      success: true,
      message: 'Order placed successfully!',
      orderId
    });
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({
      success: false,
      message: 'Error placing order!'
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('userId', sql.Int, req.userId)
      .query(`
        SELECT o.*, 
               (SELECT COUNT(*) FROM OrderItems WHERE orderId = o.id) as itemCount
        FROM Orders o
        WHERE o.userId = @userId
        ORDER BY o.orderDate DESC
      `);

    res.json({
      success: true,
      orders: result.recordset
    });
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders!'
    });
  }
};

module.exports = {
  getAllProducts,
  getCart,
  addToCart,
  removeFromCart,
  placeOrder,
  getOrders
}; 