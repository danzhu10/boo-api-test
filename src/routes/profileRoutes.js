const express = require('express');
const {
  createProfile,
  renderLatestProfile,
  renderProfilePage,
} = require('../controllers/profileController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/profiles', asyncHandler(createProfile));

router.get(
  '/profiles/:profileId',
  asyncHandler(async (req, res) => renderProfilePage(req, res))
);

router.get(
  '/',
  asyncHandler(async (req, res) => renderLatestProfile(req, res))
);

router.get(
  '/:profileId',
  asyncHandler(async (req, res) => renderProfilePage(req, res))
);

module.exports = router;

