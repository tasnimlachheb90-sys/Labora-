const { Op } = require('sequelize');
const Reservation = require('../models/reservations');

// DATEONLY uses 'YYYY-MM-DD' strings, so plain string comparison works
const isValidDay = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
const isPositiveInt = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0;
};
const todayStr = () => new Date().toISOString().slice(0, 10);

// Double-booking check: two inclusive ranges overlap when
// existing.start <= newEnd AND existing.end >= newStart
const findConflict = (equipmentId, start, end, excludeId = null) => {
  const where = {
    equipmentId,
    status: 'active',
    startDate: { [Op.lte]: end },
    endDate: { [Op.gte]: start },
  };
  if (excludeId) where.id = { [Op.ne]: excludeId };
  return Reservation.findOne({ where });
};

const ALLOWED_STATUSES = ['active', 'cancelled', 'completed'];

const normalizePurpose = (value) => {
  if (value === undefined || value === null) return { ok: true, value: null };
  if (typeof value !== 'string') return { ok: false, message: 'Purpose must be a string' };
  const trimmed = value.trim();
  if (trimmed.length > 300) return { ok: false, message: 'Purpose must be at most 300 characters' };
  return { ok: true, value: trimmed || null };
};

// CREATE: POST /api/reservations
// body: { userId, equipmentId, startDate, endDate, purpose }
exports.createReservation = async (req, res) => {
  try {
    const { userId, equipmentId, startDate, endDate, purpose } = req.body;

    if (!isPositiveInt(userId) || !isPositiveInt(equipmentId) || !isValidDay(startDate) || !isValidDay(endDate))
      return res.status(400).json({ message: 'Valid userId, equipmentId, startDate and endDate (YYYY-MM-DD) are required' });
    if (endDate < startDate)
      return res.status(400).json({ message: 'End date must be on or after start date' });
    if (startDate < todayStr())
      return res.status(400).json({ message: 'Start date cannot be in the past' });

    const parsedPurpose = normalizePurpose(purpose);
    if (!parsedPurpose.ok)
      return res.status(400).json({ message: parsedPurpose.message });

    const conflict = await findConflict(Number(equipmentId), startDate, endDate);
    if (conflict)
      return res.status(409).json({
        message: 'This equipment is already booked for part of those dates',
        conflict: { startDate: conflict.startDate, endDate: conflict.endDate },
      });

    const reservation = await Reservation.create({
      userId: Number(userId),
      equipmentId: Number(equipmentId),
      startDate,
      endDate,
      purpose: parsedPurpose.value,
    });
    res.status(201).json(reservation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ (a user's reservations): GET /api/reservations/mine?userId=1&status=active
exports.getMyReservations = async (req, res) => {
  try {
    if (!isPositiveInt(req.query.userId)) return res.status(400).json({ message: 'Valid userId query parameter is required' });
    const where = { userId: Number(req.query.userId) };
    if (req.query.status !== undefined) {
      if (!ALLOWED_STATUSES.includes(req.query.status)) {
        return res.status(400).json({ message: 'Invalid status filter' });
      }
      where.status = req.query.status;
    }
    res.json(await Reservation.findAll({ where, order: [['startDate', 'ASC']] }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ (all): GET /api/reservations
exports.getAllReservations = async (req, res) => {
  try {
    res.json(await Reservation.findAll({ order: [['startDate', 'DESC']] }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ (booked ranges for one item): GET /api/reservations/equipment/:equipmentId/booked
exports.getBookedRanges = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.equipmentId)) {
      return res.status(400).json({ message: 'Valid equipmentId parameter is required' });
    }
    res.json(
      await Reservation.findAll({
        where: { equipmentId: Number(req.params.equipmentId), status: 'active', endDate: { [Op.gte]: todayStr() } },
        attributes: ['startDate', 'endDate'],
        order: [['startDate', 'ASC']],
      })
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// READ (one): GET /api/reservations/:id
exports.getReservation = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.id)) {
      return res.status(400).json({ message: 'Valid reservation ID is required' });
    }
    const r = await Reservation.findByPk(Number(req.params.id));
    if (!r) return res.status(404).json({ message: 'Reservation not found' });
    res.json(r);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE: PUT /api/reservations/:id
exports.updateReservation = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.id)) {
      return res.status(400).json({ message: 'Valid reservation ID is required' });
    }
    const r = await Reservation.findByPk(Number(req.params.id));
    if (!r) return res.status(404).json({ message: 'Reservation not found' });
    if (r.status !== 'active')
      return res.status(400).json({ message: 'Only active reservations can be changed' });

    const startDate = req.body.startDate ?? r.startDate;
    const endDate = req.body.endDate ?? r.endDate;
    if (!isValidDay(startDate) || !isValidDay(endDate) || endDate < startDate)
      return res.status(400).json({ message: 'Invalid date range' });
    if (req.body.startDate !== undefined && startDate !== r.startDate && startDate < todayStr())
      return res.status(400).json({ message: 'Start date cannot be in the past' });

    if (req.body.purpose !== undefined) {
      const parsedPurpose = normalizePurpose(req.body.purpose);
      if (!parsedPurpose.ok)
        return res.status(400).json({ message: parsedPurpose.message });
      r.purpose = parsedPurpose.value;
    }

    if (await findConflict(r.equipmentId, startDate, endDate, r.id))
      return res.status(409).json({ message: 'Those dates overlap another booking' });

    r.startDate = startDate;
    r.endDate = endDate;
    await r.save();
    res.json(r);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE (cancel): DELETE /api/reservations/:id
exports.cancelReservation = async (req, res) => {
  try {
    if (!isPositiveInt(req.params.id)) {
      return res.status(400).json({ message: 'Valid reservation ID is required' });
    }
    const r = await Reservation.findByPk(Number(req.params.id));
    if (!r) return res.status(404).json({ message: 'Reservation not found' });
    if (r.status !== 'active') {
      return res.status(400).json({ message: 'Only active reservations can be cancelled' });
    }
    r.status = 'cancelled';
    await r.save();
    res.json({ message: 'Reservation cancelled', id: r.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};