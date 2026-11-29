const API_ORIGIN = process.env.PUBLIC_API_ORIGIN || 'https://threedshop-dg44.onrender.com';

export function generateProductImageUrl(productName?: string, category?: string, id?: string): string {
  const params = new URLSearchParams();
  if (productName) params.set('name', productName);
  if (category) params.set('category', category);
  if (id) params.set('id', id);
  return `${API_ORIGIN}/api/public/product-visual?${params.toString()}`;
}

interface VisualSpec {
  keywords: string[];
  type:
    | 'bottle'
    | 'carton'
    | 'bag'
    | 'jar'
    | 'box'
    | 'loaf'
    | 'cookie'
    | 'chocolate'
    | 'chips'
    | 'cup'
    | 'cheese'
    | 'sports'
    | 'stationery'
    | 'pet'
    | 'frozen';
  primary: string;
  secondary: string;
  accent: string;
  emoji: string;
}

const VISUAL_SPECS: VisualSpec[] = [
  { keywords: ['milk', 'doodh', 'lassi', 'buttermilk'], type: 'carton', primary: '#e0f2fe', secondary: '#38bdf8', accent: '#0284c7', emoji: '🥛' },
  { keywords: ['butter', 'margarine'], type: 'box', primary: '#fef08a', secondary: '#facc15', accent: '#ca8a04', emoji: '🧈' },
  { keywords: ['cheese', 'paneer', 'mozzarella', 'cheddar'], type: 'cheese', primary: '#fde047', secondary: '#f59e0b', accent: '#b45309', emoji: '🧀' },
  { keywords: ['curd', 'dahi', 'yogurt', 'yoghurt'], type: 'jar', primary: '#f8fafc', secondary: '#bae6fd', accent: '#0ea5e9', emoji: '🥣' },
  { keywords: ['ice cream', 'kulfi', 'dessert', 'gulab jamun', 'rasgulla'], type: 'cup', primary: '#fce7f3', secondary: '#f472b6', accent: '#db2777', emoji: '🍨' },
  { keywords: ['bread', 'pav', 'bun', 'toast', 'rusk'], type: 'loaf', primary: '#fde68a', secondary: '#d97706', accent: '#92400e', emoji: '🍞' },
  { keywords: ['biscuit', 'cookie', '20-20', '20 20', 'oreo', 'parle', 'marie', 'bourbon', 'good day', 'monaco', 'krackjack', 'cracker', 'hide'], type: 'cookie', primary: '#fed7aa', secondary: '#ea580c', accent: '#9a3412', emoji: '🍪' },
  { keywords: ['chocolate', 'cadbury', 'dairy milk', 'kitkat', 'cocoa', 'candy', 'sweet'], type: 'chocolate', primary: '#78350f', secondary: '#a855f7', accent: '#fbbf24', emoji: '🍫' },
  { keywords: ['chips', 'lays', 'kurkure', 'nachos', 'popcorn', 'namkeen', 'bhujia', 'snack'], type: 'chips', primary: '#fef08a', secondary: '#ef4444', accent: '#b91c1c', emoji: '🥨' },
  { keywords: ['coffee', 'nescafe', 'bru', 'espresso'], type: 'jar', primary: '#78350f', secondary: '#d97706', accent: '#fef3c7', emoji: '☕' },
  { keywords: ['tea', 'chai', 'green tea', 'taj mahal'], type: 'box', primary: '#bbf7d0', secondary: '#16a34a', accent: '#14532d', emoji: '🍵' },
  { keywords: ['rice', 'basmati', 'sona masoori', 'kolam', 'poha'], type: 'bag', primary: '#f8fafc', secondary: '#f59e0b', accent: '#b45309', emoji: '🍚' },
  { keywords: ['atta', 'flour', 'maida', 'suji', 'rava', 'besan', 'wheat', 'millet'], type: 'bag', primary: '#fef3c7', secondary: '#d97706', accent: '#78350f', emoji: '🌾' },
  { keywords: ['oil', 'ghee', 'mustard', 'olive', 'sunflower', 'groundnut', 'coconut'], type: 'bottle', primary: '#fef08a', secondary: '#eab308', accent: '#a16207', emoji: '🫙' },
  { keywords: ['dal', 'chana', 'rajma', 'moong', 'toor', 'urad', 'masoor', 'peas', 'lobiya', 'soya'], type: 'bag', primary: '#ffedd5', secondary: '#f97316', accent: '#9a3412', emoji: '🫘' },
  { keywords: ['turmeric', 'haldi', 'chilli', 'mirch', 'masala', 'cumin', 'jeera', 'coriander', 'pepper', 'cardamom', 'clove', 'cinnamon', 'spice'], type: 'jar', primary: '#fee2e2', secondary: '#dc2626', accent: '#991b1b', emoji: '🌶️' },
  { keywords: ['sugar', 'salt', 'jaggery', 'honey'], type: 'jar', primary: '#f1f5f9', secondary: '#38bdf8', accent: '#0369a1', emoji: '🧂' },
  { keywords: ['soap', 'body wash', 'handwash', 'sanitizer', 'lotion', 'cream', 'shampoo', 'conditioner', 'hair oil', 'face wash'], type: 'bottle', primary: '#e0e7ff', secondary: '#6366f1', accent: '#3730a3', emoji: '🧴' },
  { keywords: ['toothpaste', 'toothbrush', 'mouthwash', 'colgate', 'pepsodent'], type: 'box', primary: '#ccfbf1', secondary: '#14b8a6', accent: '#0f766e', emoji: '🪥' },
  { keywords: ['detergent', 'surf', 'ariel', 'vim', 'cleaner', 'harpic', 'lizol', 'phenyl', 'sponge', 'broom'], type: 'bottle', primary: '#cffafe', secondary: '#06b6d4', accent: '#0e7490', emoji: '🧹' },
  { keywords: ['fries', 'nuggets', 'samosa', 'burger', 'patty', 'pizza', 'frozen', 'corn'], type: 'frozen', primary: '#dbeafe', secondary: '#3b82f6', accent: '#1d4ed8', emoji: '🍟' },
  { keywords: ['dog', 'pedigree', 'drools', 'royal canin', 'cat', 'whiskas', 'litter', 'pet'], type: 'pet', primary: '#fef3c7', secondary: '#f59e0b', accent: '#b45309', emoji: '🐾' },
  { keywords: ['football', 'basketball', 'volleyball', 'tennis', 'cricket', 'badminton', 'shuttle', 'yoga', 'gym', 'fitness', 'rope', 'goggles'], type: 'sports', primary: '#dcfce7', secondary: '#22c55e', accent: '#15803d', emoji: '⚽' },
  { keywords: ['pen', 'pencil', 'notebook', 'marker', 'highlighter', 'stapler', 'tape', 'scissor', 'paper', 'file', 'folder'], type: 'stationery', primary: '#f3e8ff', secondary: '#a855f7', accent: '#6b21a8', emoji: '📓' },
];

