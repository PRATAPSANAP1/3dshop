import express from 'express';
import { protect, admin } from '../middleware/auth';
import { cacheMiddleware } from '../utils/cache';
import { 
  getFrequentlyBoughtTogether, 
  getRecommendationsForUser, 
  getCustomerSegments, 
  predictNextProduct,
  getSmartProductSuggestions
} from '../controllers/mlController';

const router = express.Router();

// Public / Shopper
router.get('/recommendations/apriori/:productId', cacheMiddleware('ml:apriori', 60_000), getFrequentlyBoughtTogether);
router.post('/recommendations/sequence', predictNextProduct);
router.get('/recommendations/suggestions', cacheMiddleware('ml:suggestions', 60_000), getSmartProductSuggestions);
router.post('/recommendations/suggestions', getSmartProductSuggestions);

// Protected Shopper
router.get('/recommendations/cf', protect, getRecommendationsForUser);

// Admin Only
router.get('/segmentation/k-means', protect, admin, getCustomerSegments);

export default router;
