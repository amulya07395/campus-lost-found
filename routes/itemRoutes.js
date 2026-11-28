const express = require("express");
console.log("Item routes file loaded!");
const router = express.Router();
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");

// Test route
router.get("/", (req, res) => {
    console.log("GET ITEMS ROUTE REACHED!");
    res.send("Item API is working!");
});

// Add a new item to MongoDB
router.post("/", authMiddleware, async (req, res) => {
    try {
        const newItem = new Item(req.body);
        const savedItem = await newItem.save();

        res.status(201).json({
            message: "Item added successfully",
            item: savedItem
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Get items reported by the logged-in student
router.get("/my-items", authMiddleware, async (req, res) => {
    try {
        const items = await Item.find({
            contact: req.user.email
        });

        res.json(items);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get all items
router.get("/all", async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


router.get("/search", async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const category = req.query.category;
        const status = req.query.status;
        const location = req.query.location;

        let filter = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
                { location: { $regex: keyword, $options: "i" } }
            ]
        };

        if (category) {
            filter.category = category;
        }

        if (status) {
            filter.status = status;
        }

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }

       const sortOrder = req.query.sort === "oldest" ? 1 : -1;

const items = await Item.find(filter).sort({ date: sortOrder });
        res.json(items);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update an item
// Update item (owner or admin only)
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
            item.contact !== req.user.email &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to update this item"
            });
        }

        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            message: "Item updated successfully",
            item: updatedItem
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
// Delete an item
// Delete item (owner or admin only)
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (
            item.contact !== req.user.email &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to delete this item"
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        res.json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});
module.exports = router;


