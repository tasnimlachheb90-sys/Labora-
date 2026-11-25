require("dotenv").config();

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const multer = require("multer");
const app = express();
const port = process.env.PORT || 3001;

// Importation des modules DB
const db = require("./utils/db");

// Importation des modèles
const User = require("./models/user.model");
const Course = require("./models/course.model");
const Reservation = require("./models/reservations");
require("./models/Equipment");

// Importation des routes
const userRoutes = require("./routers/user.routes");
const courseRoutes = require("./routers/course.routes");
const reservationRoutes = require("./routers/reservationRouteur");
const equipmentRouter = require("./routers/equipmentRouter");

console.log("COURSE ROUTE FILE:", require.resolve("./routers/course.routes"));
console.log("COURSE ROUTES LOADED:", typeof courseRoutes);

// Configuration CORS
app.use(cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

// Middlewares
app.use(express.json());
app.use(cookieParser());

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Middleware de diagnostic
app.use((req, res, next) => {
    console.log("REQUEST RECEIVED:", req.method, req.url);
    next();
});

// Route de test
app.get("/", (req, res) => {
    res.send("Labora Backend is working!");
});

// Routes utilisateur
app.use("/api/users", userRoutes);

// Routes des cours
app.use("/api/courses", courseRoutes);

// Routes des réservations
app.use("/api/reservations", reservationRoutes);

// Routes des équipements
app.use("/api/equipment", equipmentRouter);

// Error handler (malformed JSON, Multer upload errors, etc.)
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError || err?.message === "Seules les images sont autorisées") {
        return res.status(400).json({ message: err.message });
    }
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ message: "Invalid JSON payload" });
    }
    console.error("Unhandled error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

console.log("ALL ROUTES REGISTERED");

// Connexion à la base de données et démarrage du serveur
async function testConnection() {
    try {
        await db.authenticate();
        console.log("Database connected successfully");

        await db.sync();
        console.log("All tables synchronized successfully");

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (err) {
        console.log("Database error:", err.message);
    }
}

// Démarrage
testConnection();
