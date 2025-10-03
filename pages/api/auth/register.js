import { createUser, seedDemoData, users } from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { email, password, role, name, location, company } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ message: 'Email, password, and role are required.' });
  }

  const existing = users.find((user) => user.email === email && user.role === role);
  if (existing) {
    return res.status(400).json({ message: 'An account with this email already exists for this role.' });
  }

  const user = createUser({
    email,
    password,
    role,
    name: name || '',
    location: location || '',
    company: role === 'employer' ? { ...company } : undefined,
  });

  return res.status(201).json({ user });
}
