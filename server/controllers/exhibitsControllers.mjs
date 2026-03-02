import Exhibit from '../models/exhibitsModels.mjs'
import { getVuforiaAPI } from '../config/vuforia.mjs'

// returns the full exhibit record matching the given targetId
export const getExhibit = async (req, res) => {
  const { targetId } = req.query;

  const data = await Exhibit.findOne({ targetId });

  res.send(data || {});
};

// returns only the updatedAt timestamp, used by the client to check for updates
export const checkExhibit = async (req, res) => {
  const { targetId } = req.query;

  const data = await Exhibit.findOne({ targetId }, { updatedAt: 1, _id: 0 });

  if (!data) {
    return res.status(404).json({ updatedAt: '' });
  }

  res.json({ updatedAt: data.updatedAt });
};

// fetches the Vuforia tracking rating for a given targetId
export const getMarkerRating = async (req, res) => {
  const { targetId } = req.query;

  if (!targetId) {
    return res.status(400).json({ error: 'targetId is required' });
  }

  try {
    const vuforiaAPI = getVuforiaAPI();
    const targetInfo = await vuforiaAPI.getTarget(targetId);

    res.json({
      status: targetInfo.status,
      trackingRating: targetInfo.target_record?.tracking_rating ?? null,
      name: targetInfo.target_record?.name ?? null,
    });
  } catch (error) {
    console.error('Failed to get marker rating:', error);

    if (error.statusCode === 404) {
      return res.status(404).json({ error: 'Target not found' });
    }

    res.status(500).json({
      error: 'Failed to get marker rating',
      message: error.message || 'Unknown error'
    });
  }
};
