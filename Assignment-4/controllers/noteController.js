const mongoose = require('mongoose');
const Note = require('../models/Note');
const appEvents = require('../events/appEvents');

async function findAuthorizedNote(noteId, user) {
  if (!mongoose.isValidObjectId(noteId)) {
    throw Object.assign(new Error('Invalid note ID'), { statusCode: 400 });
  }

  const note = await Note.findById(noteId);
  if (!note) {
    throw Object.assign(new Error('Note not found'), { statusCode: 404 });
  }

  const isOwner = note.owner.toString() === user.id;
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    appEvents.emit('auth:forbidden', {
      userId: user.id,
      role: user.role,
      path: `/api/notes/${noteId}`,
      reason: 'Attempted access to another user note',
    });
    throw Object.assign(new Error('Access denied: you do not own this note'), { statusCode: 403 });
  }

  return note;
}

async function createNote(req, res, next) {
  try {
    const { title, content } = req.body || {};

    if (!title || !content || !String(title).trim() || !String(content).trim()) {
      return res.status(400).json({ message: 'Both title and content are required' });
    }

    const note = await Note.create({
      title: String(title).trim(),
      content: String(content).trim(),
      owner: req.user.id,
    });

    appEvents.emit('note:created', {
      noteId: note._id.toString(),
      ownerId: req.user.id,
      title: note.title,
    });

    return res.status(201).json(note);
  } catch (err) {
    return next(err);
  }
}

async function getMyNotes(req, res, next) {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    return res.status(200).json(notes);
  } catch (err) {
    return next(err);
  }
}

async function getNoteById(req, res, next) {
  try {
    const note = await findAuthorizedNote(req.params.id, req.user);
    return res.status(200).json(note);
  } catch (err) {
    return next(err);
  }
}

async function updateNote(req, res, next) {
  try {
    const note = await findAuthorizedNote(req.params.id, req.user);
    const { title, content } = req.body || {};

    const hasTitle = title !== undefined;
    const hasContent = content !== undefined;
    if (!hasTitle && !hasContent) {
      return res.status(400).json({ message: 'Provide title or content to update' });
    }

    if (hasTitle) {
      const trimmedTitle = String(title).trim();
      if (!trimmedTitle) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      note.title = trimmedTitle;
    }

    if (hasContent) {
      const trimmedContent = String(content).trim();
      if (!trimmedContent) {
        return res.status(400).json({ message: 'Content cannot be empty' });
      }
      note.content = trimmedContent;
    }

    await note.save();

    appEvents.emit('note:updated', {
      noteId: note._id.toString(),
      actorId: req.user.id,
      title: note.title,
    });

    return res.status(200).json(note);
  } catch (err) {
    return next(err);
  }
}

async function deleteNote(req, res, next) {
  try {
    const note = await findAuthorizedNote(req.params.id, req.user);
    await note.deleteOne();

    appEvents.emit('note:deleted', {
      noteId: note._id.toString(),
      actorId: req.user.id,
    });

    return res.status(200).json({ message: 'Note deleted', id: note._id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
