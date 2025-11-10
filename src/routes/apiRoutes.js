const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { createUser, listUsers } = require('../controllers/userController');
const {
  createComment,
  listComments,
  likeComment,
  unlikeComment,
} = require('../controllers/commentController');

const router = express.Router();

router.post('/users', asyncHandler(createUser));
router.get('/users', asyncHandler(listUsers));

router.post('/comments', asyncHandler(createComment));
router.get('/comments', asyncHandler(listComments));
router.post('/comments/:commentId/likes', asyncHandler(likeComment));
router.delete('/comments/:commentId/likes', asyncHandler(unlikeComment));

module.exports = router;

