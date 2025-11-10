const mongoose = require('mongoose');
const Profile = require('../models/Profile');

const DEFAULT_IMAGE_URL = 'https://soulverse.boo.world/images/1.png';

function buildProfilePayload(body = {}) {
  const {
    name,
    description = '',
    mbti = '',
    enneagram = '',
    variant = '',
    tritype = '',
    socionics = '',
    sloan = '',
    psyche = '',
    temperaments = '',
    image = DEFAULT_IMAGE_URL,
  } = body;

  if (!name) {
    const error = new Error('name is required');
    error.status = 400;
    throw error;
  }

  return {
    name,
    description,
    mbti,
    enneagram,
    variant,
    tritype: tritype ? String(tritype) : '',
    socionics,
    sloan,
    psyche,
    temperaments,
    image: image || DEFAULT_IMAGE_URL,
  };
}

async function createProfile(req, res) {
  const payload = buildProfilePayload(req.body);
  const profile = await Profile.create(payload);
  res.status(201).json(profile.toJSON());
}

async function renderLatestProfile(req, res) {
  const profile = await Profile.findOne().sort({ createdAt: -1 }).lean();

  if (!profile) {
    return res.status(404).send('Profile not found');
  }

  return res.render('profile_template', {
    profile,
  });
}

async function renderProfilePage(req, res) {
  const { profileId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(profileId)) {
    return res.status(404).send('Profile not found');
  }

  const profile = await Profile.findById(profileId).lean();

  if (!profile) {
    return res.status(404).send('Profile not found');
  }

  return res.render('profile_template', {
    profile,
  });
}

module.exports = {
  buildProfilePayload,
  createProfile,
  renderLatestProfile,
  renderProfilePage,
};

