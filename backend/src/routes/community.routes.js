const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const communityController = require('../controllers/community.controller');

// Routes publiques (lecture)
router.get('/', communityController.getAll);

// Routes protégées
router.use(authMiddleware);
router.post('/', communityController.create);
router.get('/my-posts', communityController.getMyPosts);
router.put('/:id', communityController.update);
router.delete('/:id', communityController.delete);
router.post('/:id/like', communityController.toggleLike);
router.get('/:id/comments', communityController.getComments);
router.post('/:id/comments', communityController.addComment);
router.delete('/:id/comments/:commentId', communityController.deleteComment);

module.exports = router;
