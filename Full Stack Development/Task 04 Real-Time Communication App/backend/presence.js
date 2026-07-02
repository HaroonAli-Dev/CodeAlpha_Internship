const onlineUsers = new Map();

const addSocket = (userId, socketId) => {
  const sockets = onlineUsers.get(userId) || new Set();
  sockets.add(socketId);
  onlineUsers.set(userId, sockets);
};

const removeSocket = (socketId) => {
  for (const [userId, sockets] of onlineUsers.entries()) {
    if (sockets.has(socketId)) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        onlineUsers.delete(userId);
        return userId;
      }
      return null;
    }
  }
  return null;
};

const getOnlineUserIds = () => Array.from(onlineUsers.keys());

const getSockets = (userId) => Array.from(onlineUsers.get(userId) || []);

module.exports = {
  onlineUsers,
  addSocket,
  removeSocket,
  getOnlineUserIds,
  getSockets,
};
