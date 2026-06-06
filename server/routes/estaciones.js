const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.*, l.nombre AS linea_nombre
      FROM estacion e
      LEFT JOIN linea l ON e.id_linea = l.id_linea
      ORDER BY l.nombre, e.nombre
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { nombre, id_linea, capacidad_max, aforo_actual, distancia_km } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO estacion (nombre, id_linea, capacidad_max, aforo_actual, distancia_km) VALUES (?, ?, ?, ?, ?)`,
      [nombre, id_linea, capacidad_max || 0, aforo_actual || 0, distancia_km || 0]
    );
    res.status(201).json({ id: result.insertId, message: 'Estación creada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { nombre, id_linea, capacidad_max, aforo_actual, distancia_km } = req.body;
  try {
    await db.query(
      `UPDATE estacion SET nombre=?, id_linea=?, capacidad_max=?, aforo_actual=?, distancia_km=? WHERE id_estacion=?`,
      [nombre, id_linea, capacidad_max, aforo_actual, distancia_km || 0, req.params.id]
    );
    await checkAforo(req.params.id, aforo_actual, capacidad_max);
    res.json({ message: 'Estación actualizada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query(`DELETE FROM estacion WHERE id_estacion=?`, [req.params.id]);
    res.json({ message: 'Estación eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/aforo', auth, async (req, res) => {
  const { aforo_actual } = req.body;
  try {
    const [[est]] = await db.query(`SELECT * FROM estacion WHERE id_estacion=?`, [req.params.id]);
    if (!est) return res.status(404).json({ message: 'Estación no encontrada' });
    await db.query(`UPDATE estacion SET aforo_actual=? WHERE id_estacion=?`, [aforo_actual, req.params.id]);
    await checkAforo(req.params.id, aforo_actual, est.capacidad_max);
    res.json({ message: 'Aforo actualizado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

async function checkAforo(idEstacion, aforoActual, capacidadMax) {
  if (!capacidadMax || capacidadMax <= 0) return;
  if (aforoActual >= capacidadMax * 1.5) {
    const [[existing]] = await db.query(
      `SELECT id_alerta FROM alerta WHERE id_estacion=? AND tipo='AFORO_CRITICO' AND resuelta=0 LIMIT 1`,
      [idEstacion]
    );
    if (!existing) {
      await db.query(
        `INSERT INTO alerta (id_estacion, tipo, fecha_hora, resuelta) VALUES (?, 'AFORO_CRITICO', NOW(), 0)`,
        [idEstacion]
      );
    }
  }
}

module.exports = router;
