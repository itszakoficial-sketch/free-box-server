const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Ranking (Public)
router.get('/ranking/kills', async (req, res) => {
  const top = await User.find().sort({ kills: -1 }).limit(100).select('username level kills vitorias gold skinEquipada');
  return res.json(top);
});

router.get('/ranking/level', async (req, res) => {
  const top = await User.find().sort({ level: -1 }).limit(100).select('username level kills vitorias gold skinEquipada');
  return res.json(top);
});

router.get('/ranking/gold', async (req, res) => {
  const top = await User.find().sort({ gold: -1 }).limit(100).select('username level kills vitorias gold skinEquipada');
  return res.json(top);
});

router.get('/ranking/victories', async (req, res) => {
  const top = await User.find().sort({ vitorias: -1 }).limit(100).select('username level kills vitorias gold skinEquipada');
  return res.json(top);
});

router.get('/ranking/search', async (req, res) => {
  const { username } = req.query;
  const users = await User.find({ username: new RegExp(username, 'i') }).limit(10).select('username level kills vitorias gold skinEquipada');
  return res.json(users);
});

// Stats (Private)
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    return res.json({
      totalPartidas: user.partidas,
      totalKills: user.kills,
      totalVitorias: user.vitorias,
      totalOuroGanho: user.gold, // Simplified
      totalDiamantes: user.gems,
      // For "today" stats, we would need a more complex tracking system or a separate model
      killsHoje: 0, 
      partidasHoje: 0
    });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao buscar estatísticas' });
  }
});

module.exports = router;
