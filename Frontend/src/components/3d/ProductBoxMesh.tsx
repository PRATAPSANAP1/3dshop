import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Text } from '@react-three/drei';
import * as THREE from 'three';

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
  if (!rawName) return 'Item';
  const cleaned = rawName
    .replace(/\b\d+(\.\d+)?\s*(g|gm|gms|kg|ml|l|ltr|pcs|pc|pack|packs|pouch|jar|box)\b/gi, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = (cleaned || rawName).split(' ').filter(Boolean);
  const short = words.slice(0, 2).join(' ');
  return short.length > 14 ? `${short.slice(0, 13)}…` : short;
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
  const [hovered, setHovered] = useState(false);
  const highlightRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (highlightRef.current && glow) {
      highlightRef.current.emissiveIntensity = 0.8 + Math.sin(clock.getElapsedTime() * 5) * 0.5;
    }
  });

  const shortName = useMemo(() => getShortProductName(product?.productName), [product?.productName]);
  const boxColor = dimmed ? '#334155' : glow ? '#22c55e' : accentColor;

  return (
    <group
      position={[position[0], position[1] + (hovered ? 0.03 : 0), position[2]]}
      scale={hovered ? 1.06 : 1}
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
      {/* Solid colored 3D product box */}
      <Box args={size} castShadow receiveShadow>
        <meshStandardMaterial
          color={boxColor}
          roughness={0.38}
          metalness={0.08}
          transparent={dimmed}
          opacity={dimmed ? 0.24 : 1}
        />
      </Box>

      {/* Glowing wireframe highlight for searched/selected product */}
      {glow && (
        <Box args={[size[0] + 0.04, size[1] + 0.04, size[2] + 0.04]}>
          <meshStandardMaterial
            ref={highlightRef}
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={1}
            wireframe
          />
        </Box>
      )}

      {/* Short product name only on front face of box */}
      {showLabel && (
        <Text
          position={[0, 0, size[2] / 2 + 0.01]}
          fontSize={Math.min(size[0] * 0.16, size[1] * 0.24, 0.095)}
          color={dimmed ? '#94a3b8' : '#ffffff'}
          outlineWidth={0.01}
          outlineColor="#0f172a"
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
          maxWidth={size[0] * 0.88}
          textAlign="center"
        >
          {shortName}
        </Text>
      )}
    </group>
  );
};
