
const express = require("express");
const router = express.Router();

const Claim = require("../models/Claim");
const Item = require("../models/Item");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// Submit a claim
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { itemId, message } = req.body;

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.status !== "Found") {
            return res.status(400).json({
                message: "Only found items can be claimed"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const newClaim = new Claim({
            itemId,
            studentEmail: user.email,
            message
        });

        await newClaim.save();

        res.status(201).json({
            message: "Claim submitted successfully!",
            claim: newClaim
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Get claims submitted by logged-in student
router.get("/my-claims", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        const claims = await Claim.find({
            studentEmail: user.email
        }).populate("itemId");

        res.json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// Admin: View all student claims
router.get("/all", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        const claims = await Claim.find()
            .populate("itemId")
            .sort({ date: -1 });

        res.json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
// Admin: Approve or Reject a claim
router.put("/:id/status", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected"
            });
        }

        const claim = await Claim.findByIdAndUpdate(
            req.params.id,
            { status: status },
            { new: true, runValidators: true }
        );

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        res.json({
            message: "Claim status updated successfully",
            claim: claim
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;
