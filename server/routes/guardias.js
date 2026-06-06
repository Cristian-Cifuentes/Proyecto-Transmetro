const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    // guardia → acceso → estacion (two-hop join)
    const [rows] = await db.query(`
      SELECT g.*, a.id_estacion, e.nombre AS estacion_nombre
      FROM guardia g
      LEFT JOIN acceso  a ON g.id_acceso   = a.id_acceso
      LEFT JOIN estacion e ON a.id_estacion = e.id_estacion
      ORDER BY g.nombre
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { nombre, dpi, turno, id_acceso } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO guardia (nombre, dpi, turno, id_acceso) VALUES (?, ?, ?, ?)`,
      [nombre, dpi || null, turno || 'MAÑANA', id_acceso || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Guardia registrado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { nombre, dpi, turno, id_acceso } = req.body;
  try {
    await db.query(
      `UPDATE guardia SET nombre=?, dpi=?, turno=?, id_acceso=? WHERE id_guardia=?`,
      [nombre, dpi || null, turno, id_acceso || null, req.params.id]
    );
    res.json({ message: 'Guardia actualizado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM guardia WHERE id_guardia=?`, [req.params.id]);
    res.json({ message: 'Guardia eliminado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
