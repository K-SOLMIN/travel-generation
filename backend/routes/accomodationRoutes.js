const { Router } = require('express');
const { searchStays } = require('../controllers/accomodationController');

const router = Router();

/**
 * @swagger
 * /api/stays/search:
 *   post:
 *     tags: [숙소]
 *     summary: 숙소 검색 (Duffel Stays)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [country]
 *             properties:
 *               country:
 *                 type: string
 *                 example: 일본
 *               checkIn:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-01"
 *               checkOut:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-02"
 *               guests:
 *                 type: integer
 *                 default: 2
 *     responses:
 *       200:
 *         description: 숙소 목록
 *       500:
 *         $ref: '#/components/responses/Error'
 */
router.post('/stays/search', searchStays);

module.exports = router;
