# MR Engineering Works - Business Website

A complete, professional, mobile-responsive business website for an Indian manufacturing company built with Node.js, Express.js, and vanilla JavaScript.

## Features

### Frontend
- **Mobile Responsive Design**: Clean, professional industrial design that works on all devices
- **4 Main Pages**: Home, Products, About Us, and Contact pages
- **Product Management**: Dynamic product display with images, descriptions, and pricing
- **WhatsApp Integration**: "Order on WhatsApp" buttons on every product that open pre-filled messages

### Admin Panel
- **Secure Authentication**: Admin login with username/password
- **Product Management**: Add, edit, delete products with image upload
- **Settings Management**: Configure company info, WhatsApp number, and default messages
- **Enquiries Dashboard**: View and manage customer inquiries and WhatsApp clicks

### Backend
- **Node.js + Express.js**: Fast, scalable backend server
- **Local JSON Database**: No external database required for easy setup
- **File Upload**: Product image upload and management
- **API Endpoints**: RESTful API for all frontend functionality

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: Local JSON files (no external DB required)
- **File Upload**: Multer for handling image uploads
- **Styling**: Custom CSS with CSS Grid and Flexbox

## Project Structure

```
mr-engineering-works/
├── server.js              # Main server file
├── package.json           # Project dependencies
├── public/                # Static assets
│   ├── css/
│   │   └── style.css     # Main stylesheet
│   ├── js/
│   │   └── main.js       # Frontend JavaScript
│   └── images/           # Product and hero images
├── views/                # HTML templates
│   ├── index.html        # Home page
│   ├── products.html     # Products page
│   ├── about.html        # About page
│   └── contact.html      # Contact page
├── admin/                # Admin panel
│   ├── admin.html        # Admin dashboard
│   ├── admin.css         # Admin styles
│   └── admin.js          # Admin JavaScript
├── uploads/              # Product images (created at runtime)
└── data/                 # Database files (created at runtime)
    ├── products.json     # Product data
    ├── settings.json     # Website settings
    └── enquiries.json    # Customer inquiries
```

## Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### 1. Navigate to Project Directory
Download the project files to your computer and navigate to the project directory:

```bash
cd mr-engineering-works
```

### 2. Install Dependencies
Install the required npm packages:

```bash
npm install
```

### 3. Start the Server
Start the development server:

```bash
node server.js
```

The server will start on `http://localhost:3000`

## Usage

### Frontend (Customer Facing)
- **Home Page**: `http://localhost:3000/` - Featured products and company overview
- **Products Page**: `http://localhost:3000/products` - Complete product catalog
- **About Page**: `http://localhost:3000/about` - Company information
- **Contact Page**: `http://localhost:3000/contact` - Contact form and information

### Admin Panel
Access the admin panel at: `http://localhost:3000/admin`

**Default Login Credentials:**
- Username: `admin`
- Password: `admin123`

**Admin Features:**
1. **Dashboard**: Overview of products, enquiries, and WhatsApp clicks
2. **Products**: Add, edit, and delete products with image upload
3. **Settings**: Configure company information, WhatsApp number, and default messages
4. **Enquiries**: View and manage customer inquiries

## WhatsApp Integration

### How It Works
Every product has an "Order on WhatsApp" button that:
1. Opens WhatsApp in a new tab
2. Pre-fills a message using the configured template
3. Sends the message to the configured WhatsApp number

### Configuration
Configure WhatsApp settings in the admin panel:
- **WhatsApp Number**: Enter the full number with country code (e.g., 919876543210)
- **Default Message**: Customize the pre-filled message template

### Message Template Variables
- `{productName}`: Automatically replaced with the product name
- Customizable template in admin settings

## Product Management

### Adding Products
1. Log in to the admin panel
2. Go to "Products" tab
3. Click "Add Product"
4. Fill in product details:
   - Product Name
   - Price Range
   - Description
   - Product Image (optional)
