
const express = require("express");
const router = express.Router();

const Course = require("../models/course.model");
const verifyToken = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

// GET : afficher tous les cours
router.get("/", verifyToken, async (req, res) => {
    console.log("NEW GET COURSES ROUTE EXECUTED");

    try {
        const courses = await Course.findAll();

        res.status(200).json({
            message: "Courses retrieved successfully",
            status: "success",
            data: courses
        });

    } catch (error) {
        res.status(500).json({
            message: "Error retrieving courses",
            error: error.message
        });
    }
});

// POST : ajouter un cours
router.post("/", verifyToken, authorizeRoles("Admin"), async (req, res) => {
    try {
        const { title, description, instructor, duration } = req.body;

        if (![title, description, instructor, duration].every(
            (v) => typeof v === "string" && v.trim() !== ""
        )) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const course = await Course.create({
            title: title.trim(),
            description: description.trim(),
            instructor: instructor.trim(),
            duration: duration.trim()
        });

        res.status(201).json({
            message: "Course created successfully",
            status: "success",
            data: course
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating course",
            error: error.message
        });
    }
});

// PUT : modifier un cours
router.put("/:id", verifyToken, authorizeRoles("Admin"), async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }
        const { title, description, instructor, duration } = req.body;

        if (![title, description, instructor, duration].every(
            (v) => typeof v === "string" && v.trim() !== ""
        )) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        await course.update({
            title: title.trim(),
            description: description.trim(),
            instructor: instructor.trim(),
            duration: duration.trim()
        });

        res.status(200).json({
            message: "Course updated successfully",
            status: "success",
            data: course
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating course",
            error: error.message
        });
    }
});

// DELETE : supprimer un cours
router.delete("/:id", verifyToken, authorizeRoles("Admin"), async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        await course.destroy();

        res.status(200).json({
            message: "Course deleted successfully",
            status: "success"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting course",
            error: error.message
        });
    }
});


module.exports = router;
