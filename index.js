const User = require('../models/User');
const ChatMessage = require('../models/ChatMessage');

module.exports = (io) => {
  let onlineCount = 0;
  let gameQueue = [];
  let activeGames = {};

  io.on('connection', (socket) => {
    console.log('Novo cliente conectado:', socket.id);
    onlineCount++;
    io.emit('chat:online', { count: onlineCount });

    let currentUser = null;

    // --- CHAT GLOBAL ---
    socket.on('chat:join', async (user) => {
      currentUser = user;
      socket.broadcast.emit('chat:userJoined', { username: user.username });
      
      // Send last 100 messages
      const lastMessages = await ChatMessage.find().sort({ timestamp: -1 }).limit(100);
      socket.emit('chat:history', lastMessages.reverse());
    });

    socket.on('chat:message', async ({ message }) => {
      if (!currentUser || !message) return;
      if (message.length > 200) return;

      // Simple bad words filter
      const badWords = ['ofensa1', 'ofensa2']; // Example
      let filteredMessage = message;
      badWords.forEach(word => {
        const reg = new RegExp(word, 'gi');
        filteredMessage = filteredMessage.replace(reg, '***');
      });

      const chatMsg = {
        userId: currentUser.id,
        username: currentUser.username,
        message: filteredMessage,
        timestamp: new Date()
      };

      await ChatMessage.create(chatMsg);
      io.emit('chat:message', chatMsg);
    });

    // --- MULTIPLAYER (BATTLE ROYALE) ---
    socket.on('game:joinQueue', (user) => {
      if (!user) return;
      if (gameQueue.find(p => p.id === user.id)) return;
      
      gameQueue.push({ ...user, socketId: socket.id });
      console.log(`Fila: ${gameQueue.length} jogadores`);

      if (gameQueue.length >= 10) {
        startMatch(gameQueue.splice(0, 20));
      }
    });

    socket.on('game:leaveQueue', () => {
      gameQueue = gameQueue.filter(p => p.socketId !== socket.id);
    });

    socket.on('game:move', (data) => {
      const gameId = socket.gameId;
      if (gameId && activeGames[gameId]) {
        activeGames[gameId].players[socket.id].pos = data;
      }
    });

    socket.on('game:shoot', (data) => {
      const gameId = socket.gameId;
      if (gameId && activeGames[gameId]) {
        socket.to(gameId).emit('game:shoot', { playerId: socket.id, ...data });
      }
    });

    socket.on('game:hit', async (data) => {
      const gameId = socket.gameId;
      if (gameId && activeGames[gameId]) {
        const target = activeGames[gameId].players[data.targetId];
        if (target) {
          target.hp -= data.damage;
          if (target.hp <= 0) {
            io.to(gameId).emit('game:killFeed', { killer: currentUser.username, victim: target.username });
            io.to(data.targetId).emit('game:death', { killerId: socket.id });
            
            // Update stats in DB
            await User.findByIdAndUpdate(currentUser.id, { $inc: { kills: 1, exp: 25, gold: 50 } });
          }
        }
      }
    });

    socket.on('disconnect', () => {
      onlineCount--;
      io.emit('chat:online', { count: onlineCount });
      if (currentUser) {
        socket.broadcast.emit('chat:userLeft', { username: currentUser.username });
      }
      gameQueue = gameQueue.filter(p => p.socketId !== socket.id);
    });
  });

  function startMatch(players) {
    const gameId = `game_${Date.now()}`;
    const gamePlayers = {};
    
    players.forEach(p => {
      gamePlayers[p.socketId] = { ...p, hp: 100, pos: { x: 0, y: 0, angle: 0 } };
      const s = io.sockets.sockets.get(p.socketId);
      if (s) {
        s.join(gameId);
        s.gameId = gameId;
      }
    });

    activeGames[gameId] = {
      id: gameId,
      players: gamePlayers,
      startTime: Date.now(),
      zone: { x: 0, y: 0, radius: 1000 }
    };

    io.to(gameId).emit('game:countdown', { seconds: 5 });

    setTimeout(() => {
      io.to(gameId).emit('game:start');
      
      // Game Loop (30fps)
      const interval = setInterval(() => {
        if (!activeGames[gameId]) return clearInterval(interval);
        
        io.to(gameId).emit('game:state', {
          players: activeGames[gameId].players,
          zone: activeGames[gameId].zone
        });

        // Zone shrink logic
        activeGames[gameId].zone.radius -= 0.1;
        if (activeGames[gameId].zone.radius <= 0) {
          // End game logic
          clearInterval(interval);
          delete activeGames[gameId];
        }
      }, 1000 / 30);

    }, 5000);
  }
};
