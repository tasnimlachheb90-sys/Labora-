
const fs = require("fs");
const path = require("path");
const Equipment = require("../models/Equipment");
const { parseSearchParams } = require("../utils/queryParser");
const { searchEquipment } = require("../services/equipmentQuery.service");

const deleteImage = (filename) => {
  if (!filename) return;
  fs.unlink(path.join(__dirname, "..", "uploads", filename), () => {});
};

const isPositiveInt = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0;
};

const pickEquipmentFields = (body) => {
  const data = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.description !== undefined) data.description = body.description;
  if (body.category !== undefined) data.category = body.category;
  if (body.status !== undefined && body.status !== "") data.status = body.status;
  return data;
};

// Create
exports.create = async (req, res) => {
  try {
    console.log("BODY:", req.body);

    const data = pickEquipmentFields(req.body);
    if (typeof data.name !== "string" || !data.name.trim()) {
      if (req.file) deleteImage(req.file.filename);
      return res.status(400).json({ message: "Equipment name is required" });
    }
    data.name = data.name.trim();
    if (req.file) data.image = req.file.filename;

    const equipment = await Equipment.create(data);
    res.status(201).json(equipment);
  } catch (err) {
    if (req.file) deleteImage(req.file.filename);
    res.status(400).json({ message: err.message });
  }
};

// Read all
exports.getAll = async (req, res) => {
  try {
    const list = await Equipment.findAll({
      order: [["createdAt", "DESC"]]
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Read one
exports.getOne = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.id)) {
      return res.status(400).json({ message: "Invalid equipment ID" });
    }
    const equipment = await Equipment.findByPk(Number(req.params.id));
    if (!equipment) {
      return res.status(404).json({ message: "Introuvable" });
    }
    res.json(equipment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update
exports.update = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.id)) {
      if (req.file) deleteImage(req.file.filename);
      return res.status(400).json({ message: "Invalid equipment ID" });
    }
    const equipment = await Equipment.findByPk(Number(req.params.id));
    if (!equipment) {
      if (req.file) deleteImage(req.file.filename);
      return res.status(404).json({ message: "Introuvable" });
    }
    const data = pickEquipmentFields(req.body);
    if (data.name !== undefined) {
      if (typeof data.name !== "string" || !data.name.trim()) {
        if (req.file) deleteImage(req.file.filename);
        return res.status(400).json({ message: "Equipment name cannot be empty" });
      }
      data.name = data.name.trim();
    }
    if (req.file) {
      deleteImage(equipment.image);
      data.image = req.file.filename;
    }

    await equipment.update(data);
    res.json(equipment);
  } catch (err) {
    if (req.file) deleteImage(req.file.filename);
    res.status(400).json({ message: err.message });
  }
};

// Delete
exports.remove = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.id)) {
      return res.status(400).json({ message: "Invalid equipment ID" });
    }
    const equipment = await Equipment.findByPk(Number(req.params.id));
    if (!equipment) {
      return res.status(404).json({ message: "Introuvable" });
    }
    deleteImage(equipment.image);
    await equipment.destroy();
    res.json({ message: "Supprimé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Search + filters
exports.search = async (req, res) => {
  try {
    const params = parseSearchParams(req.query);
    const result = await searchEquipment(params);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get filters
exports.getFilters = async (req, res) => {
  try {
    const get = async (col) =>
      (
        await Equipment.findAll({
          attributes: [col],
          group: [col],
          raw: true,
        })
      )
        .map((r) => r[col])
        .filter((v) => v !== null && v !== "");

    res.json({
      categories: await get("category"),
      statuses: await get("status"),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

