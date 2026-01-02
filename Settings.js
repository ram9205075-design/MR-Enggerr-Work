/**
 * Settings Model
 * Mongoose schema for website configuration settings
 */

const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        maxlength: [100, 'Company name cannot exceed 100 characters']
    },
    tagline: {
        type: String,
        required: [true, 'Tagline is required'],
        trim: true,
        maxlength: [100, 'Tagline cannot exceed 100 characters']
    },
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true,
        maxlength: [200, 'Address cannot exceed 200 characters']
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    whatsappNumber: {
        type: String,
        required: [true, 'WhatsApp number is required'],
        trim: true
    },
    aboutContent: {
        type: String,
        required: [true, 'About content is required'],
        maxlength: [2000, 'About content cannot exceed 2000 characters']
    },
    defaultOrderMessage: {
        type: String,
        required: [true, 'Default order message is required'],
        maxlength: [1000, 'Default order message cannot exceed 1000 characters']
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for better query performance
settingsSchema.index({ companyName: 1 });

// Pre-save middleware to update the updatedAt field
settingsSchema.pre('save', function() {
    this.updatedAt = new Date();
});

module.exports = mongoose.model('Settings', settingsSchema);
