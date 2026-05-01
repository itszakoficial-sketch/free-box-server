const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.use(authMiddleware);

router.post('/add-gold', async (req, res) => {
  const { amount } = req.body;
  try {
    const user = await User.findById(req.userId);
    user.gold += amount || 0;
    await user.save();
    return res.json({ gold: user.gold });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao adicionar ouro' });
  }
});

router.post('/add-gems', async (req, res) => {
  const { amount } = req.body;
  try {
    const user = await User.findById(req.userId);
    user.gems += amount || 0;
    await user.save();
    return res.json({ gems: user.gems });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao adicionar diamantes' });
  }
});

router.post('/spend-gold', async (req, res) => {
  const { amount } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (user.gold < amount) return res.status(400).json({ error: 'Saldo insuficiente' });
    user.gold -= amount;
    await user.save();
    return res.json({ gold: user.gold });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao gastar ouro' });
  }
});

router.post('/spend-gems', async (req, res) => {
  const { amount } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (user.gems < amount) return res.status(400).json({ error: 'Saldo insuficiente' });
    user.gems -= amount;
    await user.save();
    return res.json({ gems: user.gems });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao gastar diamantes' });
  }
});

router.get('/daily-reward', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const now = new Date();
    const lastReward = user.ultimoDailyReward ? new Date(user.ultimoDailyReward) : null;

    if (lastReward && now.toDateString() === lastReward.toDateString()) {
      return res.status(400).json({ error: 'Recompensa diária já resgatada hoje' });
    }

    user.gold += 100;
    user.ultimoDailyReward = now;
    await user.save();

    return res.json({ message: 'Recompensa resgatada!', gold: user.gold });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao resgatar recompensa' });
  }
});

module.exports = router;
