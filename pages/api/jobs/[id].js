import { getJobById, seedDemoData, updateJob } from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  const {
    query: { id },
    method,
    body,
  } = req;

  const job = getJobById(id);
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }

  if (method === 'GET') {
    return res.status(200).json({ job });
  }

  if (method === 'PUT' || method === 'PATCH') {
    const updated = updateJob(id, body);
    return res.status(200).json({ job: updated });
  }

  res.setHeader('Allow', ['GET', 'PUT', 'PATCH']);
  return res.status(405).json({ message: 'Method not allowed' });
}
