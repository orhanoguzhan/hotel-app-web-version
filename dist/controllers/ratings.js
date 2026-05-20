"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRequestRating = exports.getRatingSummary = exports.getStaffRatings = exports.submitRating = void 0;
const database_1 = __importDefault(require("../config/database"));
const submitRating = async (req, res) => {
    try {
        const { service_request_id, staff_id, rating, comment } = req.body;
        if (!service_request_id || !staff_id || !rating) {
            return res.status(400).json({ error: 'service_request_id, staff_id, and rating are required' });
        }
        const numRating = parseInt(rating, 10);
        if (numRating < 1 || numRating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }
        // Verify the request exists and is completed
        const reqCheck = await database_1.default.query(`SELECT room_code, completed_by FROM service_requests WHERE id = $1 AND status = 'completed'`, [service_request_id]);
        if (reqCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Service request not found or not yet completed' });
        }
        const guestRoomCode = reqCheck.rows[0].room_code;
        // Insert rating
        const result = await database_1.default.query(`INSERT INTO staff_ratings (service_request_id, staff_id, guest_room_code, rating, comment)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`, [service_request_id, staff_id, guestRoomCode, numRating, comment || null]);
        // Create notification for the staff
        const stars = '★'.repeat(numRating) + '☆'.repeat(5 - numRating);
        await database_1.default.query(`INSERT INTO notifications (user_id, type, title, body)
       VALUES ($1, 'rating', 'Yeni Değerlendirme Aldınız', $2)`, [staff_id, `Oda ${guestRoomCode} size ${numRating}/5 ${stars} puan verdi.\n"${comment || 'Yorum yapılmadı'}"`]);
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        if (error?.code === '23505') {
            return res.status(409).json({ error: 'This request has already been rated' });
        }
        console.error('Submit rating error:', error);
        res.status(500).json({ error: 'Failed to submit rating' });
    }
};
exports.submitRating = submitRating;
const getStaffRatings = async (req, res) => {
    try {
        const { staffId } = req.params;
        // Only allow staff to see their own ratings, admin can see any
        const userId = req.userId;
        const userRole = req.userRole;
        if (userRole !== 'admin' && userId !== staffId) {
            return res.status(403).json({ error: 'You can only view your own ratings' });
        }
        const result = await database_1.default.query(`SELECT sr.*, srs.description as request_description, srs.service_id,
              sv.name as service_name
       FROM staff_ratings sr
       LEFT JOIN service_requests srs ON sr.service_request_id = srs.id
       LEFT JOIN services sv ON srs.service_id = sv.id
       WHERE sr.staff_id = $1
       ORDER BY sr.created_at DESC`, [staffId]);
        const stats = await database_1.default.query(`SELECT
         COUNT(*)::int AS total,
         ROUND(AVG(rating)::numeric, 1)::float AS average,
         COUNT(*) FILTER (WHERE rating = 5)::int AS five,
         COUNT(*) FILTER (WHERE rating = 4)::int AS four,
         COUNT(*) FILTER (WHERE rating = 3)::int AS three,
         COUNT(*) FILTER (WHERE rating = 2)::int AS two,
         COUNT(*) FILTER (WHERE rating = 1)::int AS one
       FROM staff_ratings WHERE staff_id = $1`, [staffId]);
        res.json({ ratings: result.rows, stats: stats.rows[0] });
    }
    catch (error) {
        console.error('Get staff ratings error:', error);
        res.status(500).json({ error: 'Failed to get ratings' });
    }
};
exports.getStaffRatings = getStaffRatings;
const getRatingSummary = async (_req, res) => {
    try {
        const result = await database_1.default.query(`
      SELECT
        u.id AS staff_id,
        u.first_name || ' ' || u.last_name AS staff_name,
        u.department,
        COUNT(sr.id)::int AS total_ratings,
        ROUND(AVG(sr.rating)::numeric, 1)::float AS average_rating
      FROM users u
      LEFT JOIN staff_ratings sr ON u.id = sr.staff_id
      WHERE u.role IN ('staff', 'admin')
      GROUP BY u.id, u.first_name, u.last_name, u.department
      ORDER BY average_rating DESC NULLS LAST
    `);
        res.json(result.rows);
    }
    catch (error) {
        console.error('Get rating summary error:', error);
        res.status(500).json({ error: 'Failed to get rating summary' });
    }
};
exports.getRatingSummary = getRatingSummary;
const getRequestRating = async (req, res) => {
    try {
        const { requestId } = req.params;
        const result = await database_1.default.query(`SELECT * FROM staff_ratings WHERE service_request_id = $1`, [requestId]);
        if (result.rows.length === 0) {
            return res.json(null);
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        console.error('Get request rating error:', error);
        res.status(500).json({ error: 'Failed to get request rating' });
    }
};
exports.getRequestRating = getRequestRating;
//# sourceMappingURL=ratings.js.map