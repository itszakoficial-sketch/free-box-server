const express = require('express');
const User = require('../models/User');
const FriendRequest = require('../models/FriendRequest');
const Gift = require('../models/Gift');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.use(authMiddleware);

// Friends
router.post('/add', async (req, res) => {
  const { friendUsername } = req.body;
  try {
    const friend = await User.findOne({ username: friendUsername });
    if (!friend) return res.status(404).json({ error: 'Usuário não encontrado' });
    if (friend.id === req.userId) return res.status(400).json({ error: 'Você não pode adicionar a si mesmo' });

    const existingRequest = await FriendRequest.findOne({
      $or: [
        { from: req.userId, to: friend.id },
        { from: friend.id, to: req.userId }
      ]
    });

    if (existingRequest) return res.status(400).json({ error: 'Solicitação já existe ou vocês já são amigos' });

    await FriendRequest.create({ from: req.userId, to: friend.id });
    return res.json({ message: 'Solicitação enviada!' });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao adicionar amigo' });
  }
});

router.post('/accept', async (req, res) => {
  const { requestId } = req.body;
  try {
    const request = await FriendRequest.findById(requestId);
    if (!request || request.to.toString() !== req.userId) return res.status(404).json({ error: 'Solicitação não encontrada' });

    request.status = 'accepted';
    await request.save();
    return res.json({ message: 'Solicitação aceita!' });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao aceitar solicitação' });
  }
});

router.get('/', async (req, res) => {
  try {
    const friends = await FriendRequest.find({
      $or: [{ from: req.userId }, { to: req.userId }],
      status: 'accepted'
    }).populate('from to', 'username online skinEquipada level');

    const friendList = friends.map(f => f.from.id === req.userId ? f.to : f.from);
    return res.json(friendList);
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao buscar amigos' });
  }
});

// Gifts
router.post('/gifts/send', async (req, res) => {
  const { friendId, tipo, quantidade, bauId } = req.body;
  try {
    const user = await User.findById(req.userId);
    const friend = await User.findById(friendId);
    if (!friend) return res.status(404).json({ error: 'Amigo não encontrado' });

    // Daily limit check
    const today = new Date().setHours(0, 0, 0, 0);
    const giftsToday = await Gift.countDocuments({ from: req.userId, createdAt: { $gte: today } });
    if (giftsToday >= 5) return res.status(400).json({ error: 'Limite diário de 5 presentes atingido' });

    if (tipo === 'gold') {
      if (user.gold < quantidade) return res.status(400).json({ error: 'Ouro insuficiente' });
      user.gold -= quantidade;
      friend.gold += quantidade;
    } else if (tipo === 'gems') {
      if (user.gems < quantidade) return res.status(400).json({ error: 'Diamantes insuficientes' });
      user.gems -= quantidade;
      friend.gems += quantidade;
    } else if (tipo === 'bau') {
      // Logic for sending a chest from inventory or buying one
      // For simplicity, let's assume it's from inventory
      const bauIdx = user.baus.findIndex(b => b.id === bauId);
      if (bauIdx === -1) return res.status(400).json({ error: 'Baú não encontrado no inventário' });
      const bau = user.baus.splice(bauIdx, 1)[0];
      friend.baus.push(bau);
    }

    await user.save();
    await friend.save();
    await Gift.create({ from: req.userId, to: friendId, tipo, quantidade, bauId });

    return res.json({ message: 'Presente enviado!' });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao enviar presente' });
  }
});

router.get('/gifts/history', async (req, res) => {
  try {
    const history = await Gift.find({
      $or: [{ from: req.userId }, { to: req.userId }]
    }).populate('from to', 'username');
    return res.json(history);
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao buscar histórico' });
  }
});

module.exports = router;
