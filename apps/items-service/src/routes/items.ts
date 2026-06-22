import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middleware/auth.js';

interface Item {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  userId: string;
}

const items = new Map<string, Item>();

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const userItems = [...items.values()].filter((i) => i.userId === req.user!.userId);
  res.json(userItems);
});

router.post('/', (req, res) => {
  const { title, description } = req.body as { title: string; description: string };
  if (!title) {
    res.status(400).json({ message: 'title is required' });
    return;
  }

  const item: Item = {
    id: uuidv4(),
    title,
    description: description ?? '',
    completed: false,
    createdAt: new Date().toISOString(),
    userId: req.user!.userId,
  };
  items.set(item.id, item);
  res.status(201).json(item);
});

router.get('/:id', (req, res) => {
  const item = items.get(req.params.id);
  if (!item || item.userId !== req.user!.userId) {
    res.status(404).json({ message: 'Item not found' });
    return;
  }
  res.json(item);
});

router.put('/:id', (req, res) => {
  const item = items.get(req.params.id);
  if (!item || item.userId !== req.user!.userId) {
    res.status(404).json({ message: 'Item not found' });
    return;
  }

  const { title, description, completed } = req.body as Partial<Item>;
  const updated: Item = {
    ...item,
    title: title ?? item.title,
    description: description ?? item.description,
    completed: completed ?? item.completed,
  };
  items.set(updated.id, updated);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const item = items.get(req.params.id);
  if (!item || item.userId !== req.user!.userId) {
    res.status(404).json({ message: 'Item not found' });
    return;
  }
  items.delete(req.params.id);
  res.status(204).send();
});

export default router;
