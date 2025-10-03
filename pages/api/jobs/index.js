import { createJob, listJobs, seedDemoData } from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  if (req.method === 'GET') {
    const { keywords = '', location = '', employmentType = '', includeFilled = 'false' } = req.query;
    const results = listJobs({
      keywords,
      location,
      employmentType,
      includeFilled: includeFilled === 'true',
    });
    return res.status(200).json({ jobs: results });
  }

  if (req.method === 'POST') {
    const job = createJob(req.body);
    return res.status(201).json({ job });
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ message: 'Method not allowed' });
}
