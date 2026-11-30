import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Line, Plane, Text } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates a realistic warm cream/ivory ceramic tile floor texture
 * with subtle grout lines matching modern boutique showroom flooring.
 */
export const CreamTileFloor3D: React.FC<{ width: number; depth: number }> = ({ width, depth }) => {
  const tileTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Warm ivory ceramic tile base
      ctx.fillStyle = '#f4efe6';
      ctx.fillRect(0, 0, 256, 256);

      // Subtle tile surface variation
      ctx.fillStyle = '#f8f4ec';
      ctx.fillRect(4, 4, 248, 248);

      // Grout lines
      ctx.strokeStyle = '#cfc5b4';
      ctx.lineWidth = 5;
      ctx.strokeRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.max(4, Math.round(width / 1.2)), Math.max(4, Math.round(depth / 1.2)));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [width, depth]);

  useEffect(() => {
    return () => {
      tileTexture.dispose();
    };
  }, [tileTexture]);

  return (
    <group>
      <Plane args={[width, depth]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial map={tileTexture} roughness={0.35} metalness={0.08} />
      </Plane>
      {/* Clean architectural baseboard / slab edge */}
      <Box args={[width + 0.4, 0.14, depth + 0.4]} position={[0, -0.075, 0]}>
        <meshStandardMaterial color="#d6cfc2" roughness={0.6} metalness={0.1} />
      </Box>
    </group>
  );
};

/**
 * Generates a warm oak/walnut hardwood plank floor texture for the Floor 2 Clothing Boutique.
 */
export const BoutiqueWoodFloor3D: React.FC<{ width: number; depth: number }> = ({ width, depth }) => {
  const woodTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#c8a882';
      ctx.fillRect(0, 0, 256, 256);

      const plankColors = ['#d2b48c', '#c7a47c', '#cfa980', '#bfa078'];
      const plankH = 64;
      for (let row = 0; row < 4; row++) {
        ctx.fillStyle = plankColors[row % plankColors.length];
        ctx.fillRect(0, row * plankH, 256, plankH);

        // Subtle wood grain lines
        ctx.strokeStyle = 'rgba(120, 82, 48, 0.14)';
        ctx.lineWidth = 1.5;
        for (let g = 8; g < plankH; g += 14) {
          ctx.beginPath();
          ctx.moveTo(0, row * plankH + g);
          ctx.lineTo(256, row * plankH + g + (row % 2 === 0 ? 2 : -2));
          ctx.stroke();
        }

        // Plank seam
        ctx.strokeStyle = '#9c7a54';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, row * plankH);
        ctx.lineTo(256, row * plankH);
        ctx.stroke();

        // Staggered vertical plank joint
        const jointX = row % 2 === 0 ? 128 : 64;
        ctx.beginPath();
        ctx.moveTo(jointX, row * plankH);
        ctx.lineTo(jointX, (row + 1) * plankH);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.max(4, Math.round(width / 2)), Math.max(4, Math.round(depth / 2)));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [width, depth]);

  useEffect(() => {
    return () => {
      woodTexture.dispose();
    };
  }, [woodTexture]);

  return (
    <group>
      <Plane args={[width, depth]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial map={woodTexture} roughness={0.42} metalness={0.06} />
      </Plane>
      {/* Sleek dark-bronze boutique slab edge */}
      <Box args={[width + 0.4, 0.14, depth + 0.4]} position={[0, -0.075, 0]}>
        <meshStandardMaterial color="#3f2e21" roughness={0.5} metalness={0.2} />
      </Box>
    </group>
  );
};

/**
 * Renders Google Maps / architectural dimension lines around the 3D shop floor
 * showing store breadth (width) and depth in meters.
 */
