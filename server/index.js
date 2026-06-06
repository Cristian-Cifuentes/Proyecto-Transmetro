require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/lineas', require('./routes/lineas'));
app.use('/api/estaciones', require('./routes/estaciones'));
app.use('/api/buses', require('./routes/buses'));
app.use('/api/pilotos', require('./routes/pilotos'));
app.use('/api/guardias', require('./routes/guardias'));
app.use('/api/parqueo', require('./routes/parqueo'));
app.use('/api/alertas', require('./routes/alertas'));
app.use('/api/reportes', require('./routes/reportes'));
app.use('/api/usuarios', require('./routes/usuarios'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Transmetro API running on port ${PORT}`));