const CATEGORY_FALLBACK: Record<string, Partial<VisualSpec>> = {
  'Biscuits': { type: 'cookie', primary: '#fed7aa', secondary: '#ea580c', accent: '#9a3412', emoji: '🍪' },
  'Bulk Grains': { type: 'bag', primary: '#fef3c7', secondary: '#d97706', accent: '#78350f', emoji: '🌾' },
  'Chips & Snacks': { type: 'chips', primary: '#fef08a', secondary: '#ef4444', accent: '#b91c1c', emoji: '🥨' },
  'Chocolates & Sweets': { type: 'chocolate', primary: '#78350f', secondary: '#a855f7', accent: '#fbbf24', emoji: '🍫' },
  'Cleaning & Care': { type: 'bottle', primary: '#cffafe', secondary: '#06b6d4', accent: '#0e7490', emoji: '🧹' },
  'Dairy Products': { type: 'carton', primary: '#e0f2fe', secondary: '#38bdf8', accent: '#0284c7', emoji: '🥛' },
  'Fresh Dairy & Desserts': { type: 'cup', primary: '#fce7f3', secondary: '#f472b6', accent: '#db2777', emoji: '🍨' },
  'Frozen Food': { type: 'frozen', primary: '#dbeafe', secondary: '#3b82f6', accent: '#1d4ed8', emoji: '🍟' },
  'Ground Spices': { type: 'jar', primary: '#fee2e2', secondary: '#dc2626', accent: '#991b1b', emoji: '🌶️' },
  'Household Goods': { type: 'box', primary: '#e2e8f0', secondary: '#64748b', accent: '#334155', emoji: '🏠' },
  'Oils & Ghee': { type: 'bottle', primary: '#fef08a', secondary: '#eab308', accent: '#a16207', emoji: '🫙' },
  'Personal Care': { type: 'bottle', primary: '#e0e7ff', secondary: '#6366f1', accent: '#3730a3', emoji: '🧴' },
  'Pet Care': { type: 'pet', primary: '#fef3c7', secondary: '#f59e0b', accent: '#b45309', emoji: '🐾' },
  'Pulses': { type: 'bag', primary: '#ffedd5', secondary: '#f97316', accent: '#9a3412', emoji: '🫘' },
  'Rice & Flour': { type: 'bag', primary: '#f8fafc', secondary: '#f59e0b', accent: '#b45309', emoji: '🍚' },
  'Sports & Fitness': { type: 'sports', primary: '#dcfce7', secondary: '#22c55e', accent: '#15803d', emoji: '⚽' },
  'Staples': { type: 'bag', primary: '#f1f5f9', secondary: '#0ea5e9', accent: '#0369a1', emoji: '🌾' },
  'Stationery': { type: 'stationery', primary: '#f3e8ff', secondary: '#a855f7', accent: '#6b21a8', emoji: '📓' },
  'Tea & Coffee': { type: 'box', primary: '#bbf7d0', secondary: '#16a34a', accent: '#14532d', emoji: '☕' },
  'Whole Spices': { type: 'jar', primary: '#fee2e2', secondary: '#ea580c', accent: '#9a3412', emoji: '🌶️' },
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hashHueOffset(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 360;
  }
  return h;
}

