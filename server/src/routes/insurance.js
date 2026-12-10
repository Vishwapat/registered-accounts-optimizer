const express = require('express');
const { handleInsurance } = require('../services/handlers');

const router = express.Router();

router.post('/', (req, res) => {
  const { status, body } = handleInsurance(req.body);
  res.status(status).json(body);
});

module.exports = router;
