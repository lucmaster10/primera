import { getReviewsForTarget, getUserById, seedDemoData, updateUser } from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  const {
    query: { id },
    method,
    body,
  } = req;

  const user = getUserById(id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (method === 'GET') {
    const seekerReviews = getReviewsForTarget(id, 'jobseeker');
    const employerReviews = getReviewsForTarget(id, 'employer');
    return res.status(200).json({ user, reviews: [...seekerReviews, ...employerReviews] });
  }

  if (method === 'PUT') {
    const updated = updateUser(id, body);
    return res.status(200).json({ user: updated });
  }

  res.setHeader('Allow', ['GET', 'PUT']);
  return res.status(405).json({ message: 'Method not allowed' });
}
