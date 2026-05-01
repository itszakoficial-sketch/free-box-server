const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.use(authMiddleware);

// Mock data for shop items
const SKINS = [
  { id: 'skin_ninja', name: 'Ninja', price: 500, currency: 'gold' },
  { id: 'skin_robot', name: 'Robô', price: 1000, currency: 'gold' },
  { id: 'skin_gold', name: 'Dourada', price: 50, currency: 'gems' }
];

const EMOTES = [
  { id: 'dance_1', name: 'Dança 1', price: 200, currency: 'gold' },
  { id: 'laugh', name: 'Rir', price: 10, currency: 'gems' }
];

const BAUS = [
  { id: 'bau_comum', name: 'Baú Comum', price: 100, currency: 'gold' },
  { id: 'bau_raro', name: 'Baú Raro', price: 20, currency: 'gems' }
];

router.get('/skins', (req, res) => res.json(SKINS));
router.get('/emotes', (req, res) => res.json(EMOTES));
router.get('/baus', (req, res) => res.json(BAUS));

router.post('/buy', async (req, res) => {
  const { itemId, tipo } = req.body;
  try {
    const user = await User.findById(req.userId);
    let item;

    if (tipo === 'skin') item = SKINS.find(s => s.id === itemId);
    else if (tipo === 'emote') item = EMOTES.find(e => e.id === itemId);
    else if (tipo === 'bau') item = BAUS.find(b => b.id === itemId);

    if (!item) return res.status(404).json({ error: 'Item não encontrado' });

    if (item.currency === 'gold') {
      if (user.gold < item.price) return res.status(400).json({ error: 'Ouro insuficiente' });
      user.gold -= item.price;
    } else {
      if (user.gems < item.price) return res.status(400).json({ error: 'Diamantes insuficientes' });
      user.gems -= item.price;
    }

    if (tipo === 'skin') {
      if (user.skins.includes(itemId)) return res.status(400).json({ error: 'Você já possui esta skin' });
      user.skins.push(itemId);
    } else if (tipo === 'emote') {
      if (user.emotes.includes(itemId)) return res.status(400).json({ error: 'Você já possui este emote' });
      user.emotes.push(itemId);
    } else if (tipo === 'bau') {
      user.baus.push({ id: itemId, name: item.name, acquiredAt: new Date() });
    }

    await user.save();
    return res.json({ message: 'Compra realizada!', user });
  } catch (err) {
    return res.status(400).json({ error: 'Erro na compra' });
  }
});

router.post('/open-bau', async (req, res) => {
  const { bauIndex } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (!user.baus[bauIndex]) return res.status(404).json({ error: 'Baú não encontrado' });

    // Simple random loot logic
    const lootType = Math.random() > 0.5 ? 'gold' : 'gems';
    const amount = lootType === 'gold' ? Math.floor(Math.random() * 200) + 50 : Math.floor(Math.random() * 10) + 1;

    if (lootType === 'gold') user.gold += amount;
    else user.gems += amount;

    user.baus.splice(bauIndex, 1);
    await user.save();

    return res.json({ message: 'Baú aberto!', loot: { type: lootType, amount }, user });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao abrir baú' });
  }
});

// Inventory Routes
router.get('/inventory', async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    return res.json({ skins: user.skins, emotes: user.emotes, baus: user.baus });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao buscar inventário' });
  }
});

router.post('/equip-skin', async (req, res) => {
  const { skinId } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (!user.skins.includes(skinId)) return res.status(400).json({ error: 'Skin não possuída' });
    user.skinEquipada = skinId;
    await user.save();
    return res.json({ skinEquipada: user.skinEquipada });
  } catch (err) {
    return res.status(400).json({ error: 'Erro ao equipar skin' });
  }
});

module.exports = router;
