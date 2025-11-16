-- Create Users table
CREATE TABLE Users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    fullName NVARCHAR(100) NOT NULL,
    email NVARCHAR(100) NOT NULL UNIQUE,
    password NVARCHAR(255) NOT NULL,
    membershipType NVARCHAR(50) NOT NULL,
    avatar NVARCHAR(255),
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE()
);

-- Create Programs table
CREATE TABLE Programs (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX),
    image NVARCHAR(255),
    price DECIMAL(10, 2) NOT NULL,
    duration INT NOT NULL, -- Duration in days
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE()
);

-- Create ProgramEnrollments table
CREATE TABLE ProgramEnrollments (
    id INT IDENTITY(1,1) PRIMARY KEY,
    userId INT NOT NULL,
    programId INT NOT NULL,
    enrolledDate DATETIME DEFAULT GETDATE(),
    status NVARCHAR(20) DEFAULT 'active',
    FOREIGN KEY (userId) REFERENCES Users(id),
    FOREIGN KEY (programId) REFERENCES Programs(id)
);

-- Create Products table
CREATE TABLE Products (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX),
    price DECIMAL(10, 2) NOT NULL,
    image NVARCHAR(255),
    stock INT NOT NULL DEFAULT 0,
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE()
);

-- Create Cart table
CREATE TABLE Cart (
    id INT IDENTITY(1,1) PRIMARY KEY,
    userId INT NOT NULL,
    productId INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (userId) REFERENCES Users(id),
    FOREIGN KEY (productId) REFERENCES Products(id)
);

-- Create Orders table
CREATE TABLE Orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    userId INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    status NVARCHAR(20) DEFAULT 'pending',
    orderDate DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (userId) REFERENCES Users(id)
);

-- Create OrderItems table
CREATE TABLE OrderItems (
    id INT IDENTITY(1,1) PRIMARY KEY,
    orderId INT NOT NULL,
    productId INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (orderId) REFERENCES Orders(id),
    FOREIGN KEY (productId) REFERENCES Products(id)
);

-- Create sample data for Programs
INSERT INTO Programs (name, description, price, duration) VALUES
('Basic Fitness', 'Perfect for beginners. Learn fundamental exercises and proper form.', 1000.00, 30),
('Weight Training', 'Build strength and muscle with our comprehensive weight training program.', 1500.00, 30),
('Cardio Blast', 'High-intensity cardio workouts to burn calories and improve endurance.', 1200.00, 30),
('Yoga & Flexibility', 'Improve flexibility and reduce stress with our yoga program.', 1300.00, 30),
('CrossFit', 'Challenge yourself with our intense CrossFit workouts.', 2000.00, 30);

-- Create sample data for Products
INSERT INTO Products (name, description, price, stock) VALUES
('Protein Powder', 'High-quality whey protein for muscle recovery', 2500.00, 50),
('Fitness Tracker', 'Track your workouts and daily activity', 3500.00, 30),
('Yoga Mat', 'Premium non-slip yoga mat', 1500.00, 100),
('Resistance Bands', 'Set of 5 resistance bands for strength training', 1200.00, 75),
('Water Bottle', 'Insulated water bottle for your workouts', 800.00, 150),
('Gym Bag', 'Spacious gym bag with multiple compartments', 2000.00, 40),
('Jump Rope', 'Professional jump rope for cardio workouts', 500.00, 60),
('Foam Roller', 'Self-massage and muscle recovery tool', 1000.00, 45); 