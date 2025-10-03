import {
  getApplicationsForEmployer,
  getApplicationsForJobSeeker,
  seedDemoData,
} from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  const { method, query } = req;

  if (method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { jobSeekerId, employerId } = query;

  if (jobSeekerId) {
    const results = getApplicationsForJobSeeker(jobSeekerId);
    return res.status(200).json({ applications: results });
  }

  if (employerId) {
    const results = getApplicationsForEmployer(employerId);
    return res.status(200).json({ applications: results });
  }

  return res.status(200).json({ applications: [] });
}
