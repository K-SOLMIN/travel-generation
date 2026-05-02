const accomodationService = require('../services/accomodationService');

async function searchStays(req, res, next) {
  try {
    const data = await accomodationService.searchStays(req.body);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { searchStays };
