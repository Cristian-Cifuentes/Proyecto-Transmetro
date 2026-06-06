const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const auth = require('../middleware/auth');

function adminOnly(req, res, next) {
  if (req.user?.role !== 'Administrador') return res.status(403).json({ message: 'Acceso restringido a administradores' });
  next();
}

router.get('/', auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id_usuario, nombre, username, rol, activo, created_at FROM usuario ORDER BY id_usuario`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, adminOnly, async (req, res) => {
  const { nombre, username, password, rol } = req.body;
  if (!nombre || !username || !password) return res.status(400).json({ message: 'nombre, username y password son obligatorios' });
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      `INSERT INTO usuario (nombre, username, password, rol) VALUES (?, ?, ?, ?)`,
      [nombre, username, hashed, rol || 'Operador']
    );
    res.status(201).json({ id: result.insertId, message: 'Usuario creado' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'El username ya existe' });
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, adminOnly, async (req, res) => {
  const { nombre, username, password, rol, activo } = req.body;
  try {
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      await db.query(
        `UPDATE usuario SET nombre=?, username=?, password=?, rol=?, activo=? WHERE id_usuario=?`,
        [nombre, username, hashed, rol, activo ?? 1, req.params.id]
      );
    } else {
      await db.query(
        `UPDATE usuario SET nombre=?, username=?, rol=?, activo=? WHERE id_usuario=?`,
        [nombre, username, rol, activo ?? 1, req.params.id]
      );
    }
    res.json({ message: 'Usuario actualizado' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'El username ya existe' });
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await db.query(`DELETE FROM usuario WHERE id_usuario=?`, [req.params.id]);
    res.json({ message: 'Usuario eliminado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
