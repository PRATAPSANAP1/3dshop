import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Plane, Text } from '@react-three/drei';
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

function resolveProductImageUrl(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  const base = getApiUrl().replace(/\/api\/?$/, '');
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

/**
 * Generates a crisp retail package fallback texture when a product has no imageUrl
 * or when an external image URL blocks WebGL CORS access.
 */
function createFallbackPackageTexture(product: ProductBoxData, accentColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Transparent background (no square card behind product)
    ctx.clearRect(0, 0, 256, 256);

    // Clean rounded product silhouette
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(54, 24, 148, 208, 28);
    ctx.fill();

    // Inner label badge
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.roundRect(68, 76, 120, 108, 16);
    ctx.fill();

    // Product initials
    const initials = (product.productName || 'P')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(initials || 'P', 128, 128);

    // Product name
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 16px sans-serif';
    const label = (product.productName || 'Product').slice(0, 12);
    ctx.fillText(label, 128, 164);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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

  const resolvedUrl = useMemo(
    () => resolveProductImageUrl(product?.imageUrl || product?.image),
    [product?.imageUrl, product?.image]
  );

  const fallbackTexture = useMemo(
    () => createFallbackPackageTexture(product, accentColor),
    [product?.productName, product?.category, product?.price, accentColor]
  );

  useEffect(() => {
    if (!resolvedUrl) {
      setImageTexture(null);
      return;
    }
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const applyTexture = (tex: THREE.Texture) => {
      if (!active) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      setImageTexture(tex);
    };

    loader.load(
      resolvedUrl,
      applyTexture,
      undefined,
      () => {
        if (!active) return;
        // Fallback through backend CORS proxy for external product images
        if (resolvedUrl.startsWith('http://') || resolvedUrl.startsWith('https://')) {
          const proxyUrl = `${getApiUrl()}/public/image-proxy?url=${encodeURIComponent(resolvedUrl)}`;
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
  }, [resolvedUrl]);

  useEffect(() => {
    return () => {
      fallbackTexture.dispose();
    };
  }, [fallbackTexture]);

  useFrame(({ clock }) => {
    if (highlightRef.current && glow) {
      highlightRef.current.emissiveIntensity = 0.8 + Math.sin(clock.getElapsedTime() * 5) * 0.5;
    }
  });

  const activeTexture = imageTexture || fallbackTexture;
  const boxTint = dimmed ? '#334155' : '#ffffff';

  return (
    <group
      position={[position[0], position[1] + (hovered ? 0.04 : 0), position[2]]}
      scale={hovered ? 1.09 : 1}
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
      {/* Transparent product cutout displayed directly on shelf with zero background */}
      <Plane args={[size[0] * 0.96, size[1] * 0.96]} position={[0, 0.01, 0]}>
        <meshBasicMaterial
          map={activeTexture}
          color={boxTint}
          side={THREE.DoubleSide}
          transparent
          alphaTest={0.08}
          opacity={dimmed ? 0.25 : 1}
        />
      </Plane>

      {/* Price tag pill at bottom-right of shelf card */}
      {!dimmed && product?.price !== undefined && (
        <group position={[0, -size[1] / 2 + 0.06, 0.02]}>
          <Box args={[Math.min(size[0] * 0.65, 0.38), 0.09, 0.01]}>
            <meshBasicMaterial color="#0f172a" />
          </Box>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.058}
            color="#fbbf24"
            fontWeight="900"
            anchorX="center"
            anchorY="middle"
          >
            {`₹${product.price}`}
          </Text>
        </group>
      )}

      {/* Glowing selection/search halo border around the product image */}
      {glow && (
        <Plane args={[size[0] + 0.06, size[1] + 0.06]} position={[0, 0.01, -0.01]}>
          <meshStandardMaterial
            ref={highlightRef}
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={1}
            side={THREE.DoubleSide}
          />
        </Plane>
      )}

      {/* Crisp product name label above box */}
      {showLabel && (
        <Text
          position={[0, size[1] / 2 + 0.06, size[2] / 2 + 0.02]}
          fontSize={0.095}
          color={dimmed ? '#64748b' : '#f8fafc'}
          outlineWidth={0.012}
          outlineColor="#0f172a"
          fontWeight="bold"
          anchorX="center"
          anchorY="bottom"
          maxWidth={size[0] * 1.4}
        >
          {product?.productName || ''}
        </Text>
      )}
    </group>
  );
};
