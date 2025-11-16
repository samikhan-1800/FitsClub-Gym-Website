-- Add status column if it doesn't exist
IF NOT EXISTS (
    SELECT * FROM sys.columns 
    WHERE object_id = OBJECT_ID('Orders') 
    AND name = 'status'
)
BEGIN
    ALTER TABLE Orders
    ADD status NVARCHAR(50) DEFAULT 'pending';
END

-- Update existing orders to have 'pending' status if NULL
UPDATE Orders
SET status = 'pending'
WHERE status IS NULL; 