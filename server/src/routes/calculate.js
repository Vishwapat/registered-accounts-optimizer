const express = require('express');
const { handleCalculate } = require('../services/handlers');

const router = express.Router();

router.post('/', (req, res) => {
  const { status, body } = handleCalculate(req.body);
  res.status(status).json(body);
});

module.exports = router;
