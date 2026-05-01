const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

const generateToken = (params = {}) => {
  return jwt.sign(params, process.env.JWT_SECRET || 'freebox_secret_key_2024', {
    expiresIn: 86400,
  });
};

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    if (await User.findOne({ username })) {
      return res.status(400).json({ error: 'Usuário já existe' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const playerId = `FB-${Math.floor(100000 + Math.random() * 900000)}`;

    const user = await User.create({
      username,
      password: hashedPassword,
      playerId,
      gold: 0,
      gems: 0,
      level: 1,
      exp: 0,
      expProximo: 100
    });

    user.password = undefined;
    return res.json({ user, token: generateToken({ id: user.id }) });
  } catch (err) {
    return res.status(400).json({ error: 'Falha no registro' });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username }).select('+password');

  if (!user) return res.status(400).json({ error: 'Usuário não encontrado' });
  if (!await bcrypt.compare(password, user.password)) {
    return res.status(400).json({ error: 'Senha inválida' });
  }

  user.password = undefined;
  user.ultimoLogin = new Date();
  await user.save();

  return res.json({ user, token: generateToken({ id: user.id }) });
});

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(400).json({ error: 'Usuário não encontrado' });
    return res.json(user);
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao buscar perfil' });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  const { skinEquipada, emotesFavoritos } = req.body;
  try {
    const user = await User.findByIdAndUpdate(req.userId, {
      skinEquipada,
      emotesFavoritos
    }, { new: true });
    return res.json(user);
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao atualizar perfil' });
  }
});

module.exports = router;
