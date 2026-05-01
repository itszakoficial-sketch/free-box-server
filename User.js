const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  playerId: { type: String, unique: true }, // FB-XXXXXX
  gold: { type: Number, default: 0 },
  gems: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  exp: { type: Number, default: 0 },
  expProximo: { type: Number, default: 100 },
  skins: { type: [String], default: ['default'] },
  emotes: { type: [String], default: ['wave'] },
  skinEquipada: { type: String, default: 'default' },
  emotesFavoritos: { type: [String], default: [] },
  baus: { type: [Object], default: [] },
  kills: { type: Number, default: 0 },
  vitorias: { type: Number, default: 0 },
  partidas: { type: Number, default: 0 },
  ultimoBauGratis: { type: Date },
  ultimoDailyReward: { type: Date },
  online: { type: Boolean, default: false },
  ultimoLogin: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
