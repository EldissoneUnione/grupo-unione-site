
const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { authMiddleware, roleMiddleware } = require('../middlewares/auth');
const rateLimit = require('../middlewares/rateLimit');

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Muitos envios seguidos. Tente novamente mais tarde.',
});

router.get('/', authMiddleware, contactController.getAll);
router.get('/:id', authMiddleware, contactController.getById);
router.post('/', contactLimiter, contactController.create);
router.put('/:id', authMiddleware, roleMiddleware(['ADMIN', 'MANAGER']), contactController.update);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN']), contactController.delete);

module.exports = router;
