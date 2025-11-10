const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Profile = require('../models/Profile');
const User = require('../models/User');

function ensureValidObjectId(id, fieldName) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error(`${fieldName} is invalid`);
    error.status = 400;
    throw error;
  }
}

async function createComment(req, res) {
  const {
    profileId,
    userId,
    text,
    mbti = '',
    enneagram = '',
    variant = '',
  } = req.body || {};

  ensureValidObjectId(profileId, 'profileId');
  ensureValidObjectId(userId, 'userId');

  if (!text || !text.trim()) {
    const error = new Error('text is required');
    error.status = 400;
    throw error;
  }

  const [profile, user] = await Promise.all([
    Profile.findById(profileId).exec(),
    User.findById(userId).exec(),
  ]);

  if (!profile) {
    const error = new Error('profile not found');
    error.status = 404;
    throw error;
  }

  if (!user) {
    const error = new Error('user not found');
    error.status = 404;
    throw error;
  }

  const comment = await Comment.create({
    profile: profile._id,
    user: user._id,
    text: text.trim(),
    mbti,
    enneagram,
    variant,
  });

  const populated = await comment.populate('user', 'name');

  res.status(201).json(populated.toJSON());
}

async function listComments(req, res) {
  const {
    profileId,
    mbti,
    enneagram,
    variant,
    sort = 'newest',
  } = req.query;

  ensureValidObjectId(profileId, 'profileId');

  const filter = {
    profile: profileId,
  };

  if (mbti) {
    filter.mbti = mbti;
  }

  if (enneagram) {
    filter.enneagram = enneagram;
  }

  if (variant) {
    filter.variant = variant;
  }

  let sortOption;
  switch (sort) {
    case 'oldest':
      sortOption = { createdAt: 1 };
      break;
    case 'top':
      sortOption = { likesCount: -1, createdAt: -1 };
      break;
    case 'newest':
    default:
      sortOption = { createdAt: -1 };
      break;
  }

  const comments = await Comment.find(filter)
    .populate('user', 'name')
    .sort(sortOption)
    .exec();

  res.json({
    data: comments.map((comment) => comment.toJSON()),
  });
}

async function likeComment(req, res) {
  const { commentId } = req.params;
  const { userId } = req.body || {};

  ensureValidObjectId(commentId, 'commentId');
  ensureValidObjectId(userId, 'userId');

  const [comment, user] = await Promise.all([
    Comment.findById(commentId).exec(),
    User.findById(userId).exec(),
  ]);

  if (!comment) {
    const error = new Error('comment not found');
    error.status = 404;
    throw error;
  }

  if (!user) {
    const error = new Error('user not found');
    error.status = 404;
    throw error;
  }

  const alreadyLiked = comment.likes.some((id) => id.equals(user._id));

  if (!alreadyLiked) {
    comment.likes.push(user._id);
    comment.syncLikesCount();
    await comment.save();
  }

  const populated = await comment.populate('user', 'name');

  res.json(populated.toJSON());
}

async function unlikeComment(req, res) {
  const { commentId } = req.params;
  const { userId } = req.body || {};

  ensureValidObjectId(commentId, 'commentId');
  ensureValidObjectId(userId, 'userId');

  const [comment, user] = await Promise.all([
    Comment.findById(commentId).exec(),
    User.findById(userId).exec(),
  ]);

  if (!comment) {
    const error = new Error('comment not found');
    error.status = 404;
    throw error;
  }

  if (!user) {
    const error = new Error('user not found');
    error.status = 404;
    throw error;
  }

  const originalLength = comment.likes.length;
  comment.likes = comment.likes.filter((id) => !id.equals(user._id));

  if (comment.likes.length !== originalLength) {
    comment.syncLikesCount();
    await comment.save();
  }

  const populated = await comment.populate('user', 'name');

  res.json(populated.toJSON());
}

module.exports = {
  createComment,
  listComments,
  likeComment,
  unlikeComment,
};

