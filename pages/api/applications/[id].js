import { seedDemoData, updateApplicationStatus } from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  const {
    query: { id },
    method,
    body,
  } = req;

  if (method === 'PUT' || method === 'PATCH') {
    const updated = updateApplicationStatus(id, body.status);
    if (!updated) {
      return res.status(404).json({ message: 'Application not found' });
    }
    return res.status(200).json({ application: updated });
  }

  res.setHeader('Allow', ['PUT', 'PATCH']);
  return res.status(405).json({ message: 'Method not allowed' });
}
