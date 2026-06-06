const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, l.nombre AS linea_nombre,
        p.nombre AS piloto_nombre
      FROM bus b
      LEFT JOIN linea l  ON b.id_linea = l.id_linea
      LEFT JOIN piloto p ON p.id_bus   = b.id_bus
      ORDER BY b.placa
    `);
    const result = rows.map(b => ({
      ...b,
      waiting_alert: b.capacidad > 0 && (b.pasajeros_actuales / b.capacidad) < 0.25,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const [[row]] = await db.query(
      `SELECT b.*, l.nombre AS linea_nombre
       FROM bus b LEFT JOIN linea l ON b.id_linea = l.id_linea
       WHERE b.id_bus=?`,
      [req.params.id]
    );
    if (!row) return res.status(404).json({ message: 'Bus no encontrado' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { placa, capacidad, estado, id_linea, pasajeros_actuales } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO bus (placa, capacidad, estado, id_linea, pasajeros_actuales) VALUES (?, ?, ?, ?, ?)`,
      [placa, capacidad || 60, estado || 'DISPONIBLE', id_linea || null, pasajeros_actuales || 0]
    );
    res.status(201).json({ id: result.insertId, message: 'Bus registrado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { placa, capacidad, estado, id_linea, pasajeros_actuales } = req.body;
  try {
    await db.query(
      `UPDATE bus SET placa=?, capacidad=?, estado=?, id_linea=?, pasajeros_actuales=? WHERE id_bus=?`,
      [placa, capacidad, estado, id_linea || null, pasajeros_actuales ?? 0, req.params.id]
    );
    res.json({ message: 'Bus actualizado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/pasajeros', auth, async (req, res) => {
  const { pasajeros_actuales } = req.body;
  if (pasajeros_actuales == null || pasajeros_actuales < 0) return res.status(400).json({ message: 'Valor inválido' });
  try {
    await db.query(`UPDATE bus SET pasajeros_actuales=? WHERE id_bus=?`, [pasajeros_actuales, req.params.id]);
    res.json({ message: 'Pasajeros actualizados' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/estado', auth, async (req, res) => {
  const { estado } = req.body;
  const estados = ['DISPONIBLE', 'ASIGNADO', 'EN_RUTA', 'EN_PARQUEO', 'MANTENIMIENTO'];
  if (!estados.includes(estado)) return res.status(400).json({ message: 'Estado inválido' });
  try {
    await db.query(`UPDATE bus SET estado=? WHERE id_bus=?`, [estado, req.params.id]);
    res.json({ message: 'Estado actualizado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM bus WHERE id_bus=?`, [req.params.id]);
    res.json({ message: 'Bus eliminado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
