const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const { resuelta } = req.query;
    let q = `
      SELECT a.*, e.nombre AS estacion_nombre
      FROM alerta a
      LEFT JOIN estacion e ON a.id_estacion = e.id_estacion
    `;
    const params = [];
    if (resuelta !== undefined) {
      q += ` WHERE a.resuelta = ?`;
      params.push(resuelta);
    }
    q += ` ORDER BY a.fecha_hora DESC`;
    const [rows] = await db.query(q, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/resolver', auth, async (req, res) => {
  try {
    await db.query(`UPDATE alerta SET resuelta=1 WHERE id_alerta=?`, [req.params.id]);
    res.json({ message: 'Alerta resuelta' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { id_estacion, tipo } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO alerta (id_estacion, tipo, fecha_hora, resuelta) VALUES (?, ?, NOW(), 0)`,
      [id_estacion || null, tipo]
    );
    res.status(201).json({ id: result.insertId, message: 'Alerta creada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM alerta WHERE id_alerta=?`, [req.params.id]);
    res.json({ message: 'Alerta eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
