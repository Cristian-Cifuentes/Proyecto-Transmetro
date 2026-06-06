const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT l.*, m.nombre AS municipalidad_nombre,
        COUNT(DISTINCT e.id_estacion) AS total_estaciones,
        COUNT(DISTINCT b.id_bus)      AS total_buses
      FROM linea l
      LEFT JOIN municipalidad m ON l.id_municipalidad = m.id_municipalidad
      LEFT JOIN estacion e      ON e.id_linea = l.id_linea
      LEFT JOIN bus b           ON b.id_linea = l.id_linea
      GROUP BY l.id_linea
      ORDER BY l.nombre
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const [[row]] = await db.query(`
      SELECT l.*, m.nombre AS municipalidad_nombre
      FROM linea l
      LEFT JOIN municipalidad m ON l.id_municipalidad = m.id_municipalidad
      WHERE l.id_linea = ?
    `, [req.params.id]);
    if (!row) return res.status(404).json({ message: 'Línea no encontrada' });
    const [estaciones] = await db.query(
      `SELECT * FROM estacion WHERE id_linea = ? ORDER BY nombre`,
      [req.params.id]
    );
    res.json({ ...row, estaciones });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { nombre, distancia_km, id_municipalidad } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO linea (nombre, distancia_km, id_municipalidad) VALUES (?, ?, ?)`,
      [nombre, distancia_km || null, id_municipalidad || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Línea creada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { nombre, distancia_km, id_municipalidad } = req.body;
  try {
    await db.query(
      `UPDATE linea SET nombre=?, distancia_km=?, id_municipalidad=? WHERE id_linea=?`,
      [nombre, distancia_km || null, id_municipalidad || null, req.params.id]
    );
    res.json({ message: 'Línea actualizada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM linea WHERE id_linea=?`, [req.params.id]);
    res.json({ message: 'Línea eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
