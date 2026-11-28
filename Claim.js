
const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema({
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item",
        required: true
    },
    studentEmail: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Claim", claimSchema);
