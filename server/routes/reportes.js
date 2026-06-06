const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/estaciones-lineas', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        l.id_linea   AS linea_id,
        l.nombre     AS linea_nombre,
        l.distancia_km,
        COUNT(DISTINCT e.id_estacion) AS total_estaciones,
        SUM(e.capacidad_max)          AS capacidad_total,
        SUM(e.aforo_actual)           AS aforo_total,
        COUNT(DISTINCT b.id_bus)      AS buses_asignados
      FROM linea l
      LEFT JOIN estacion e ON e.id_linea = l.id_linea
      LEFT JOIN bus b      ON b.id_linea = l.id_linea AND b.estado != 'MANTENIMIENTO'
      GROUP BY l.id_linea, l.nombre, l.distancia_km
      ORDER BY l.nombre
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/flota-estado', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        b.estado,
        COUNT(*) AS cantidad,
        GROUP_CONCAT(b.placa ORDER BY b.placa SEPARATOR ', ') AS placas
      FROM bus b
      GROUP BY b.estado
    `);
    const total = rows.reduce((s, r) => s + r.cantidad, 0);
    res.json({ estados: rows, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/personal', auth, async (req, res) => {
  try {
    // piloto and guardia have no estado column — count all rows
    const [[pilotos]]  = await db.query(`SELECT COUNT(*) AS total FROM piloto`);
    const [[guardias]] = await db.query(`SELECT COUNT(*) AS total FROM guardia`);
    const [guardiasPorTurno] = await db.query(
      `SELECT turno, COUNT(*) AS cantidad FROM guardia GROUP BY turno`
    );
    res.json({
      pilotos:  { total: pilotos.total,  activos: pilotos.total },
      guardias: { total: guardias.total, activos: guardias.total },
      guardiasPorTurno,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/alertas-resumen', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        tipo,
        COUNT(*)                                          AS total,
        SUM(CASE WHEN resuelta = 0 THEN 1 ELSE 0 END)    AS activas,
        SUM(CASE WHEN resuelta = 1 THEN 1 ELSE 0 END)    AS resueltas
      FROM alerta
      GROUP BY tipo
      ORDER BY total DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/municipalidades', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM municipalidad ORDER BY nombre`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
