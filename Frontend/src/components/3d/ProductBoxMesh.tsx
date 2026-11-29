import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Plane, Text } from '@react-three/drei';
import * as THREE from 'three';
import { getApiUrl } from '@/lib/api';

export interface ProductBoxData {
  _id?: string;
  productName: string;
  price?: number;
  category?: string;
  imageUrl?: string;
  image?: string;
}

interface ProductBoxMeshProps {
  product: ProductBoxData;
  position: [number, number, number];
  size: [number, number, number];
  accentColor?: string;
  glow?: boolean;
  dimmed?: boolean;
  onClick?: () => void;
  showLabel?: boolean;
}

export function getShortProductName(rawName?: string): string {
  if (!rawName) return 'Product';
  const cleaned = rawName
    .replace(/\b\d+(\.\d+)?\s*(g|gm|gms|kg|ml|l|ltr|pcs|pc|pack|packs|pouch|jar|box)\b/gi, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = (cleaned || rawName).split(' ').filter(Boolean);
  const short = words.slice(0, 2).join(' ');
  return short.length > 15 ? `${short.slice(0, 14)}…` : short;
}

function resolveExternalImageUrl(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  // Skip server-generated SVG endpoint in 3D WebGL — we render crisp 512x512 procedural wrappers directly
  if (trimmed.includes('/api/public/product-visual')) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  const base = getApiUrl().replace(/\/api\/?$/, '');
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

type PackageType =
  | 'biscuit'
  | 'chips'
  | 'chocolate'
  | 'carton'
  | 'bottle'
  | 'bag'
  | 'jar'
  | 'bread'
  | 'box';

interface WrapperPalette {
  type: PackageType;
  primary: string;
  secondary: string;
  accent: string;
  textColor: string;
}

function detectPackageStyle(name: string, category: string, fallbackAccent: string): WrapperPalette {
  const lower = `${name} ${category}`.toLowerCase();

  if (/(biscuit|cookie|20-20|20 20|parle|oreo|marie|bourbon|good day|monaco|krackjack|cracker|hide)/.test(lower)) {
    const isDark = /(oreo|bourbon|dark|choco)/.test(lower);
    return {
      type: 'biscuit',
      primary: isDark ? '#1e3a8a' : '#dc2626',
      secondary: isDark ? '#1e40af' : '#f59e0b',
      accent: '#fef08a',
      textColor: '#ffffff',
    };
  }
  if (/(chips|lays|kurkure|nachos|popcorn|namkeen|bhujia|snack|cheetos|bingo)/.test(lower)) {
    return {
      type: 'chips',
      primary: '#ef4444',
      secondary: '#facc15',
      accent: '#991b1b',
      textColor: '#ffffff',
    };
  }
  if (/(chocolate|cadbury|dairy milk|kitkat|5 star|munch|perk|snickers|cocoa|candy|sweet)/.test(lower)) {
    return {
      type: 'chocolate',
      primary: '#581c87',
      secondary: '#7e22ce',
      accent: '#fbbf24',
      textColor: '#ffffff',
    };
  }
  if (/(milk|doodh|lassi|buttermilk|dairy|amul taaza|amul gold)/.test(lower)) {
    return {
      type: 'carton',
      primary: '#f8fafc',
      secondary: '#0284c7',
      accent: '#38bdf8',
      textColor: '#0f172a',
    };
  }
  if (/(oil|ghee|shampoo|conditioner|soap|wash|cleaner|harpic|lizol|detergent|surf|ariel|vim|cola|juice|drink|sauce|ketchup)/.test(lower)) {
    return {
      type: 'bottle',
      primary: /(oil|ghee)/.test(lower) ? '#fef08a' : /(harpic|surf|cleaner)/.test(lower) ? '#06b6d4' : '#6366f1',
      secondary: /(oil|ghee)/.test(lower) ? '#eab308' : '#0284c7',
      accent: '#0f172a',
      textColor: '#ffffff',
    };
  }
  if (/(rice|basmati|atta|flour|maida|suji|besan|dal|moong|toor|chana|rajma|sugar|salt|poha|pulses|grain)/.test(lower)) {
    return {
      type: 'bag',
      primary: '#fef3c7',
      secondary: '#d97706',
      accent: '#92400e',
      textColor: '#ffffff',
    };
  }
  if (/(masala|turmeric|haldi|chilli|cumin|jeera|spice|coffee|nescafe|bru|honey|jam|curd|dahi|yogurt|paneer|butter)/.test(lower)) {
    return {
      type: 'jar',
      primary: /(coffee)/.test(lower) ? '#451a03' : '#fee2e2',
      secondary: /(coffee)/.test(lower) ? '#92400e' : '#dc2626',
      accent: '#f59e0b',
      textColor: '#ffffff',
    };
  }
  if (/(bread|pav|bun|toast|rusk)/.test(lower)) {
    return {
      type: 'bread',
      primary: '#fde68a',
      secondary: '#d97706',
      accent: '#92400e',
      textColor: '#ffffff',
    };
  }

  return {
    type: 'box',
    primary: fallbackAccent || '#f97316',
    secondary: '#1e293b',
    accent: '#fbbf24',
    textColor: '#ffffff',
  };
}

function drawCrimpedEdgeVertical(ctx: CanvasRenderingContext2D, x: number, yStart: number, yEnd: number, teeth: number, amp: number, dir: 1 | -1) {
  const step = (yEnd - yStart) / teeth;
  for (let i = 0; i < teeth; i++) {
    const y1 = yStart + i * step;
    const yMid = y1 + step / 2;
    const y2 = y1 + step;
    ctx.lineTo(x + amp * dir, yMid);
    ctx.lineTo(x, y2);
  }
}

function drawCrimpedEdgeHorizontal(ctx: CanvasRenderingContext2D, xStart: number, xEnd: number, y: number, teeth: number, amp: number, dir: 1 | -1) {
  const step = (xEnd - xStart) / teeth;
  for (let i = 0; i < teeth; i++) {
    const x1 = xStart + i * step;
    const xMid = x1 + step / 2;
    const x2 = x1 + step;
    ctx.lineTo(xMid, y + amp * dir);
    ctx.lineTo(x2, y);
  }
}

/**
 * Renders a crisp 512x512 retail product wrapper/package with ZERO background,
 * so only the product cutout floats on the 3D shelf.
 */
function createProductWrapperTexture(product: ProductBoxData, accentColor: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // 100% transparent canvas background
    ctx.clearRect(0, 0, size, size);

    const style = detectPackageStyle(product.productName || '', product.category || '', accentColor);
    const shortLabel = getShortProductName(product.productName).toUpperCase();

    // Subtle soft drop-shadow under product only
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;

    if (style.type === 'biscuit') {
      // Horizontal crimped biscuit wrapper (like Parle 20-20 / Oreo)
      const left = 52;
      const right = 460;
      const top = 148;
      const bottom = 364;

      const grad = ctx.createLinearGradient(0, top, 0, bottom);
      grad.addColorStop(0, style.secondary);
      grad.addColorStop(0.28, style.primary);
      grad.addColorStop(0.5, style.primary);
      grad.addColorStop(0.85, style.secondary);
      grad.addColorStop(1, '#7c2d12');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(right, top);
      drawCrimpedEdgeVertical(ctx, right, top, bottom, 14, 12, 1);
      ctx.lineTo(left, bottom);
      drawCrimpedEdgeVertical(ctx, left, bottom, top, 14, 12, -1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Wrapper seam bands on left & right
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(left + 6, top + 4, 22, bottom - top - 8);
      ctx.fillRect(right - 28, top + 4, 22, bottom - top - 8);

      // Glossy cylindrical highlight across wrapper
      const sheen = ctx.createLinearGradient(0, top, 0, bottom);
      sheen.addColorStop(0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.25, 'rgba(255,255,255,0.28)');
      sheen.addColorStop(0.45, 'rgba(255,255,255,0.04)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.18)');
      ctx.fillStyle = sheen;
      ctx.fillRect(left + 26, top, right - left - 52, bottom - top);

      // Two golden biscuits printed on right side of wrapper
      const drawCookie = (cx: number, cy: number, r: number) => {
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#78350f';
        [[-14, -10], [12, -14], [-8, 14], [14, 10], [0, 0]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(cx + dx * (r / 42), cy + dy * (r / 42), 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      drawCookie(375, 238, 42);
      drawCookie(340, 278, 42);

      // Bold tilted brand/product banner on wrapper
      ctx.save();
      ctx.translate(215, 256);
      ctx.rotate(-0.06);
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.roundRect(-125, -48, 250, 96, 18);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#991b1b';
      ctx.font = '900 32px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 0, 2, 224);
      ctx.restore();
    } else if (style.type === 'chips') {
      // Pillow foil pouch
      const left = 110;
      const right = 402;
      const top = 66;
      const bottom = 446;

      const grad = ctx.createLinearGradient(left, 0, right, 0);
      grad.addColorStop(0, style.accent);
      grad.addColorStop(0.25, style.primary);
      grad.addColorStop(0.55, style.secondary);
      grad.addColorStop(1, style.accent);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(left, top);
      drawCrimpedEdgeHorizontal(ctx, left, right, top, 14, -10, 1);
      ctx.quadraticCurveTo(right + 28, 256, right, bottom);
      drawCrimpedEdgeHorizontal(ctx, right, left, bottom, 14, 10, 1);
      ctx.quadraticCurveTo(left - 28, 256, left, top);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Foil top & bottom crimp bars
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(left + 4, top, right - left - 8, 24);
      ctx.fillRect(left + 4, bottom - 24, right - left - 8, 24);

      // Center emblem circle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(256, 245, 94, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = style.secondary;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 30px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 245, 165);
    } else if (style.type === 'chocolate') {
      const left = 96;
      const right = 416;
      const top = 112;
      const bottom = 400;

      const grad = ctx.createLinearGradient(left, top, right, bottom);
      grad.addColorStop(0, style.primary);
      grad.addColorStop(0.6, style.secondary);
      grad.addColorStop(1, '#3b0764');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(left, top, right - left, bottom - top, 24);
      ctx.fill();
      ctx.restore();

      // Gold foil corner peel
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.moveTo(right - 85, top);
      ctx.lineTo(right, top);
      ctx.lineTo(right, top + 85);
      ctx.closePath();
      ctx.fill();

      // Label sash
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(126, 200, 260, 112, 18);
      ctx.fill();

      ctx.fillStyle = style.primary;
      ctx.font = '900 30px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 256, 232);
    } else if (style.type === 'bottle') {
      // Cap
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.roundRect(210, 44, 92, 48, 12);
      ctx.fill();

      // Neck & contoured body
      const grad = ctx.createLinearGradient(135, 0, 377, 0);
      grad.addColorStop(0, style.secondary);
      grad.addColorStop(0.35, style.primary);
      grad.addColorStop(0.7, style.primary);
      grad.addColorStop(1, style.secondary);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(216, 92);
      ctx.lineTo(296, 92);
      ctx.lineTo(310, 134);
      ctx.quadraticCurveTo(376, 165, 376, 225);
      ctx.lineTo(370, 434);
      ctx.quadraticCurveTo(370, 466, 336, 466);
      ctx.lineTo(176, 466);
      ctx.quadraticCurveTo(142, 466, 142, 434);
      ctx.lineTo(136, 225);
      ctx.quadraticCurveTo(136, 165, 202, 134);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Glossy vertical highlight
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.roundRect(166, 195, 22, 220, 11);
      ctx.fill();

      // Wrap-around label
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.roundRect(156, 220, 200, 140, 18);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 28px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 290, 178);
    } else if (style.type === 'carton') {
      // Gable-top carton
      ctx.fillStyle = style.secondary;
      ctx.beginPath();
      ctx.moveTo(154, 134);
      ctx.lineTo(256, 52);
      ctx.lineTo(358, 134);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = style.primary;
      ctx.beginPath();
      ctx.roundRect(154, 132, 204, 326, [0, 0, 20, 20]);
      ctx.fill();
      ctx.restore();

      // Blue wave band
      ctx.fillStyle = style.secondary;
      ctx.fillRect(154, 210, 204, 150);

      // White text on band
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 285, 180);
    } else if (style.type === 'bag') {
      // Standing gusset pouch
      const grad = ctx.createLinearGradient(115, 0, 397, 0);
      grad.addColorStop(0, style.secondary);
      grad.addColorStop(0.5, style.primary);
      grad.addColorStop(1, style.secondary);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(132, 74);
      ctx.lineTo(380, 74);
      ctx.lineTo(404, 424);
      ctx.quadraticCurveTo(404, 462, 362, 462);
      ctx.lineTo(150, 462);
      ctx.quadraticCurveTo(108, 462, 108, 424);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Top seal bar
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.roundRect(128, 64, 256, 36, 10);
      ctx.fill();

      // Front oval window/label
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(148, 190, 216, 150, 24);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 28px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 265, 190);
    } else if (style.type === 'jar') {
      // Ribbed jar lid
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.roundRect(156, 62, 200, 56, 14);
      ctx.fill();

      ctx.fillStyle = style.primary;
      ctx.beginPath();
      ctx.roundRect(126, 114, 260, 342, 46);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.roundRect(146, 200, 220, 165, 22);
      ctx.fill();

      ctx.fillStyle = style.secondary;
      ctx.font = '900 28px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 282, 195);
    } else if (style.type === 'bread') {
      // Bread loaf bag
      ctx.fillStyle = style.primary;
      ctx.beginPath();
      ctx.moveTo(210, 88);
      ctx.lineTo(302, 88);
      ctx.quadraticCurveTo(410, 140, 410, 240);
      ctx.lineTo(396, 424);
      ctx.quadraticCurveTo(396, 452, 362, 452);
      ctx.lineTo(150, 452);
      ctx.quadraticCurveTo(116, 452, 116, 424);
      ctx.lineTo(102, 240);
      ctx.quadraticCurveTo(102, 140, 210, 88);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twist tie
      ctx.fillStyle = style.accent;
      ctx.beginPath();
      ctx.roundRect(216, 74, 80, 26, 8);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(144, 220, 224, 130, 22);
      ctx.fill();

      ctx.fillStyle = style.accent;
      ctx.font = '900 28px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 285, 196);
    } else {
      // Retail upright box
      const grad = ctx.createLinearGradient(120, 68, 392, 444);
      grad.addColorStop(0, style.primary);
      grad.addColorStop(1, style.secondary);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(120, 68, 272, 376, 24);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(146, 172, 220, 168, 20);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 28px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortLabel, 256, 256, 196);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export const ProductBoxMesh: React.FC<ProductBoxMeshProps> = ({
  product,
  position,
  size,
  accentColor = '#f97316',
  glow = false,
  dimmed = false,
  onClick,
  showLabel = true,
}) => {
  const [imageTexture, setImageTexture] = useState<THREE.Texture | null>(null);
  const [hovered, setHovered] = useState(false);
  const highlightRef = useRef<THREE.MeshStandardMaterial>(null);

  const externalUrl = useMemo(
    () => resolveExternalImageUrl(product?.imageUrl || product?.image),
    [product?.imageUrl, product?.image]
  );

  const wrapperTexture = useMemo(
    () => createProductWrapperTexture(product, accentColor),
    [product?.productName, product?.category, accentColor]
  );

  useEffect(() => {
    if (!externalUrl) {
      setImageTexture(null);
      return;
    }
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const applyTexture = (tex: THREE.Texture) => {
      if (!active) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 8;
      setImageTexture(tex);
    };

    loader.load(
      externalUrl,
      applyTexture,
      undefined,
      () => {
        if (!active) return;
        if (externalUrl.startsWith('http://') || externalUrl.startsWith('https://')) {
          const proxyUrl = `${getApiUrl()}/public/image-proxy?url=${encodeURIComponent(externalUrl)}`;
          loader.load(
            proxyUrl,
            applyTexture,
            undefined,
            () => {
              if (active) setImageTexture(null);
            }
          );
        } else {
          setImageTexture(null);
        }
      }
    );
    return () => {
      active = false;
    };
  }, [externalUrl]);

  useEffect(() => {
    return () => {
      wrapperTexture.dispose();
    };
  }, [wrapperTexture]);

  useFrame(({ clock }) => {
    if (highlightRef.current && glow) {
      highlightRef.current.emissiveIntensity = 0.8 + Math.sin(clock.getElapsedTime() * 5) * 0.5;
    }
  });

  const activeTexture = imageTexture || wrapperTexture;
  const boxTint = dimmed ? '#475569' : '#ffffff';
  const shortName = useMemo(() => getShortProductName(product?.productName), [product?.productName]);

  return (
    <group
      position={[position[0], position[1] + (hovered ? 0.04 : 0), position[2]]}
      scale={hovered ? 1.1 : 1}
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
      onPointerOver={
        onClick
          ? (e) => {
              e.stopPropagation();
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        onClick
          ? () => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }
          : undefined
      }
    >
      {/* Pure transparent product wrapper/image with NO background */}
      <Plane args={[size[0] * 0.96, size[1] * 0.92]} position={[0, -0.02, 0]}>
        <meshBasicMaterial
          map={activeTexture}
          color={boxTint}
          side={THREE.DoubleSide}
          transparent
          alphaTest={0.1}
          opacity={dimmed ? 0.28 : 1}
        />
      </Plane>

      {/* Subtle glowing selection halo behind the product when searched/selected */}
      {glow && (
        <Plane args={[size[0] + 0.05, size[1] + 0.05]} position={[0, -0.02, -0.015]}>
          <meshStandardMaterial
            ref={highlightRef}
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={1}
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
          />
        </Plane>
      )}

      {/* Short product name only */}
      {showLabel && (
        <Text
          position={[0, size[1] / 2 + 0.03, 0.02]}
          fontSize={0.088}
          color={dimmed ? '#64748b' : '#f8fafc'}
          outlineWidth={0.012}
          outlineColor="#0f172a"
          fontWeight="bold"
          anchorX="center"
          anchorY="bottom"
          maxWidth={size[0] * 1.25}
        >
          {shortName}
        </Text>
      )}
    </group>
  );
};
