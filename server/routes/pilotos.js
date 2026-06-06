const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, b.placa AS bus_asignado, l.nombre AS linea_nombre
      FROM piloto p
      LEFT JOIN bus b  ON p.id_bus   = b.id_bus
      LEFT JOIN linea l ON b.id_linea = l.id_linea
      ORDER BY p.nombre
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { nombre, dpi, educacion, residencia, telefono, id_bus } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO piloto (nombre, dpi, educacion, residencia, telefono, id_bus) VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, dpi || null, educacion || null, residencia || null, telefono || null, id_bus || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Piloto registrado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { nombre, dpi, educacion, residencia, telefono, id_bus } = req.body;
  try {
    await db.query(
      `UPDATE piloto SET nombre=?, dpi=?, educacion=?, residencia=?, telefono=?, id_bus=? WHERE id_piloto=?`,
      [nombre, dpi || null, educacion || null, residencia || null, telefono || null, id_bus || null, req.params.id]
    );
    res.json({ message: 'Piloto actualizado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM piloto WHERE id_piloto=?`, [req.params.id]);
    res.json({ message: 'Piloto eliminado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
