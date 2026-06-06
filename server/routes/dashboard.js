const router = require('express').Router();
const db = require('../config/database');
const auth = require('../middleware/auth');

router.get('/kpis', auth, async (req, res) => {
  try {
    const [[busesRow]] = await db.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN estado = 'EN_RUTA'       THEN 1 ELSE 0 END) AS en_ruta,
        SUM(CASE WHEN estado = 'DISPONIBLE'    THEN 1 ELSE 0 END) AS disponible,
        SUM(CASE WHEN estado = 'ASIGNADO'      THEN 1 ELSE 0 END) AS asignado,
        SUM(CASE WHEN estado = 'EN_PARQUEO'    THEN 1 ELSE 0 END) AS en_parqueo,
        SUM(CASE WHEN estado = 'MANTENIMIENTO' THEN 1 ELSE 0 END) AS mantenimiento
      FROM bus
    `);

    // alerta.resuelta is boolean (0 = active, 1 = resolved)
    const [[alertasRow]] = await db.query(`
      SELECT
        SUM(CASE WHEN resuelta = 0 THEN 1 ELSE 0 END) AS total_activas,
        SUM(CASE WHEN resuelta = 0 AND tipo = 'AFORO_CRITICO' THEN 1 ELSE 0 END) AS criticas
      FROM alerta
    `);

    const [[capacidadRow]] = await db.query(`
      SELECT
        AVG(CASE WHEN capacidad_max > 0 THEN (aforo_actual / capacidad_max) * 100 ELSE 0 END) AS capacidad_promedio,
        SUM(aforo_actual)  AS total_pasajeros,
        SUM(capacidad_max) AS total_capacidad
      FROM estacion
    `);

    const [[estacionesRow]] = await db.query(`SELECT COUNT(*) AS total FROM estacion`);
    const [[lineasRow]]    = await db.query(`SELECT COUNT(*) AS total FROM linea`);

    res.json({
      buses: {
        total:        busesRow.total        || 0,
        en_ruta:      busesRow.en_ruta      || 0,
        disponible:   busesRow.disponible   || 0,
        asignado:     busesRow.asignado     || 0,
        en_parqueo:   busesRow.en_parqueo   || 0,
        mantenimiento:busesRow.mantenimiento|| 0,
      },
      alertas: {
        total_activas: alertasRow.total_activas || 0,
        criticas:      alertasRow.criticas      || 0,
      },
      capacidad: {
        promedio:        Math.round(capacidadRow.capacidad_promedio || 0),
        total_pasajeros: capacidadRow.total_pasajeros || 0,
        total_capacidad: capacidadRow.total_capacidad || 0,
      },
      estaciones: estacionesRow.total || 0,
      lineas:     lineasRow.total     || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/flujo-pasajeros', auth, async (req, res) => {
  const horas  = ['05:00','06:00','07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00','23:00'];
  const perfil = [120,350,820,1450,1280,980,750,680,720,890,1050,1380,1650,1420,1100,850,600,320,140];
  const promedio = perfil.map(v => Math.round(v * 0.85 + Math.random() * 100));
  res.json(horas.map((hora, i) => ({ hora, hoy: perfil[i], promedio: promedio[i] })));
});

router.get('/alertas-recientes', auth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*, e.nombre AS estacion_nombre
      FROM alerta a
      LEFT JOIN estacion e ON a.id_estacion = e.id_estacion
      WHERE a.resuelta = 0
      ORDER BY a.fecha_hora DESC
      LIMIT 10
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
