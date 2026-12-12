const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createNote);
router.get('/', getMyNotes);
router.get('/:id', getNoteById);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

module.exports = router;