export const StoreDimensionsOverlay3D: React.FC<{
  width: number;
  depth: number;
  floor?: number;
}> = ({ width, depth, floor = 1 }) => {
  const halfW = width / 2;
  const halfD = depth / 2;
  const offset = 1.1;

  return (
    <group position={[0, 0.03, 0]}>
      {/* Width (Breadth) dimension line along front edge (+Z) */}
      <Line
        points={[
          [-halfW, 0, halfD + offset],
          [halfW, 0, halfD + offset],
        ]}
        color="#38bdf8"
        lineWidth={2.5}
      />
      {/* End ticks for Width */}
      <Line
        points={[
          [-halfW, 0, halfD + offset - 0.35],
          [-halfW, 0, halfD + offset + 0.35],
        ]}
        color="#38bdf8"
        lineWidth={2.5}
      />
      <Line
        points={[
          [halfW, 0, halfD + offset - 0.35],
          [halfW, 0, halfD + offset + 0.35],
        ]}
        color="#38bdf8"
        lineWidth={2.5}
      />
      <group position={[0, 0.12, halfD + offset]}>
        <Box args={[2.6, 0.12, 0.7]}>
          <meshBasicMaterial color="#0f172a" />
        </Box>
        <Text
          position={[0, 0.08, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.38}
          color="#38bdf8"
          fontWeight="900"
          anchorX="center"
          anchorY="middle"
        >
          {`↔ ${width} m`}
        </Text>
      </group>

      {/* Depth dimension line along right edge (+X) */}
      <Line
        points={[
          [halfW + offset, 0, -halfD],
          [halfW + offset, 0, halfD],
        ]}
        color="#a78bfa"
        lineWidth={2.5}
      />
      {/* End ticks for Depth */}
      <Line
        points={[
          [halfW + offset - 0.35, 0, -halfD],
          [halfW + offset + 0.35, 0, -halfD],
        ]}
        color="#a78bfa"
        lineWidth={2.5}
      />
      <Line
        points={[
          [halfW + offset - 0.35, 0, halfD],
          [halfW + offset + 0.35, 0, halfD],
        ]}
        color="#a78bfa"
        lineWidth={2.5}
      />
      <group position={[halfW + offset, 0.12, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Box args={[2.6, 0.12, 0.7]}>
          <meshBasicMaterial color="#0f172a" />
        </Box>
        <Text
          position={[0, 0.08, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.38}
          color="#a78bfa"
          fontWeight="900"
          anchorX="center"
          anchorY="middle"
        >
          {`↕ ${depth} m`}
        </Text>
      </group>

      {/* Floor badge on front-left corner */}
      <group position={[-halfW + 2.4, 0.06, halfD + offset]}>
        <Box args={[4.4, 0.08, 0.65]}>
          <meshBasicMaterial color="#0f172a" />
        </Box>
        <Text
          position={[0, 0.06, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.28}
          color="#f8fafc"
          fontWeight="900"
          anchorX="center"
          anchorY="middle"
        >
          {`FLOOR ${floor} • ${width}m × ${depth}m`}
        </Text>
      </group>
    </group>
  );
};

interface RouteStopLabel {
  label?: string;
  position?: [number, number, number];
  kind?: 'entry' | 'stop' | 'exit';
}

/**
 * Google Maps-style 3D route with glowing path ribbon, animated directional
 * chevron arrows along every segment, and clean Stop A / B / C waypoint pins.
 */
export const GoogleMapsRoute3D: React.FC<{
  points: [number, number, number][];
  activeStepIndex: number;
  stopLabels?: RouteStopLabel[];
}> = ({ points, activeStepIndex, stopLabels }) => {
  const arrowsGroupRef = useRef<THREE.Group>(null);

  const segments = useMemo(() => {
    if (!points || points.length < 2) return [];
    const segs: {
      start: [number, number, number];
      end: [number, number, number];
      mid: [number, number, number];
      length: number;
      angle: number;
      arrows: { pos: [number, number, number]; idx: number }[];
    }[] = [];

    let arrowCounter = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      const length = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const mid: [number, number, number] = [(a[0] + b[0]) / 2, 0.18, (a[2] + b[2]) / 2];

      const arrows: { pos: [number, number, number]; idx: number }[] = [];
      if (length >= 0.8) {
        const spacing = 1.6;
        const count = Math.max(1, Math.floor(length / spacing));
        for (let k = 1; k <= count; k++) {
          const t = k / (count + 1);
          arrows.push({
            pos: [a[0] + dx * t, 0.16, a[2] + dz * t],
            idx: arrowCounter++,
          });
        }
      }
      segs.push({ start: a, end: b, mid, length, angle, arrows });
    }
    return segs;
  }, [points]);

  useFrame(({ clock }) => {
    if (!arrowsGroupRef.current) return;
    const t = clock.getElapsedTime();
    arrowsGroupRef.current.children.forEach((child, idx) => {
      const pulse = 0.85 + Math.sin(t * 4 - idx * 0.6) * 0.2;
      child.scale.set(pulse, 1, pulse);
    });
  });

  if (!points || points.length < 2) return null;

  const floorPoints: [number, number, number][] = points.map(([x, , z]) => [x, 0.12, z]);

  return (
    <group>
      {/* Outer Google Maps blue glow ribbon */}
      <Line points={floorPoints} color="#1d4ed8" lineWidth={10} transparent opacity={0.35} />
      {/* Inner crisp Google Maps navigation line */}
      <Line points={floorPoints} color="#2563eb" lineWidth={4.5} />

      {/* Directional 3D arrows along every segment */}
      <group ref={arrowsGroupRef}>
        {segments.map((seg, sIdx) =>
          seg.arrows.map((arr, aIdx) => (
            <group key={`arrow-${sIdx}-${aIdx}`} position={arr.pos} rotation={[0, seg.angle, 0]}>
              {/* Arrowhead pointing forward along +Z in local space */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.24, 0.52, 4]} />
                <meshStandardMaterial
                  color="#ffffff"
                  emissive="#2563eb"
                  emissiveIntensity={0.9}
                />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* Waypoint Pins (Start, Stop A / B / C..., Exit) — clean Google Maps style without per-meter clutter */}
      {(stopLabels && stopLabels.length > 0 && stopLabels.some(s => s.position)
        ? stopLabels.map((s, i) => ({
            pt: s.position as [number, number, number],
            label: s.label || `Stop ${String.fromCharCode(64 + i)}`,
            kind: s.kind || (i === 0 ? 'entry' : i === stopLabels.length - 1 ? 'exit' : 'stop'),
            idx: i,
          }))
        : [
            { pt: points[0], label: 'START', kind: 'entry' as const, idx: 0 },
            ...points.slice(1, -1).map((pt, k) => ({
              pt,
              label: `Stop ${String.fromCharCode(65 + k)}`,
              kind: 'stop' as const,
              idx: k + 1,
            })),
            { pt: points[points.length - 1], label: 'EXIT', kind: 'exit' as const, idx: points.length - 1 },
          ]
      ).map(({ pt, label, kind, idx }) => {
        if (!pt) return null;
        const isEntry = kind === 'entry';
        const isExit = kind === 'exit';
        const isActive = !isEntry && !isExit && idx === activeStepIndex + 1;
        const pinColor = isEntry ? '#10b981' : isExit ? '#f43f5e' : isActive ? '#22c55e' : '#2563eb';

        return (
          <group key={`route-pt-${idx}`} position={[pt[0], 0.15, pt[2]]}>
            {/* Ground target ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <ringGeometry args={[0.28, 0.45, 24]} />
              <meshBasicMaterial color={pinColor} transparent opacity={0.85} side={THREE.DoubleSide} />
            </mesh>
            {/* Pin stem */}
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.85, 8]} />
              <meshStandardMaterial color={pinColor} emissive={pinColor} emissiveIntensity={0.6} />
            </mesh>
            {/* Pin head */}
            <mesh position={[0, 0.95, 0]}>
              <sphereGeometry args={[isEntry || isExit ? 0.28 : 0.24, 16, 16]} />
              <meshStandardMaterial
                color={pinColor}
                emissive={pinColor}
                emissiveIntensity={isActive ? 1.5 : 0.7}
              />
            </mesh>
            {/* Pin floating label (START / Stop A / Stop B / EXIT) */}
            <Text
              position={[0, 1.35, 0]}
              fontSize={0.28}
              color="#ffffff"
              outlineWidth={0.035}
              outlineColor="#0f172a"
              fontWeight="900"
              anchorX="center"
              anchorY="bottom"
            >
              {label}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Sleek modern supermarket rack frame with metallic corner pillars,
 * solid laminated shelves, back panel, and glowing aisle header.
 */
export const AttractiveRackFrame3D: React.FC<{
  width: number;
  height: number;
  depth?: number;
  shelves: number;
  rackName: string;
  color?: string;
  dimmed?: boolean;
  isHighlighted?: boolean;
}> = ({
  width,
  height,
  depth = 0.48,
  shelves,
  rackName,
  color = '#27272a',
  dimmed = false,
  isHighlighted = false,
}) => {
  const shelfHeight = height / shelves;
  const headerColor = isHighlighted ? '#22c55e' : dimmed ? '#94a3b8' : (color || '#EA580C');
  const accentStripColor = isHighlighted ? '#22c55e' : dimmed ? '#94a3b8' : (color || '#EA580C');

  return (
    <group>
      {/* Clean matte-white architectural back wall */}
      <Box args={[width, height, 0.05]} position={[0, 0, -depth / 2]}>
        <meshStandardMaterial
          color={dimmed ? '#cbd5e1' : '#f8fafc'}
          roughness={0.45}
          metalness={0.05}
          transparent={dimmed}
          opacity={dimmed ? 0.2 : 1}
        />
      </Box>

      {/* Thick architectural white side columns */}
      <Box args={[0.1, height, depth]} position={[-width / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={dimmed ? '#cbd5e1' : '#f1f5f9'} roughness={0.4} transparent={dimmed} opacity={dimmed ? 0.2 : 1} />
      </Box>
      <Box args={[0.1, height, depth]} position={[width / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={dimmed ? '#cbd5e1' : '#f1f5f9'} roughness={0.4} transparent={dimmed} opacity={dimmed ? 0.2 : 1} />
      </Box>

      {/* Top architectural soffit beam */}
      <Box args={[width + 0.1, 0.14, depth + 0.06]} position={[0, height / 2 + 0.02, 0]} castShadow>
        <meshStandardMaterial color={dimmed ? '#cbd5e1' : '#ffffff'} roughness={0.35} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>

      {/* Thick white boutique shelves + under-shelf warm LED light strip + alternating charcoal cubby frames */}
      {Array.from({ length: shelves }).map((_, shelfIndex) => {
        const shelfBaseY = -height / 2 + shelfHeight * shelfIndex;
        const hasCharcoalCubby = !dimmed && shelfIndex > 0 && shelfIndex % 2 === 1;
        const cubbyWidth = width * 0.44;
        const cubbyX = shelfIndex % 4 === 1 ? width * 0.22 : -width * 0.22;

        return (
          <group key={`shelf-board-${shelfIndex}`} position={[0, shelfBaseY, 0]}>
            {/* Thick white shelf slab */}
            <Box args={[width, 0.08, depth]} receiveShadow castShadow>
              <meshStandardMaterial
                color={dimmed ? '#cbd5e1' : '#ffffff'}
                roughness={0.35}
                metalness={0.05}
                transparent={dimmed}
                opacity={dimmed ? 0.2 : 1}
              />
            </Box>

            {/* Warm-white under-shelf LED light strip */}
            {!dimmed && (
              <Box args={[width - 0.16, 0.015, 0.03]} position={[0, -0.045, depth / 2 - 0.06]}>
                <meshBasicMaterial color="#fffbeb" />
              </Box>
            )}

            {/* Alternating dark charcoal accent cubby box (like boutique showroom) */}
            {hasCharcoalCubby && (
              <group position={[cubbyX, shelfHeight / 2, 0.03]}>
                {/* Top & bottom charcoal frame */}
                <Box args={[cubbyWidth, 0.05, depth + 0.06]} position={[0, shelfHeight / 2 - 0.05, 0]}>
                  <meshStandardMaterial color="#27272a" roughness={0.5} />
                </Box>
                <Box args={[cubbyWidth, 0.05, depth + 0.06]} position={[0, -shelfHeight / 2 + 0.05, 0]}>
                  <meshStandardMaterial color="#27272a" roughness={0.5} />
                </Box>
                {/* Left & right charcoal frame */}
                <Box args={[0.05, shelfHeight - 0.05, depth + 0.06]} position={[-cubbyWidth / 2 + 0.025, 0, 0]}>
                  <meshStandardMaterial color="#27272a" roughness={0.5} />
                </Box>
                <Box args={[0.05, shelfHeight - 0.05, depth + 0.06]} position={[cubbyWidth / 2 - 0.025, 0, 0]}>
                  <meshStandardMaterial color="#27272a" roughness={0.5} />
                </Box>
              </group>
            )}
          </group>
        );
      })}

      {/* Sleek charcoal boutique signage header */}
      <group position={[0, height / 2 + 0.34, 0.04]}>
        <Box args={[Math.max(width * 0.72, 1.3), 0.36, 0.07]} castShadow>
          <meshStandardMaterial
            color={headerColor}
            emissive={isHighlighted ? '#22c55e' : '#000000'}
            emissiveIntensity={isHighlighted ? 0.45 : 0}
            roughness={0.35}
          />
        </Box>
        {/* Thin color accent bar under sign */}
        <Box args={[Math.max(width * 0.72, 1.3), 0.035, 0.075]} position={[0, -0.19, 0]}>
          <meshStandardMaterial color={accentStripColor} emissive={accentStripColor} emissiveIntensity={dimmed ? 0 : 0.3} />
        </Box>
        <Text
          position={[0, 0, 0.045]}
          fontSize={0.18}
          color="#ffffff"
          fontWeight="900"
          anchorX="center"
          anchorY="middle"
          maxWidth={Math.max(width * 0.65, 1.1)}
        >
          {rackName.toUpperCase()}
        </Text>
      </group>
    </group>
  );
};

/**
 * Luxury Clothing Boutique Garment Rack 3D Frame:
 * - Matte-black & brushed-gold open garment frame (no grocery box cubbies)
 * - Warm oak wooden base & display shelf
 * - Brushed-gold hanging garment rail with stylish hanging clothes silhouettes
 * - Sleek charcoal & gold boutique signage header
 */
export const ClothingBoutiqueRack3D: React.FC<{
  width: number;
  height: number;
  depth?: number;
  shelves: number;
  rackName: string;
  color?: string;
  dimmed?: boolean;
  isHighlighted?: boolean;
}> = ({
  width,
  height,
  depth = 0.56,
  shelves,
  rackName,
  color = '#d4af37',
  dimmed = false,
  isHighlighted = false,
}) => {
  const shelfHeight = height / shelves;
  const frameColor = dimmed ? '#94a3b8' : '#18181b';
  const goldColor = isHighlighted ? '#22c55e' : dimmed ? '#cbd5e1' : '#d4af37';
  const headerColor = isHighlighted ? '#16a34a' : dimmed ? '#94a3b8' : '#18181b';
  const woodColor = dimmed ? '#cbd5e1' : '#b88b58';
  const garmentColors = ['#e11d48', '#2563eb', '#0d9488', '#d97706', '#7c3aed', '#0f172a', '#db2777'];
  const hangerCount = Math.max(4, Math.floor(width / 0.65));

  return (
    <group>
      {/* Warm oak wooden base plinth */}
      <Box args={[width + 0.12, 0.14, depth + 0.12]} position={[0, -height / 2 + 0.07, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={woodColor} roughness={0.45} metalness={0.08} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>

      {/* Matte-black tubular side uprights */}
      <Box args={[0.07, height, 0.07]} position={[-width / 2, 0, -depth / 2 + 0.04]} castShadow>
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.65} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>
      <Box args={[0.07, height, 0.07]} position={[width / 2, 0, -depth / 2 + 0.04]} castShadow>
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.65} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>
      <Box args={[0.07, height, 0.07]} position={[-width / 2, 0, depth / 2 - 0.04]} castShadow>
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.65} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>
      <Box args={[0.07, height, 0.07]} position={[width / 2, 0, depth / 2 - 0.04]} castShadow>
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.65} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>

      {/* Brushed-gold top canopy frame & warm LED accent */}
      <Box args={[width + 0.1, 0.07, depth + 0.04]} position={[0, height / 2, 0]} castShadow>
        <meshStandardMaterial color={goldColor} roughness={0.28} metalness={0.75} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
      </Box>

      {/* Subtle frosted/ribbed boutique back panel */}
      <Box args={[width - 0.08, height - 0.16, 0.03]} position={[0, 0, -depth / 2 + 0.02]}>
        <meshStandardMaterial color={dimmed ? '#cbd5e1' : '#f5f0e8'} roughness={0.6} transparent={dimmed} opacity={dimmed ? 0.18 : 0.9} />
      </Box>

      {/* Boutique shelves: lower warm-oak folded apparel shelves + upper brushed-gold garment rails */}
      {Array.from({ length: shelves }).map((_, shelfIndex) => {
        const shelfBaseY = -height / 2 + shelfHeight * shelfIndex;
        const isHangingRail = shelfIndex >= Math.floor(shelves / 2);

        return (
          <group key={`boutique-level-${shelfIndex}`} position={[0, shelfBaseY, 0]}>
            {isHangingRail ? (
              <group>
                {/* Brushed-gold horizontal garment rail */}
                <mesh position={[0, shelfHeight * 0.78, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.022, 0.022, width - 0.08, 12]} />
                  <meshStandardMaterial color={goldColor} roughness={0.25} metalness={0.85} transparent={dimmed} opacity={dimmed ? 0.25 : 1} />
                </mesh>

                {/* Decorative hanging garments along the rail (behind product slots) */}
                {!dimmed && Array.from({ length: hangerCount }).map((_, hIdx) => {
                  const hx = -width / 2 + (width / (hangerCount + 1)) * (hIdx + 1);
                  const gColor = garmentColors[(hIdx + shelfIndex) % garmentColors.length];
                  return (
                    <group key={`garment-${hIdx}`} position={[hx, shelfHeight * 0.42, -0.06]}>
                      {/* Hanger hook */}
                      <Box args={[0.015, 0.09, 0.015]} position={[0, shelfHeight * 0.32, 0]}>
                        <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
                      </Box>
                      {/* Hanging shirt/kurta/jacket silhouette */}
                      <Box args={[0.26, shelfHeight * 0.56, 0.05]} castShadow>
                        <meshStandardMaterial color={gColor} roughness={0.75} transparent opacity={0.82} />
                      </Box>
                    </group>
                  );
                })}
              </group>
            ) : (
              /* Warm oak folded-apparel display plank */
              <Box args={[width - 0.06, 0.06, depth - 0.06]} receiveShadow castShadow>
                <meshStandardMaterial color={woodColor} roughness={0.45} metalness={0.05} transparent={dimmed} opacity={dimmed ? 0.2 : 1} />
              </Box>
            )}
          </group>
        );
      })}

      {/* Luxury matte-black & brushed-gold boutique signage header */}
      <group position={[0, height / 2 + 0.36, 0.04]}>
        <Box args={[Math.max(width * 0.76, 1.5), 0.38, 0.07]} castShadow>
          <meshStandardMaterial
            color={headerColor}
            emissive={isHighlighted ? '#22c55e' : '#000000'}
            emissiveIntensity={isHighlighted ? 0.45 : 0}
            roughness={0.3}
            metalness={0.35}
          />
        </Box>
        {/* Gold luxury trim border */}
        <Box args={[Math.max(width * 0.76, 1.5), 0.035, 0.08]} position={[0, -0.2, 0]}>
          <meshStandardMaterial color={goldColor} emissive={goldColor} emissiveIntensity={dimmed ? 0 : 0.35} metalness={0.8} roughness={0.2} />
        </Box>
        <Box args={[Math.max(width * 0.76, 1.5), 0.025, 0.08]} position={[0, 0.19, 0]}>
          <meshStandardMaterial color={goldColor} metalness={0.8} roughness={0.2} />
        </Box>
        <Text
          position={[0, 0, 0.045]}
          fontSize={0.17}
          color={isHighlighted ? '#ffffff' : '#fef3c7'}
          fontWeight="900"
          anchorX="center"
          anchorY="middle"
          maxWidth={Math.max(width * 0.68, 1.2)}
        >
          {rackName.toUpperCase()}
        </Text>
      </group>
    </group>
  );
};
/**
 * Boutique showroom interior architecture:
 * - One-way inward-facing matte white walls (solid from inside, invisible from outside so camera never clips)
 * - Charcoal brand feature wall with illuminated white display niches & flanking promo posters
 * - Dual ceiling track-lighting rails with spotlight cans
 * - Center espresso benches / stepped display risers & billing counter
 */
export const StoreInteriorDecor3D: React.FC<{
  width: number;
  depth: number;
  shopName?: string;
  totalFloors?: number;
  currentFloor?: number;
  exitPosition?: [number, number];
  stairsHighlighted?: boolean;
  stairsTargetFloor?: number;
  onStairsClick?: () => void;
}> = ({
  width,
  depth,
  shopName = 'SHOWROOM',
  totalFloors = 1,
  currentFloor = 1,
  stairsHighlighted = false,
  stairsTargetFloor,
  onStairsClick,
}) => {
  const wallHeight = 4.6;
  const halfW = width / 2;
  const halfD = depth / 2;

  const plantPositions: [number, number][] = [
    [-halfW + 1.1, halfD - 1.1],
    [halfW - 1.1, halfD - 1.1],
    [-halfW + 1.1, -halfD + 1.1],
    [halfW - 1.1, -halfD + 1.1],
  ];

  return (
    <group>
      {/* Sleek center aisle runner carpet (luxury charcoal & gold fashion runway on Floor 2) */}
      <Plane args={[Math.min(4.2, width * 0.28), depth - 2.4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <meshStandardMaterial color={currentFloor === 2 ? '#1e293b' : '#e7dfd3'} roughness={0.85} />
      </Plane>
      <Plane args={[Math.min(4.45, width * 0.3), depth - 2.2]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <meshStandardMaterial color={currentFloor === 2 ? '#d4af37' : '#f97316'} transparent opacity={currentFloor === 2 ? 0.45 : 0.18} />
      </Plane>

      {/* Potted indoor plants in corners for lively boutique atmosphere */}
      {plantPositions.map(([px, pz], idx) => (
        <group key={`plant-${idx}`} position={[px, 0, pz]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.2, 0.5, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <sphereGeometry args={[0.34, 12, 12]} />
            <meshStandardMaterial color="#16a34a" roughness={0.65} />
          </mesh>
          <mesh position={[0.14, 0.85, 0.08]} castShadow>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#22c55e" roughness={0.65} />
          </mesh>
        </group>
      ))}
      {/* Inward-facing architectural matte white walls (never block external camera angles) */}
      <Plane args={[width, wallHeight]} position={[0, wallHeight / 2, -halfD]} rotation={[0, 0, 0]}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} side={THREE.FrontSide} />
      </Plane>
      <Plane args={[width, wallHeight]} position={[0, wallHeight / 2, halfD]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} side={THREE.FrontSide} />
      </Plane>
      <Plane args={[depth, wallHeight]} position={[-halfW, wallHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.7} side={THREE.FrontSide} />
      </Plane>
      <Plane args={[depth, wallHeight]} position={[halfW, wallHeight / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.7} side={THREE.FrontSide} />
      </Plane>

      {/* Subtle translucent ceiling plane (visible from inside looking up) */}
      <Plane args={[width, depth]} position={[0, wallHeight, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.8} side={THREE.FrontSide} />
      </Plane>

      {/* Charcoal Brand Feature Wall at Back Center (inspired by boutique reference) */}
      <group position={[0, 2.2, -halfD + 0.16]}>
        <Box args={[Math.min(5.2, width * 0.28), 4.2, 0.25]} castShadow>
          <meshStandardMaterial color="#27272a" roughness={0.55} />
        </Box>
        {/* Brand / Store Name Header */}
        <Text
          position={[0, 1.55, 0.15]}
          fontSize={0.48}
          color="#ffffff"
          fontWeight="900"
          anchorX="center"
          anchorY="middle"
          maxWidth={4.5}
        >
          {(shopName || 'STORE').toLowerCase()}
        </Text>
        {/* Illuminated White Display Niches */}
        {[-1.25, 0, 1.25].map((nx, idx) => (
          <group key={`niche-${idx}`} position={[nx, idx === 1 ? 0.35 : -0.15, 0.14]}>
            <Box args={[1.05, 1.15, 0.04]}>
              <meshBasicMaterial color="#ffffff" />
            </Box>
          </group>
        ))}
        {[-0.65, 0.65].map((nx, idx) => (
          <group key={`niche-low-${idx}`} position={[nx, -1.15, 0.14]}>
            <Box args={[1.15, 0.7, 0.04]}>
              <meshBasicMaterial color="#f8fafc" />
            </Box>
          </group>
        ))}
      </group>

      {/* Flanking Promo / Sale Poster Frames on Back Wall */}
      {width >= 14 && (
        <>
          <group position={[-4.3, 2.1, -halfD + 0.12]}>
            <Box args={[2.1, 3.4, 0.06]}>
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </Box>
            <Box args={[1.9, 3.2, 0.07]}>
              <meshStandardMaterial color="#ea580c" emissive="#ea580c" emissiveIntensity={0.25} />
            </Box>
            <Text position={[0, 0.5, 0.06]} fontSize={0.52} color="#ffffff" fontWeight="900" anchorX="center">
              SALE
            </Text>
            <Text position={[0, -0.15, 0.06]} fontSize={0.22} color="#fef3c7" fontWeight="bold" anchorX="center">
              NEW ARRIVALS
            </Text>
          </group>

          <group position={[4.3, 2.1, -halfD + 0.12]}>
            <Box args={[2.1, 3.4, 0.06]}>
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </Box>
            <Box args={[1.9, 3.2, 0.07]}>
              <meshStandardMaterial color="#0f172a" />
            </Box>
            <Text position={[0, 0.3, 0.06]} fontSize={0.34} color="#ffffff" fontWeight="900" anchorX="center">
              FEATURED
            </Text>
            <Text position={[0, -0.25, 0.06]} fontSize={0.2} color="#38bdf8" fontWeight="bold" anchorX="center">
              3D STORE GUIDE
            </Text>
          </group>
        </>
      )}

      {/* Multi-Floor Stairs / Lift Transition Zone when store has 2+ floors */}
      {totalFloors > 1 && (
        <group
          position={[halfW - 1.8, 0, -halfD + 2.2]}
          onClick={(e) => {
            if (onStairsClick) {
              e.stopPropagation();
              onStairsClick();
            }
          }}
        >
          <Plane args={[2.2, 2.2]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <meshBasicMaterial color={stairsHighlighted ? '#22c55e' : '#0ea5e9'} transparent opacity={stairsHighlighted ? 0.35 : 0.18} />
          </Plane>
          {stairsHighlighted && (
            <>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
                <ringGeometry args={[1.1, 1.38, 32]} />
                <meshBasicMaterial color="#22c55e" transparent opacity={0.95} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 2.35, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.38, 0.72, 16]} />
                <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1.1} />
              </mesh>
            </>
          )}
          {[0, 1, 2, 3].map((step) => (
            <Box
              key={`stair-${step}`}
              args={[1.4, 0.22, 0.38]}
              position={[0, 0.11 + step * 0.22, 0.55 - step * 0.36]}
              castShadow
            >
              <meshStandardMaterial color={stairsHighlighted ? '#bbf7d0' : step % 2 === 0 ? '#e2e8f0' : '#cbd5e1'} roughness={0.45} />
            </Box>
          ))}
          <Text
            position={[0, stairsHighlighted ? 2.95 : 1.45, 0]}
            fontSize={stairsHighlighted ? 0.28 : 0.22}
            color={stairsHighlighted ? '#ea580c' : '#0284c7'}
            outlineWidth={stairsHighlighted ? 0.03 : 0}
            outlineColor="#ffffff"
            fontWeight="900"
            anchorX="center"
            anchorY="bottom"
          >
            {stairsHighlighted && stairsTargetFloor
              ? `TAKE STAIRS → FLOOR ${stairsTargetFloor}`
              : `STAIRS / LIFT (FL ${currentFloor}/${totalFloors})`}
          </Text>
        </group>
      )}
    </group>
  );
};
