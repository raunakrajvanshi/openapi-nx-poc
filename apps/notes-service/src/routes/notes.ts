import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';

interface Note {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  userId: string;
}

const notes = new Map<string, Note>();

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const { pinned, tag } = req.query as { pinned?: string; tag?: string };
  let userNotes = [...notes.values()].filter((n) => n.userId === req.user!.userId);

  if (pinned !== undefined) {
    const isPinned = pinned === 'true';
    userNotes = userNotes.filter((n) => n.isPinned === isPinned);
  }

  if (tag) {
    userNotes = userNotes.filter((n) => n.tags.includes(tag));
  }

  res.json(userNotes);
});

router.post('/', (req, res) => {
  const { title, content, isPinned = false, tags = [] } = req.body as {
    title: string;
    content: string;
    isPinned?: boolean;
    tags?: string[];
  };

  if (!title) {
    res.status(400).json({ message: 'title is required' });
    return;
  }

  const now = new Date().toISOString();
  const note: Note = {
    id: uuidv4(),
    title,
    content: content ?? '',
    isPinned,
    tags,
    createdAt: now,
    updatedAt: now,
    userId: req.user!.userId,
  };
  notes.set(note.id, note);
  res.status(201).json(note);
});

router.get('/:id', (req, res) => {
  const note = notes.get(req.params.id);
  if (!note || note.userId !== req.user!.userId) {
    res.status(404).json({ message: 'Note not found' });
    return;
  }
  res.json(note);
});

router.put('/:id', (req, res) => {
  const note = notes.get(req.params.id);
  if (!note || note.userId !== req.user!.userId) {
    res.status(404).json({ message: 'Note not found' });
    return;
  }

  const { title, content, isPinned, tags } = req.body as Partial<Note>;
  const updated: Note = {
    ...note,
    title: title ?? note.title,
    content: content ?? note.content,
    isPinned: isPinned ?? note.isPinned,
    tags: tags ?? note.tags,
    updatedAt: new Date().toISOString(),
  };
  notes.set(updated.id, updated);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const note = notes.get(req.params.id);
  if (!note || note.userId !== req.user!.userId) {
    res.status(404).json({ message: 'Note not found' });
    return;
  }
  notes.delete(req.params.id);
  res.status(204).send();
});

export default router;
