const { EventEmitter } = require('events');

const appEvents = new EventEmitter();

appEvents.on('user:registered', ({ userId, username, role }) => {
  console.log(`[event] user:registered -> ${username} (${role}) [${userId}]`);
});

appEvents.on('user:login', ({ userId, username, role }) => {
  console.log(`[event] user:login -> ${username} (${role}) [${userId}]`);
});

appEvents.on('auth:forbidden', ({ userId, role, path, reason }) => {
  console.warn(`[event] auth:forbidden -> ${path} by ${userId} (${role}): ${reason}`);
});

appEvents.on('note:created', ({ noteId, ownerId, title }) => {
  console.log(`[event] note:created -> "${title}" (${noteId}) by ${ownerId}`);
});

appEvents.on('note:updated', ({ noteId, actorId, title }) => {
  console.log(`[event] note:updated -> "${title}" (${noteId}) by ${actorId}`);
});

appEvents.on('note:deleted', ({ noteId, actorId }) => {
  console.log(`[event] note:deleted -> ${noteId} by ${actorId}`);
});

appEvents.on('chat:message', ({ room, username }) => {
  console.log(`[event] chat:message -> [${room}] ${username}`);
});

module.exports = appEvents;
