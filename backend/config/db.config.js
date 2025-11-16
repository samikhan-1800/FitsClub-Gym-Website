const sql = require('mssql');
const dotenv = require('dotenv');
dotenv.config();

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

const pool = new sql.ConnectionPool(dbConfig);
let poolConnect = null;

const connectDB = async () => {
  if (!poolConnect) {
    poolConnect = pool.connect();
    await poolConnect;
    console.log('✅ Connected to SQL Server database');
  }
};

const getPool = async () => {
  if (!poolConnect) {
    await connectDB();
  }
  return pool;
};

// Function to initialize database schema
const initializeDatabase = async () => {
  try {
    await connectDB();
    const pool = await getPool();
    
    // Add status column to Orders table if it doesn't exist
    await pool.request().query(`
      IF NOT EXISTS (
        SELECT * FROM sys.columns 
        WHERE object_id = OBJECT_ID('Orders') 
        AND name = 'status'
      )
      BEGIN
        ALTER TABLE Orders
        ADD status NVARCHAR(50) DEFAULT 'pending';
      END
    `);
    
    console.log('Database schema updated successfully');
  } catch (err) {
    console.error('Error initializing database:', err);
    throw err;
  }
};

module.exports = {
  getPool,
  connectDB,
  sql,
  initializeDatabase
};
