const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const calculateRoutes = require('./routes/calculate');
const scenarioRoutes = require('./routes/scenarios');
const insuranceRoutes = require('./routes/insurance');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/calculate', calculateRoutes);
app.use('/api/scenarios', scenarioRoutes);
app.use('/api/insurance', insuranceRoutes);

module.exports = app;
