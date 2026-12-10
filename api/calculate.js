// serverless entry for the live demo; same handler as the express route
const { handleCalculate } = require('../server/src/services/handlers');

module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  const { status, body } = handleCalculate(req.body || {});
  return res.status(status).json(body);
};
