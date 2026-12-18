const { col, oid } = require('../db');

let io = null;
const setIO = (instance) => { io = instance; };
const emitToUser = (userId, event, payload) => {
  if (io) io.to(`user:${userId}`).emit(event, payload);
};

const serializeNotification = (n) => ({
  id: String(n._id),
  type: n.type,
  message: n.message,
  projectId: n.projectId ? String(n.projectId) : null,
  from: n.from || null,
  read: !!n.read,
  createdAt: n.createdAt,
});

// Stores a notification and pushes it live to that one user only.
// It is always saved first, so even if the socket is down the person still gets it (the client also polls).
async function notify({ userId, type, message, projectId = null, from = null }) {
  try {
    const doc = {
      userId: oid(userId),
      type,
      message,
      projectId: projectId ? oid(projectId) : null,
      from: from ? { id: String(from._id), name: from.name, image: from.image || null } : null,
      read: false,
      createdAt: new Date(),
    };
    const r = await col('notifications').insertOne(doc);
    emitToUser(String(userId), 'notification', serializeNotification({ ...doc, _id: r.insertedId }));
  } catch (e) {
    console.error('notify failed:', e.message);
  }
}

module.exports = { setIO, emitToUser, notify, serializeNotification };
