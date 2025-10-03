import { createReview, getReviewsForTarget, seedDemoData } from '@/lib/dataStore';

export default function handler(req, res) {
  seedDemoData();

  const { method, body, query } = req;

  if (method === 'GET') {
    const { targetId, targetType } = query;
    const items = targetId && targetType ? getReviewsForTarget(targetId, targetType) : [];
    return res.status(200).json({ reviews: items });
  }

  if (method === 'POST') {
    const review = createReview(body);
    return res.status(201).json({ review });
  }

  res.setHeader('Allow', ['GET', 'POST']);
  return res.status(405).json({ message: 'Method not allowed' });
}
