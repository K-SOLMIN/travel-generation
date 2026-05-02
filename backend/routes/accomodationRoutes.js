const { Router } = require('express');
const { searchStays, getStayDetail } = require('../controllers/accomodationController');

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

/**
 * @swagger
 * /api/stays/{hotelCode}:
 *   get:
 *     tags: [숙소]
 *     summary: 숙소 상세 조회
 *     parameters:
 *       - in: path
 *         name: hotelCode
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: 숙소 상세 정보
 *       500:
 *         $ref: '#/components/responses/Error'
 */
router.get('/stays/:hotelCode', getStayDetail);

module.exports = router;
