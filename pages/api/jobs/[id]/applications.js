import {
  createApplication,
  getApplicationsForJob,
  seedDemoData,
} from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  const {
    query: { id },
    method,
    body,
  } = req;

  if (method === 'GET') {
    const items = getApplicationsForJob(id);
    return res.status(200).json({ applications: items });
  }

  if (method === 'POST') {
    try {
      const application = createApplication({ jobId: id, jobSeekerId: body.jobSeekerId });
      return res.status(201).json({ application });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ message: 'Method not allowed' });
}
