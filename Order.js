/**
 * Order/Enquiry Model
 * Mongoose schema for customer enquiries and WhatsApp orders
 */

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    productName: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true
    },
    type: {
        type: String,
        enum: ['whatsapp_click', 'contact_form'],
        default: 'whatsapp_click'
    },
    name: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        validate: {
            validator: function(v) {
                return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
            },
            message: 'Please enter a valid email address'
        }
    },
    phone: {
        type: String,
        trim: true
    },
    message: {
        type: String,
        maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    source: {
        type: String,
        enum: ['website', 'admin', 'whatsapp'],
        default: 'website'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for better query performance
orderSchema.index({ timestamp: -1 });
orderSchema.index({ type: 1 });
orderSchema.index({ productName: 1 });

module.exports = mongoose.model('Order', orderSchema);
