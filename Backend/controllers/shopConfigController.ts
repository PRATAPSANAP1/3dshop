import { Request, Response } from 'express';
import User from '../models/User';
import ShopConfig from '../models/ShopConfig';
import { resolveShop, getAllShopNames } from '../utils/shopResolver';
import { getCache, setCache, invalidateCachePrefix } from '../utils/cache';

export const getShopConfig = async (req: Request, res: Response) => {
  try {
    const shopId = (req as any).shopId || req.user._id;
    let config = await ShopConfig.findOne({ shopId });
    if (!config) {
      config = await ShopConfig.create({ shopId });
    }
    res.json(config);
  } catch (error) {
    console.error('[GET_SHOP_CONFIG_ERROR]:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const saveShopConfig = async (req: Request, res: Response) => {
  try {
    const shopId = (req as any).shopId || req.user._id;
    const config = await ShopConfig.findOneAndUpdate(
      { shopId },
      { ...req.body, shopId },
      { upsert: true, new: true }
    );
    invalidateCachePrefix('shop-config:', 'public:');
    res.json(config);
  } catch (error) {
    console.error('[SAVE_SHOP_CONFIG_ERROR]:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getPublicConfig = async (req: Request, res: Response) => {
  const { shopName } = req.params;
  if (!shopName || shopName === 'null' || shopName === 'undefined') {
    return res.status(404).json({ message: 'Invalid shop name' });
  }
  try {
    const normalizedName = Array.isArray(shopName) ? shopName[0] : shopName;
    const cacheKey = `shop-config:public:${String(normalizedName).toLowerCase()}`;
    const cached = getCache<any>(cacheKey);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cached);
    }
    const resolved = await resolveShop(shopName);
    if (!resolved) return res.status(404).json({ message: 'Shop not found' });
    const config = await ShopConfig.findOne({ shopId: resolved.shopId });
    setCache(cacheKey, config, 60_000);
    res.setHeader('X-Cache', 'MISS');
    res.json(config);
  } catch (error) {
    console.error('[GET_PUBLIC_CONFIG_ERROR]:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getShopsList = async (req: Request, res: Response) => {
  try {
    const cacheKey = 'shop-config:shops-list';
    const cached = getCache<string[]>(cacheKey);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cached);
    }
    const shopNames = await getAllShopNames();
    setCache(cacheKey, shopNames, 60_000);
    res.setHeader('X-Cache', 'MISS');
    res.json(shopNames);
  } catch (error) {
    console.error('[GET_SHOPS_LIST_ERROR]:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
