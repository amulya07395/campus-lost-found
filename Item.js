const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["Lost", "Found"],
        required: true
    },

    date: {
        type: Date,
        default: Date.now
    },

    contact: {
        type: String,
        required: true
    }
});

module.exports = mongoose.model("Item", itemSchema);
