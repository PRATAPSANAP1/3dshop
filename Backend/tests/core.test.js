const test = require('node:test');
const assert = require('node:assert/strict');
const { getCache, setCache, invalidateCachePrefix, clearCache } = require('../dist/utils/cache');
const { generateProductImageUrl } = require('../dist/utils/productImageHelper');

test('cache stores, retrieves, and invalidates by prefix', () => {
  clearCache();
  setCache('public:search:milk', [{ productName: 'Milk' }], 5000);
  setCache('shop-config:main', { width: 30 }, 5000);

  assert.deepEqual(getCache('public:search:milk'), [{ productName: 'Milk' }]);
  assert.deepEqual(getCache('shop-config:main'), { width: 30 });

  invalidateCachePrefix('public:');
  assert.equal(getCache('public:search:milk'), null);
  assert.deepEqual(getCache('shop-config:main'), { width: 30 });
});

test('cache respects TTL expiration', async () => {
  clearCache();
  setCache('temp:key', 'value', 20);
  assert.equal(getCache('temp:key'), 'value');
  await new Promise((r) => setTimeout(r, 35));
  assert.equal(getCache('temp:key'), null);
});

test('generateProductImageUrl matches product keywords and categories', () => {
  const milkImg = generateProductImageUrl('Amul Taaza Milk 1L', 'Dairy Products');
  const riceImg = generateProductImageUrl('Basmati Rice 5kg', 'Rice & Flour');
  const fallbackImg = generateProductImageUrl('Unknown Item', 'Unknown Category');

  assert.ok(milkImg.startsWith('https://'));
  assert.ok(riceImg.startsWith('https://'));
  assert.notEqual(milkImg, riceImg);
  assert.ok(fallbackImg.startsWith('https://'));
});
