const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    // parqueo.ocupacion holds the current count stored in the table
    const [rows] = await db.query(`
      SELECT p.*, e.nombre AS estacion_nombre
      FROM parqueo p
      LEFT JOIN estacion e ON p.id_estacion = e.id_estacion
      ORDER BY e.nombre
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/registros', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT bp.*, b.placa,
        e.nombre AS estacion_nombre,
        p.id_parqueo AS parqueo_id
      FROM bus_parqueo bp
      JOIN bus     b ON bp.id_bus     = b.id_bus
      JOIN parqueo p ON bp.id_parqueo = p.id_parqueo
      LEFT JOIN estacion e ON p.id_estacion = e.id_estacion
      ORDER BY bp.fecha_entrada DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/entrada', auth, async (req, res) => {
  const { id_bus, id_parqueo } = req.body;
  try {
    const [[existing]] = await db.query(
      `SELECT id_bus FROM bus_parqueo WHERE id_bus=? AND fecha_salida IS NULL LIMIT 1`,
      [id_bus]
    );
    if (existing) return res.status(400).json({ message: 'El bus ya está registrado en un parqueo' });

    await db.query(
      `INSERT INTO bus_parqueo (id_bus, id_parqueo, fecha_entrada) VALUES (?, ?, NOW())`,
      [id_bus, id_parqueo]
    );
    await db.query(`UPDATE bus     SET estado='EN_PARQUEO' WHERE id_bus=?`,  [id_bus]);
    await db.query(`UPDATE parqueo SET ocupacion = ocupacion + 1 WHERE id_parqueo=?`, [id_parqueo]);
    res.status(201).json({ message: 'Entrada registrada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/salida', auth, async (req, res) => {
  const { id_bus } = req.body;
  try {
    const [[registro]] = await db.query(
      `SELECT id_parqueo FROM bus_parqueo WHERE id_bus=? AND fecha_salida IS NULL LIMIT 1`,
      [id_bus]
    );
    if (!registro) return res.status(400).json({ message: 'El bus no está registrado en ningún parqueo' });

    await db.query(
      `UPDATE bus_parqueo SET fecha_salida=NOW() WHERE id_bus=? AND fecha_salida IS NULL`,
      [id_bus]
    );
    await db.query(`UPDATE bus     SET estado='DISPONIBLE' WHERE id_bus=?`, [id_bus]);
    await db.query(
      `UPDATE parqueo SET ocupacion = GREATEST(ocupacion - 1, 0) WHERE id_parqueo=?`,
      [registro.id_parqueo]
    );
    res.json({ message: 'Salida registrada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { id_estacion, capacidad } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO parqueo (id_estacion, capacidad, ocupacion) VALUES (?, ?, 0)`,
      [id_estacion || null, capacidad || 10]
    );
    res.status(201).json({ id: result.insertId, message: 'Parqueo creado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { id_estacion, capacidad } = req.body;
  try {
    await db.query(
      `UPDATE parqueo SET id_estacion=?, capacidad=? WHERE id_parqueo=?`,
      [id_estacion || null, capacidad, req.params.id]
    );
    res.json({ message: 'Parqueo actualizado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM parqueo WHERE id_parqueo=?`, [req.params.id]);
    res.json({ message: 'Parqueo eliminado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