5. Click "Save Product"

### Editing Products
1. In the Products tab, click "Edit" on any product
2. Make your changes
3. Click "Update Product"

### Deleting Products
1. In the Products tab, click "Delete" on any product
2. Confirm the deletion

## Settings Management

Configure your company information in the admin panel:

- **Company Name**: Your business name
- **Tagline**: Short company description
- **Address**: Business address
- **Phone Number**: Contact phone number
- **WhatsApp Number**: WhatsApp business number
- **About Content**: Detailed company information
- **Default Order Message**: Template for WhatsApp orders

## File Uploads

### Product Images
- Images are uploaded to the `/uploads/` directory
- Recommended image size: 400x300px
- Supported formats: JPG, PNG, GIF
- Images are served statically from `/uploads/`

### Image Management
- Images are automatically served by Express static middleware
- No database storage of images (files stored on disk)
- Easy to backup and manage

## Database

### MongoDB Atlas Integration (Recommended)
The application now supports MongoDB Atlas as the primary database with automatic fallback to local JSON files.

#### MongoDB Setup
1. **Environment Variables**: Create a `.env` file in the project root with:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
   PORT=3000
   ADMIN_USER=admin
   ADMIN_PASS=admin123
   SESSION_SECRET=your-secret-key
   WHATSAPP_NUMBER=919876543210
   ```

2. **Dependencies**: Install required packages:
   ```bash
   npm install mongoose dotenv
   ```

3. **Models**: The application includes Mongoose models:
   - **Product**: Product catalog with name, description, price range, and image
   - **Order**: Customer enquiries and WhatsApp orders
   - **Settings**: Website configuration and company information

#### Fallback to Local JSON
If MongoDB connection fails, the application automatically falls back to local JSON files:
- **data/products.json**: Product data
- **data/settings.json**: Website settings  
- **data/enquiries.json**: Customer inquiries

### Local JSON Storage (Legacy)
The application uses local JSON files for data storage:
- **products.json**: Product catalog
- **settings.json**: Website configuration
- **enquiries.json**: Customer inquiries

### Data Persistence
- All data is automatically saved to JSON files
- No external database setup required
- Easy to backup and transfer

## Customization

### Styling
- Main styles in `/public/css/style.css`
- Admin styles in `/admin/admin.css`
- Color scheme: Industrial blues and greys
- Mobile-first responsive design

### Adding New Features
The application is built with vanilla JavaScript and can be extended easily:
- Add new API endpoints in `server.js`
- Create new frontend pages in `/views/`
- Extend admin functionality in `/admin/`

## Deployment

### Local Development
```bash
npm start
```

### Production Deployment
1. Ensure all dependencies are installed
2. Set environment variables if needed
3. Start the server with `npm start` or use a process manager like PM2

### Server Requirements
- Node.js runtime
- Port 3000 available (configurable in `server.js`)
- Write permissions for `/uploads/` and `/data/` directories

## Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Check what's using port 3000
lsof -i :3000
# Kill the process or change PORT in server.js
```

**Permission Errors**
Ensure the application has write permissions for:
- `/uploads/` directory
- `/data/` directory

**Image Upload Issues**
- Check that `/uploads/` directory exists
- Verify write permissions
- Ensure file size is reasonable (< 5MB recommended)

### Resetting Data
To reset all data (products, settings, enquiries):
1. Stop the server
2. Delete files in `/data/` directory
3. Restart the server (default data will be recreated)

## Security Notes

- Admin panel has basic authentication
- Default credentials: admin/admin123 (change these!)
- File uploads are handled securely with multer
- No sensitive data stored in client-side code

## Support

For issues, questions, or contributions:

1. Check this README for common solutions
2. Review the code comments for implementation details
3. The application is designed to be self-contained and easy to modify

## License

This project is open source and available under the MIT License.

## Contact

For support or questions about this project, please refer to the code comments and documentation.
