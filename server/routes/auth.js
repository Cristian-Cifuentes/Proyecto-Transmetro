const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/database');

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [[user]] = await db.query(
      `SELECT * FROM usuario WHERE username = ? AND activo = 1 LIMIT 1`,
      [username]
    );
    if (!user) return res.status(401).json({ message: 'Credenciales incorrectas' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Credenciales incorrectas' });
    const payload = { id: user.id_usuario, username: user.username, role: user.rol, nombre: user.nombre };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, user: payload });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