/**
 * Generates a transparent-background SVG illustration tailored to the exact product
 * (no background rectangle), so only the product cutout is shown on 3D shelves & 2D cards.
 */
export function renderProductSvg(productName: string = 'Product', category: string = 'Store', id: string = ''): string {
  const lower = productName.toLowerCase();
  const matched = VISUAL_SPECS.find((s) => s.keywords.some((kw) => lower.includes(kw)));
  const fallback = CATEGORY_FALLBACK[category] || {
    type: 'box',
    primary: '#ffedd5',
    secondary: '#f97316',
    accent: '#c2410c',
    emoji: '🛍️',
  };

  const spec = {
    type: matched?.type || fallback.type || 'box',
    primary: matched?.primary || fallback.primary || '#ffedd5',
    secondary: matched?.secondary || fallback.secondary || '#f97316',
    accent: matched?.accent || fallback.accent || '#c2410c',
    emoji: matched?.emoji || fallback.emoji || '🛍️',
  };

  // Subtle unique tint variation per product name/id so each product looks distinct
  const hueShift = hashHueOffset(productName + id) % 30 - 15;
  const shortTitle = escapeXml(productName.split(/\s+/).slice(0, 2).join(' ').slice(0, 14).toUpperCase());

  let shapeSvg = '';
  switch (spec.type) {
    case 'bottle':
      shapeSvg = `
        <rect x="155" y="45" width="90" height="42" rx="10" fill="${spec.accent}"/>
        <rect x="165" y="82" width="70" height="28" fill="${spec.secondary}"/>
        <rect x="115" y="105" width="170" height="245" rx="34" fill="${spec.primary}" stroke="${spec.secondary}" stroke-width="8"/>
        <rect x="128" y="165" width="144" height="115" rx="16" fill="#ffffff" opacity="0.92"/>
      `;
      break;
    case 'carton':
      shapeSvg = `
        <polygon points="120,105 200,52 280,105" fill="${spec.secondary}" stroke="${spec.accent}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="120" y="105" width="160" height="245" rx="16" fill="${spec.primary}" stroke="${spec.secondary}" stroke-width="8"/>
        <rect x="132" y="165" width="136" height="115" rx="14" fill="#ffffff" opacity="0.94"/>
      `;
      break;
    case 'bag':
      shapeSvg = `
        <path d="M130,85 L270,85 L292,330 Q292,355 262,355 L138,355 Q108,355 108,330 Z" fill="${spec.primary}" stroke="${spec.secondary}" stroke-width="8"/>
        <path d="M125,75 Q200,55 275,75 L270,98 L130,98 Z" fill="${spec.accent}"/>
        <rect x="132" y="155" width="136" height="125" rx="18" fill="#ffffff" opacity="0.94"/>
      `;
      break;
    case 'jar':
      shapeSvg = `
        <rect x="135" y="65" width="130" height="36" rx="10" fill="${spec.accent}"/>
        <rect x="112" y="100" width="176" height="250" rx="36" fill="${spec.primary}" stroke="${spec.secondary}" stroke-width="8"/>
        <rect x="125" y="162" width="150" height="120" rx="16" fill="#ffffff" opacity="0.94"/>
      `;
      break;
    case 'chips':
      shapeSvg = `
        <path d="M98,66 L112,56 L126,66 L140,56 L154,66 L168,56 L182,66 L196,56 L210,66 L224,56 L238,66 L252,56 L266,66 L280,56 L294,66 L302,66 Q324,200 302,334 L294,334 L280,344 L266,334 L252,344 L238,334 L224,344 L210,334 L196,344 L182,334 L168,344 L154,334 L140,344 L126,334 L112,344 L98,334 Q76,200 98,66 Z" fill="${spec.secondary}" stroke="${spec.accent}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="98" y="68" width="204" height="16" fill="${spec.accent}" opacity="0.8"/>
        <rect x="98" y="316" width="204" height="16" fill="${spec.accent}" opacity="0.8"/>
        <circle cx="200" cy="200" r="76" fill="#ffffff" stroke="${spec.primary}" stroke-width="6"/>
      `;
      break;
    case 'cookie':
      shapeSvg = `
        <path d="M56,120 L344,120 L356,134 L344,148 L356,162 L344,176 L356,190 L344,204 L356,218 L344,232 L356,246 L344,260 L356,274 L344,284 L56,284 L44,274 L56,260 L44,246 L56,232 L44,218 L56,204 L44,190 L56,176 L44,162 L56,148 L44,134 Z" fill="${spec.secondary}" stroke="${spec.accent}" stroke-width="6" stroke-linejoin="round"/>
        <rect x="58" y="122" width="16" height="160" fill="${spec.accent}" opacity="0.35"/>
        <rect x="326" y="122" width="16" height="160" fill="${spec.accent}" opacity="0.35"/>
        <circle cx="302" cy="196" r="34" fill="#d97706" stroke="#92400e" stroke-width="4"/>
        <circle cx="278" cy="224" r="34" fill="#fbbf24" stroke="#92400e" stroke-width="4"/>
        <rect x="86" y="156" width="188" height="92" rx="18" fill="#ffffff" stroke="${spec.accent}" stroke-width="5"/>
      `;
      break;
    case 'chocolate':
      shapeSvg = `
        <rect x="88" y="92" width="224" height="216" rx="22" fill="${spec.primary}" stroke="${spec.accent}" stroke-width="7"/>
        <polygon points="246,92 312,92 312,158" fill="${spec.accent}"/>
        <rect x="114" y="148" width="172" height="104" rx="16" fill="#ffffff" opacity="0.95"/>
      `;
      break;
    case 'loaf':
      shapeSvg = `
        <path d="M90,190 Q90,100 200,100 Q310,100 310,190 L300,320 Q300,340 275,340 L125,340 Q100,340 100,320 Z" fill="${spec.primary}" stroke="${spec.secondary}" stroke-width="9"/>
        <rect x="122" y="180" width="156" height="100" rx="16" fill="#ffffff" opacity="0.92"/>
      `;
      break;
    default:
      shapeSvg = `
        <rect x="105" y="75" width="190" height="275" rx="24" fill="${spec.primary}" stroke="${spec.secondary}" stroke-width="9"/>
        <rect x="105" y="75" width="190" height="44" rx="16" fill="${spec.accent}"/>
        <rect x="122" y="155" width="156" height="130" rx="16" fill="#ffffff" opacity="0.94"/>
      `;
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <g style="filter: hue-rotate(${hueShift}deg)">
    ${shapeSvg}
    <text x="200" y="218" text-anchor="middle" font-size="76" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${spec.emoji}</text>
    <rect x="118" y="254" width="164" height="34" rx="10" fill="${spec.accent}"/>
    <text x="200" y="276" text-anchor="middle" fill="#ffffff" font-size="16" font-weight="900" font-family="Inter, Arial, sans-serif">${shortTitle}</text>
  </g>
</svg>`;
}
