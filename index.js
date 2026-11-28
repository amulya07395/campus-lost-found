require("dotenv").config();

const express = require("express");
const path = require("path");
const connectDB = require("./models/db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use((req, res, next) => {
    console.log("Request received:", req.method, req.url);
    next();
});
const itemRoutes = require("./routes/itemRoutes");

app.use("/api/items", itemRoutes);
const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);
const claimRoutes = require("./routes/claimRoutes");
app.use("/api/claims", claimRoutes);

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/test", (req, res) => {
    res.json({ message: "Campus Lost and Found API is working!" });
});

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
};

startServer();
