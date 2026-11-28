const KEYWORD_IMAGES: { keywords: string[]; url: string }[] = [
  { keywords: ['milk', 'doodh', 'lassi', 'buttermilk'], url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['butter', 'margarine'], url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['cheese', 'paneer', 'mozzarella', 'cheddar'], url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['curd', 'dahi', 'yogurt', 'yoghurt'], url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['ice cream', 'kulfi', 'dessert', 'gulab jamun', 'rasgulla'], url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['bread', 'pav', 'bun', 'toast', 'rusk'], url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['biscuit', 'cookie', 'oreo', 'parle', 'marie', 'bourbon', 'cracker'], url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['chocolate', 'cadbury', 'dairy milk', 'kitkat', 'cocoa', 'candy', 'sweet'], url: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['chips', 'lays', 'kurkure', 'nachos', 'popcorn', 'namkeen', 'bhujia', 'snack'], url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['coffee', 'nescafe', 'bru', 'espresso'], url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['tea', 'chai', 'green tea'], url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['rice', 'basmati', 'sona masoori', 'kolam', 'poha'], url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['atta', 'flour', 'maida', 'suji', 'rava', 'besan', 'wheat', 'millet'], url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['oil', 'ghee', 'mustard', 'olive'], url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['dal', 'chana', 'rajma', 'moong', 'toor', 'urad', 'masoor', 'peas', 'lobiya', 'soya'], url: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['turmeric', 'haldi', 'chilli', 'mirch', 'masala', 'cumin', 'jeera', 'coriander', 'pepper', 'cardamom', 'spice'], url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['sugar', 'salt', 'jaggery', 'honey'], url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['soap', 'body wash', 'handwash', 'sanitizer', 'lotion', 'cream'], url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['shampoo', 'conditioner', 'hair oil', 'face wash'], url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['detergent', 'surf', 'ariel', 'vim', 'cleaner', 'harpic', 'lizol', 'phenyl', 'sponge', 'broom'], url: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['fries', 'nuggets', 'samosa', 'burger', 'patty', 'pizza', 'frozen', 'corn'], url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['dog', 'pedigree', 'drools', 'royal canin'], url: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['cat', 'whiskas', 'litter'], url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['football', 'basketball', 'volleyball', 'tennis', 'cricket', 'badminton', 'shuttle'], url: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['yoga', 'gym', 'fitness', 'rope', 'grip', 'push up', 'roller', 'goggles', 'bottle'], url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80' },
  { keywords: ['pen', 'pencil', 'notebook', 'marker', 'highlighter', 'stapler', 'tape', 'scissor', 'paper', 'file', 'folder'], url: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80' },
];

const CATEGORY_IMAGES: Record<string, string> = {
  'Biscuits': 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80',
  'Bulk Grains': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
  'Chips & Snacks': 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80',
  'Chocolates & Sweets': 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=400&q=80',
  'Cleaning & Care': 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=400&q=80',
  'Dairy Products': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80',
  'Fresh Dairy & Desserts': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=400&q=80',
  'Frozen Food': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80',
  'Ground Spices': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80',
  'Household Goods': 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=400&q=80',
  'Oils & Ghee': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80',
  'Personal Care': 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=400&q=80',
  'Pet Care': 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
  'Pulses': 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=400&q=80',
  'Rice & Flour': 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=400&q=80',
  'Sports & Fitness': 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80',
  'Staples': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80',
  'Stationery': 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80',
  'Tea & Coffee': 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=400&q=80',
  'Whole Spices': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80',
};

const FALLBACK_URL = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

export function generateProductImageUrl(productName?: string, category?: string): string {
  const lower = (productName || '').toLowerCase();
  for (const entry of KEYWORD_IMAGES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.url;
    }
  }
  return (category && CATEGORY_IMAGES[category]) || FALLBACK_URL;
}
