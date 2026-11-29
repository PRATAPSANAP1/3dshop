import express from 'express';
import { getDoors, createDoor, deleteDoor, getPublicDoors } from '../controllers/doorController';
import { protect } from '../middleware/auth';
import { cacheMiddleware } from '../utils/cache';

const router = express.Router();

router.get('/', protect, getDoors);
router.post('/', protect, createDoor);
router.delete('/:id', protect, deleteDoor);
router.get('/public/:shopName', cacheMiddleware('public:doors', 45_000), getPublicDoors);

export default router;
