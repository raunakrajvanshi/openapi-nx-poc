import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

export const JWT_SECRET = process.env.JWT_SECRET ?? 'poc-secret-key';

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}

export const users = new Map<string, StoredUser>();

const router = Router();

router.post('/register', (req, res) => {
  const { email, password, name } = req.body as { email: string; password: string; name: string };

  if (!email || !password || !name) {
    res.status(400).json({ message: 'email, password, and name are required' });
    return;
  }

  if ([...users.values()].some((u) => u.email === email)) {
    res.status(409).json({ message: 'Email already in use' });
    return;
  }

  const user: StoredUser = { id: uuidv4(), email, name, passwordHash: password };
  users.set(user.id, user);

  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = [...users.values()].find((u) => u.email === email);
  if (!user || user.passwordHash !== password) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.status(200).json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

export default router;
