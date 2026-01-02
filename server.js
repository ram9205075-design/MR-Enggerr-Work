/**
 * MR Engineering Works - Business Website Server
 * Node.js + Express.js backend with MongoDB Atlas (fallback to local JSON)
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// View engine setup (serving HTML files)
app.engine('html', require('ejs').renderFile);
app.set('view engine', 'html');
app.set('views', path.join(__dirname, 'views'));

// Database files paths
const DB_DIR = path.join(__dirname, 'data');
const PRODUCTS_FILE = path.join(DB_DIR, 'products.json');
const SETTINGS_FILE = path.join(DB_DIR, 'settings.json');
const ENQUIRIES_FILE = path.join(DB_DIR, 'enquiries.json');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initialize database files if they don't exist
function initDatabase() {
    // Initialize products
    if (!fs.existsSync(PRODUCTS_FILE)) {
        const sampleProducts = [
            {
                id: uuidv4(),
                name: "Metal Pipe Nipples",
                description: "High-quality metal pipe nipples for industrial applications. Available in various sizes and materials.",
                priceRange: "₹50 - ₹500",
                image: "pipe-nipples.jpg",
                createdAt: new Date().toISOString()
            },
            {
                id: uuidv4(),
                name: "Custom Machined Parts",
                description: "Precision machined metal components tailored to your specifications.",
                priceRange: "₹100 - ₹2000",
                image: "machined-parts.jpg",
                createdAt: new Date().toISOString()
            },
            {
                id: uuidv4(),
                name: "Industrial Components",
                description: "Durable industrial metal components for heavy-duty applications.",
                priceRange: "₹200 - ₹5000",
                image: "industrial-components.jpg",
                createdAt: new Date().toISOString()
            }
        ];
        fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(sampleProducts, null, 2));
    }

    // Initialize settings
    if (!fs.existsSync(SETTINGS_FILE)) {
        const defaultSettings = {
            companyName: "MR Engineering Works",
            tagline: "Precision Metal Manufacturing",
            address: "123 Industrial Area, Mumbai, Maharashtra 400001",
            phone: "+91 98765 43210",
            whatsappNumber: "919876543210",
            aboutContent: "MR Engineering Works is a leading manufacturer and supplier of high-quality metal engineering products. We specialize in custom machined parts, metal pipe nipples, and industrial components. Our state-of-the-art manufacturing facility ensures precision and quality in every product we deliver.",
            defaultOrderMessage: "Hello MR Engineering Works,\n\nI want to order the following product:\n\nProduct Name:\nQuantity:\nCustom Requirement (if any):",
            createdAt: new Date().toISOString()
        };
        fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2));
    }

    // Initialize enquiries
    if (!fs.existsSync(ENQUIRIES_FILE)) {
        fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify([], null, 2));
    }
}

// Database operations - MongoDB with JSON fallback
async function readProducts() {
    try {
        if (useMongoDB && Product) {
            return await Product.find().sort({ createdAt: -1 });
        } else {
            const data = fs.readFileSync(PRODUCTS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error reading products:', error);
        return [];
    }
}

async function writeProducts(products) {
    try {
        if (useMongoDB && Product) {
            // For MongoDB, we don't need to write to file
            // Products are managed through Mongoose models
            return products;
        } else {
            fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
            return products;
        }
    } catch (error) {
        console.error('Error writing products:', error);
        return [];
    }
}

async function readSettings() {
    try {
        if (useMongoDB && Settings) {
            const settings = await Settings.findOne().sort({ updatedAt: -1 });
            return settings || {};
        } else {
            const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error reading settings:', error);
        return {};
    }
}

async function writeSettings(settings) {
    try {
        if (useMongoDB && Settings) {
            // Update existing settings or create new one
            const existingSettings = await Settings.findOne();
            if (existingSettings) {
                Object.assign(existingSettings, settings);
                return await existingSettings.save();
            } else {
                const newSettings = new Settings(settings);
                return await newSettings.save();
            }
        } else {
            fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
            return settings;
        }
    } catch (error) {
        console.error('Error writing settings:', error);
        return {};
    }
}

async function readEnquiries() {
    try {
        if (useMongoDB && Order) {
            return await Order.find().sort({ timestamp: -1 });
        } else {
            const data = fs.readFileSync(ENQUIRIES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error reading enquiries:', error);
        return [];
    }
}

async function writeEnquiries(enquiries) {
    try {
        if (useMongoDB && Order) {
            // For MongoDB, enquiries are managed through Order model
            return enquiries;
        } else {
            fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(enquiries, null, 2));
            return enquiries;
        }
    } catch (error) {
        console.error('Error writing enquiries:', error);
        return [];
    }
}

// MongoDB Connection with Fallback
let useMongoDB = false;
let Product, Order, Settings;

async function connectToDatabase() {
    try {
        if (process.env.MONGO_URI) {
            console.log('Attempting MongoDB connection...');
            await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 5000, // 5 second timeout
                socketTimeoutMS: 45000, // 45 second timeout
            });
            
            // Import models after successful connection
            Product = require('./models/Product');
            Order = require('./models/Order');
            Settings = require('./models/Settings');
            
            console.log('✅ MongoDB connected successfully');
            useMongoDB = true;
            
            // Initialize MongoDB with default data if collections are empty
            await initializeMongoDB();
        } else {
            console.log('⚠️  MONGO_URI not found, using local JSON database');
            initDatabase();
        }
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        console.log('🔄 Falling back to local JSON database');
        initDatabase();
        useMongoDB = false;
    }
}

// Initialize MongoDB with default data
async function initializeMongoDB() {
    try {
        // Check if products collection is empty
        const productCount = await Product.countDocuments();
        if (productCount === 0) {
            console.log('📦 Seeding MongoDB with default products...');
            const sampleProducts = [
                {
                    name: "Metal Pipe Nipples",
                    description: "High-quality metal pipe nipples for industrial applications. Available in various sizes and materials.",
                    priceRange: "₹50 - ₹500",
                    image: "pipe-nipples.jpg"
                },
                {
                    name: "Custom Machined Parts",
                    description: "Precision machined metal components tailored to your specifications.",
                    priceRange: "₹100 - ₹2000",
                    image: "machined-parts.jpg"
                },
                {
                    name: "Industrial Components",
                    description: "Durable industrial metal components for heavy-duty applications.",
                    priceRange: "₹200 - ₹5000",
                    image: "industrial-components.jpg"
                }
            ];
            await Product.insertMany(sampleProducts);
        }

        // Check if settings collection is empty
        const settingsCount = await Settings.countDocuments();
        if (settingsCount === 0) {
            console.log('⚙️  Seeding MongoDB with default settings...');
            const defaultSettings = new Settings({
                companyName: "MR Engineering Works",
                tagline: "Precision Metal Manufacturing",
                address: "123 Industrial Area, Mumbai, Maharashtra 400001",
                phone: "+91 98765 43210",
                whatsappNumber: "919876543210",
                aboutContent: "MR Engineering Works is a leading manufacturer and supplier of high-quality metal engineering products. We specialize in custom machined parts, metal pipe nipples, and industrial components. Our state-of-the-art manufacturing facility ensures precision and quality in every product we deliver.",
                defaultOrderMessage: "Hello MR Engineering Works,\n\nI want to order the following product:\n\nProduct Name:\nQuantity:\nCustom Requirement (if any):"
            });
            await defaultSettings.save();
        }
    } catch (error) {
        console.error('Error initializing MongoDB:', error);
    }
}

// Initialize database
connectToDatabase();

// Routes

// API Routes
app.get('/api/products', async (req, res) => {
    try {
        const products = await readProducts();
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

app.get('/api/settings', async (req, res) => {
    try {
        const settings = await readSettings();
        res.json(settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

app.post('/api/enquiries', async (req, res) => {
    try {
        if (useMongoDB && Order) {
            // Use MongoDB Order model
            const newOrder = new Order({
                productName: req.body.productName || req.body.name,
                type: req.body.type || 'contact_form',
                name: req.body.name,
                email: req.body.email,
                phone: req.body.phone,
                message: req.body.message,
                source: req.body.source || 'website'
            });
            const savedOrder = await newOrder.save();
            res.json({ success: true, id: savedOrder._id });
        } else {
            // Use local JSON database
            const enquiries = await readEnquiries();
            const newEnquiry = {
                id: uuidv4(),
                ...req.body,
                timestamp: new Date().toISOString()
            };
            enquiries.push(newEnquiry);
            await writeEnquiries(enquiries);
            res.json({ success: true, id: newEnquiry.id });
        }
    } catch (error) {
        console.error('Error saving enquiry:', error);
        res.status(500).json({ error: 'Failed to save enquiry' });
    }
});

// Admin Authentication Middleware
function checkAuth(req, res, next) {
    const auth = readSettings().adminAuth;
    if (!auth) {
        // First time setup - create default admin
        const defaultAuth = {
            username: 'admin',
            password: 'admin123'
        };
        const settings = readSettings();
        settings.adminAuth = defaultAuth;
        writeSettings(settings);
        return next();
    }

    // Check for basic auth in headers
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const encoded = authHeader.split(' ')[1];
        const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
        const [username, password] = decoded.split(':');

        if (username === auth.username && password === auth.password) {
            return next();
        }
    }

    res.status(401).json({ error: 'Unauthorized' });
}

// Admin Routes
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'admin.html'));
});

app.get('/api/admin/dashboard', checkAuth, async (req, res) => {
    try {
        const products = await readProducts();
        const enquiries = await readEnquiries();
        const settings = await readSettings();

        res.json({
            totalProducts: products.length,
            totalEnquiries: enquiries.length,
            recentEnquiries: enquiries.slice(-5).reverse()
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

app.get('/api/admin/products', checkAuth, async (req, res) => {
    try {
        const products = await readProducts();
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

app.post('/api/admin/products', checkAuth, multer({ dest: 'uploads/' }).single('image'), async (req, res) => {
    try {
        if (useMongoDB && Product) {
            // Use MongoDB Product model
            const newProduct = new Product({
                name: req.body.name,
                description: req.body.description,
                priceRange: req.body.priceRange,
                image: req.file ? req.file.filename : 'default.jpg'
            });
            const savedProduct = await newProduct.save();
            res.json(savedProduct);
        } else {
            // Use local JSON database
            const products = await readProducts();
            const newProduct = {
                id: uuidv4(),
                name: req.body.name,
                description: req.body.description,
                priceRange: req.body.priceRange,
                image: req.file ? req.file.filename : 'default.jpg',
                createdAt: new Date().toISOString()
            };
            products.push(newProduct);
            await writeProducts(products);
            res.json(newProduct);
        }
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

app.put('/api/admin/products/:id', checkAuth, multer({ dest: 'uploads/' }).single('image'), async (req, res) => {
    try {
        if (useMongoDB && Product) {
            // Use MongoDB Product model
            const product = await Product.findById(req.params.id);
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }
            
            product.name = req.body.name || product.name;
            product.description = req.body.description || product.description;
            product.priceRange = req.body.priceRange || product.priceRange;
            if (req.file) {
                product.image = req.file.filename;
            }
            
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            // Use local JSON database
            const products = await readProducts();
            const index = products.findIndex(p => p.id === req.params.id);
            if (index === -1) {
                return res.status(404).json({ error: 'Product not found' });
            }

            products[index] = {
                ...products[index],
                name: req.body.name,
                description: req.body.description,
                priceRange: req.body.priceRange,
                image: req.file ? req.file.filename : products[index].image
            };

            await writeProducts(products);
            res.json(products[index]);
        }
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ error: 'Failed to update product' });
    }
});

app.delete('/api/admin/products/:id', checkAuth, async (req, res) => {
    try {
        if (useMongoDB && Product) {
            // Use MongoDB Product model
            const deletedProduct = await Product.findByIdAndDelete(req.params.id);
            if (!deletedProduct) {
                return res.status(404).json({ error: 'Product not found' });
            }
            res.json({ success: true });
        } else {
            // Use local JSON database
            const products = await readProducts();
            const filteredProducts = products.filter(p => p.id !== req.params.id);
            if (filteredProducts.length === products.length) {
                return res.status(404).json({ error: 'Product not found' });
            }
            await writeProducts(filteredProducts);
            res.json({ success: true });
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

app.get('/api/admin/settings', checkAuth, async (req, res) => {
    try {
        const settings = await readSettings();
        res.json(settings);
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

app.put('/api/admin/settings', checkAuth, async (req, res) => {
    try {
        const settings = await readSettings();
        const updatedSettings = { ...settings, ...req.body };
        const result = await writeSettings(updatedSettings);
        res.json(result);
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    const settings = readSettings();
    const auth = settings.adminAuth;

    if (!auth) {
        // Create default admin if none exists
        const defaultAuth = {
            username: 'admin',
            password: 'admin123'
        };
        settings.adminAuth = defaultAuth;
        writeSettings(settings);
        req.session = { authenticated: true };
        return res.json({ success: true });
    }

    if (username === auth.username && password === auth.password) {
        req.session = { authenticated: true };
        res.json({ success: true });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// Serve static HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/products', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'products.html'));
});

app.get('/about', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'about.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'contact.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Admin panel: http://localhost:${PORT}/admin');
});
