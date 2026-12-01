import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Box, Text, Plane, Environment, ContactShadows, Line, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import API from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Package, AlertCircle, X, ShoppingCart, Heart, Store, ChevronRight, QrCode, Route, Footprints, CheckCircle2, ListOrdered, Plus, Trash2, Sparkles, Check, Layers, Eye, Compass, Maximize2, Minimize2, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ProductBoxMesh } from '@/components/3d/ProductBoxMesh';
import {
  AttractiveRackFrame3D,
  BoutiqueWoodFloor3D,
  ClothingBoutiqueRack3D,
  CreamTileFloor3D,
  GoogleMapsRoute3D,
  StoreDimensionsOverlay3D,
  StoreInteriorDecor3D,
} from '@/components/3d/StoreNavigation3D';

interface ShopConfig {
  width: number;
  depth: number;
  totalFloors?: number;
}

interface Door {
  _id: string;
  positionX: number;
  positionZ: number;
  width?: number;
  height?: number;
  rotation?: number;
  floor?: number;
  doorType: 'entry' | 'exit';
}

interface Rack {
  _id: string;
  rackName: string;
  positionX: number;
  positionY?: number;
  positionZ: number;
  width?: number;
  height?: number;
  depth?: number;
  rotation?: number;
  shelves?: number;
  columns?: number;
  floor?: number;
  color?: string;
}

interface Product {
  _id: string;
  productName: string;
  description?: string;
  quantity: number;
  price: number;
  category: string;
  shelfNumber?: number;
  columnNumber?: number;
  size?: string;
  weight?: string;
  color?: string;
  brand?: string;
  expiryDate?: string;
  imageUrl?: string;
  image?: string;
  floor?: number;
  rackId?: Rack;
}

export const COMPLEMENTARY_KEYWORDS: Record<string, string[]> = {
  milk: ['bread', 'biscuit', 'butter', 'tea', 'coffee', 'sugar', 'cookie', 'oats', 'cereal', 'rusk', 'jam', 'egg'],
  bread: ['butter', 'milk', 'cheese', 'tea', 'jam', 'egg', 'biscuit', 'spread', 'mayo', 'toast'],
  biscuit: ['tea', 'milk', 'coffee', 'bread', 'butter', 'cookie', 'rusk', 'snack'],
  cookie: ['milk', 'tea', 'coffee', 'bread', 'biscuit', 'chocolate'],
  tea: ['biscuit', 'milk', 'bread', 'sugar', 'rusk', 'cookie', 'snack', 'ginger'],
  chai: ['biscuit', 'milk', 'bread', 'sugar', 'rusk', 'snack'],
  coffee: ['milk', 'biscuit', 'bread', 'sugar', 'cookie', 'butter', 'creamer'],
  butter: ['bread', 'milk', 'biscuit', 'cheese', 'tea', 'jam', 'egg'],
  cheese: ['bread', 'butter', 'pasta', 'noodle', 'chips', 'milk'],
  egg: ['bread', 'butter', 'milk', 'salt', 'pepper', 'oil'],
  sugar: ['tea', 'coffee', 'milk', 'biscuit', 'atta', 'flour'],
  chips: ['chocolate', 'biscuit', 'tea', 'coffee', 'cheese', 'soda', 'coke', 'cold drink', 'juice'],
  snack: ['tea', 'coffee', 'biscuit', 'chocolate', 'soda', 'cold drink', 'juice'],
  soda: ['chips', 'popcorn', 'snack', 'burger', 'pizza', 'biscuit'],
  coke: ['chips', 'snack', 'burger', 'pizza', 'popcorn'],
  'cold drink': ['chips', 'snack', 'biscuit', 'soda'],
  pasta: ['sauce', 'cheese', 'butter', 'olive oil', 'oregano', 'seasoning'],
  noodle: ['sauce', 'ketchup', 'cheese', 'butter', 'chips', 'soup'],
  maggi: ['sauce', 'ketchup', 'cheese', 'butter', 'soup'],
  rice: ['dal', 'lentil', 'ghee', 'oil', 'spices', 'turmeric', 'pickle', 'papad'],
  dal: ['rice', 'ghee', 'oil', 'spices', 'turmeric', 'atta', 'flour'],
  atta: ['ghee', 'oil', 'dal', 'salt', 'sugar', 'butter'],
  flour: ['sugar', 'butter', 'milk', 'egg', 'baking powder', 'yeast'],
  shampoo: ['soap', 'conditioner', 'hair oil', 'body wash', 'serum'],
  conditioner: ['shampoo', 'hair oil', 'serum'],
  soap: ['shampoo', 'conditioner', 'body wash', 'lotion', 'toothpaste'],
  'body wash': ['lotion', 'loofah', 'shampoo', 'soap'],
  toothpaste: ['toothbrush', 'mouthwash', 'soap', 'floss'],
  toothbrush: ['toothpaste', 'mouthwash'],
  apple: ['banana', 'orange', 'fruit', 'milk', 'yogurt', 'honey'],
  fruit: ['yogurt', 'milk', 'honey', 'oats', 'juice'],
  chocolate: ['biscuit', 'cookie', 'milk', 'ice cream', 'cake'],
  sauce: ['bread', 'noodle', 'chips', 'pasta', 'cheese'],
  kurta: ['dupatta', 'leggings', 'palazzo', 'salwar', 'jhumka', 'earrings', 'sandals'],
  kurtis: ['leggings', 'jeans', 'dupatta', 'palazzo'],
  shirt: ['trousers', 'jeans', 'chinos', 'jacket', 'belt', 'shoes'],
  't-shirt': ['jeans', 'shorts', 'jacket', 'sneakers', 'hoodie'],
  tshirt: ['jeans', 'shorts', 'jacket', 'sneakers', 'hoodie'],
  jeans: ['t-shirt', 'shirt', 'jacket', 'belt', 'sneakers', 'top'],
  trousers: ['shirt', 'belt', 'formal shoes', 'blazer'],
  jacket: ['t-shirt', 'jeans', 'hoodie', 'boots'],
  hoodie: ['joggers', 'jeans', 't-shirt', 'sneakers'],
  sweatshirt: ['joggers', 'jeans', 'sneakers'],
  activewear: ['track pant', 't-shirt', 'shorts', 'shoes'],
  saree: ['blouse', 'petticoat', 'bangles', 'necklace'],
  dress: ['heels', 'jacket', 'handbag', 'earrings']
};

export const getClientSideSuggestions = (product: Product, pool: Product[]): Product[] => {
  if (!product || !pool || pool.length === 0) return [];
  const prodId = product._id;
  const pName = (product.productName || '').toLowerCase();
  const pCat = (product.category || '').toLowerCase();
  const pFloor = Number(product.floor || product.rackId?.floor) || 1;
  const isClothing = /cloth|wear|fashion|apparel|ethnic|western/i.test(pCat) || /shirt|jean|pant|kurta|t-shirt|trouser|jacket/i.test(pName);

  const targetKwSet = new Set<string>();
  for (const [k, targets] of Object.entries(COMPLEMENTARY_KEYWORDS)) {
    if (pName.includes(k) || pCat.includes(k)) {
      targets.forEach(t => targetKwSet.add(t));
    }
  }
  const targetKws = Array.from(targetKwSet);

  const candidates = pool.filter(p => {
    if (p._id === prodId) return false;
    const cat = (p.category || '').toLowerCase();
    const name = (p.productName || '').toLowerCase();
    const isTargetClothing = /cloth|wear|fashion|apparel|ethnic|western/i.test(cat) || /shirt|jean|pant|kurta|t-shirt|trouser|jacket/i.test(name);
    if (isClothing !== isTargetClothing) return false;
    return true;
  });

  const scored = candidates.map(c => {
    let score = 0;
    let matchedKw = '';
    const cName = (c.productName || '').toLowerCase();
    const cCat = (c.category || '').toLowerCase();
    const cFloor = Number(c.floor || c.rackId?.floor) || 1;

    for (let idx = 0; idx < targetKws.length; idx++) {
      const kw = targetKws[idx];
      if (cName.includes(kw) || cCat.includes(kw)) {
        matchedKw = kw;
        score += 80 - Math.min(idx * 3, 30);
        break;
      }
    }

    if (pCat.includes('dairy') && (cCat.includes('bakery') || cCat.includes('bread') || cCat.includes('biscuit') || cCat.includes('tea'))) {
      score += 20;
    } else if ((pCat.includes('bakery') || pCat.includes('bread') || pCat.includes('biscuit')) && (cCat.includes('dairy') || cCat.includes('tea') || cCat.includes('coffee') || cCat.includes('spread') || cCat.includes('jam'))) {
      score += 20;
    } else if ((pCat.includes('tea') || pCat.includes('coffee')) && (cCat.includes('biscuit') || cCat.includes('dairy') || cCat.includes('bakery') || cCat.includes('bread'))) {
      score += 20;
    } else if (pCat && cCat === pCat) {
      score += 8;
    }

    if (cFloor === pFloor) {
      score += 15;
    }

    if (c.quantity && c.quantity > 0) score += 5;

    return { product: c, score, matchedKw };
  });

  scored.sort((a, b) => b.score - a.score);

  // Diversify top 4: pick 1 top item per distinct complementary keyword first
  const diversified: Product[] = [];
  const seenKws = new Set<string>();
  const usedIds = new Set<string>();

  for (const item of scored) {
    if (diversified.length >= 4) break;
    if (item.matchedKw && !seenKws.has(item.matchedKw)) {
      seenKws.add(item.matchedKw);
      usedIds.add(item.product._id);
      diversified.push(item.product);
    }
  }

  for (const item of scored) {
    if (diversified.length >= 4) break;
    if (!usedIds.has(item.product._id)) {
      usedIds.add(item.product._id);
      diversified.push(item.product);
    }
  }

  return diversified;
};

export const isRackMatch = (productRack: any, targetRackId: string): boolean => {
  if (!productRack || !targetRackId) return false;
  if (typeof productRack === 'string') return productRack === targetRackId;
  if (productRack._id) return productRack._id.toString() === targetRackId.toString();
  return String(productRack) === String(targetRackId);
};

const BouncingArrow = ({ height, rackName, productName }: { height: number; rackName: string; productName?: string | null }) => {
  const groupRef = useRef<any>();
  const torusRef = useRef<any>();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = height / 2 + 1.25 + Math.sin(t * 3.8) * 0.28;
    }
    if (torusRef.current) {
      const s = 1 + Math.sin(t * 4) * 0.15;
      torusRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Downward pointing high-visibility cone arrow */}
      <mesh rotation={[Math.PI, 0, 0]} position={[0, 0, 0]}>
        <coneGeometry args={[0.38, 0.75, 16]} />
        <meshStandardMaterial
          color="#f97316"
          emissive="#ea580c"
          emissiveIntensity={0.8}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
      {/* Upper cylinder stem */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.55, 16]} />
        <meshStandardMaterial
          color="#f97316"
          emissive="#ea580c"
          emissiveIntensity={0.6}
          roughness={0.2}
        />
      </mesh>
      {/* Pulsing neon target beacon ring */}
      <mesh ref={torusRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <torusGeometry args={[0.55, 0.045, 16, 32]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>
      {/* Floating 360° Billboard labels visible from any angle */}
      <Billboard position={[0, 1.35, 0]} follow={true} lockX={false} lockY={false} lockZ={false}>
        <Text
          fontSize={0.34}
          color="#ffffff"
          fontWeight="black"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.06}
          outlineColor="#ea580c"
        >
          {`📍 ${rackName}`}
        </Text>
        {productName && (
          <Text
            position={[0, -0.32, 0]}
            fontSize={0.22}
            color="#fef08a"
            fontWeight="bold"
            anchorX="center"
            anchorY="top"
            outlineWidth={0.04}
            outlineColor="#7c2d12"
          >
            {productName.length > 24 ? productName.slice(0, 22) + '…' : productName}
          </Text>
        )}
      </Billboard>
    </group>
  );
};

const SupermarketRack = ({
  rack,
  products,
  isHighlighted,
  highlightedProductId,
  targetProductName,
  setSelectedProduct,
  searchActive,
  clickedProductId,
  routeProductIds = new Set<string>(),
  routeActive = false,
}: any) => {
  const width = rack.width || 2;
  const height = rack.height || 3;
  const depth = 0.4;
  const shelves = rack.shelves || 4;
  const columns = rack.columns || 3;
  const shelfHeight = height / shelves;
  const columnWidth = width / columns;

  const rackHasRouteProduct = products.some((p: Product) => routeProductIds.has(p._id));
  const rackDimmed = (searchActive && !isHighlighted) || (routeActive && !rackHasRouteProduct && !isHighlighted);
  const isClothingBoutiqueRack =
    (Number(rack.floor) || 1) === 2 ||
    /wear|fashion|ethnic|outerwear|activewear|cloth/i.test(rack.rackName || '');

  return (
    <group position={[rack.positionX, rack.positionY || 0, rack.positionZ]} rotation={[0, (rack.rotation || 0) * Math.PI / 180, 0]}>
      {isClothingBoutiqueRack ? (
        <ClothingBoutiqueRack3D
          width={width}
          height={height}
          depth={0.56}
          shelves={shelves}
          rackName={rack.rackName}
          color={rack.color || '#d4af37'}
          dimmed={rackDimmed}
          isHighlighted={isHighlighted}
        />
      ) : (
        <AttractiveRackFrame3D
          width={width}
          height={height}
          depth={depth}
          shelves={shelves}
          rackName={rack.rackName}
          color={rack.color || '#EA580C'}
          dimmed={rackDimmed}
          isHighlighted={isHighlighted}
        />
      )}

      {products.map((product: Product, index: number) => {
        const shelfIndex = (product.shelfNumber || 1) - 1;
        const columnIndex = (product.columnNumber || 1) - 1;
        if (shelfIndex >= shelves || shelfIndex < 0 || columnIndex >= columns || columnIndex < 0) return null;

        const productX = -width / 2 + columnWidth * (columnIndex + 0.5);
        const productY = -height / 2 + shelfHeight * (shelfIndex + 0.5);
        const productSize = [columnWidth * 0.72, shelfHeight * 0.62, 0.24] as [number, number, number];
        const productColors = ['#f97316', '#8b5cf6', '#06b6d4', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];
        
        const isProductHighlighted = highlightedProductId === product._id;
        const isClicked = clickedProductId === product._id;
        const isInRoute = routeProductIds.has(product._id);

        let productColor = productColors[index % productColors.length];
        let glow = isProductHighlighted || isClicked;
        let shouldDim = false;

        if (routeActive) {
          if (isInRoute) {
            // Keep bright vibrant color with green/gold glow
            productColor = '#22c55e';
            glow = true;
            shouldDim = false;
          } else {
            // All other non-route products turn solid dark / black
            productColor = '#0f172a';
            glow = false;
            shouldDim = true;
          }
        } else if (searchActive) {
          productColor = isProductHighlighted ? '#22c55e' : isClicked ? '#f59e0b' : productColors[index % productColors.length];
          shouldDim = !isProductHighlighted && !isClicked;
        } else if (isProductHighlighted) {
          productColor = '#22c55e';
        } else if (isClicked) {
          productColor = '#f59e0b';
        }

        return (
          <ProductBoxMesh
            key={product._id}
            product={product}
            position={[productX, productY, 0.06]}
            size={productSize}
            accentColor={productColor}
            glow={glow}
            dimmed={shouldDim}
            onClick={() => setSelectedProduct(product)}
          />
        );
      })}

      {isHighlighted && <BouncingArrow height={height} rackName={rack.rackName} productName={targetProductName} />}
    </group>
  );
};

interface WalkControlsState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  turnLeft: boolean;
  turnRight: boolean;
}

const FirstPersonWalkController = ({
  walkKeysRef,
  shopBounds,
  isMobile,
}: {
  walkKeysRef: React.MutableRefObject<WalkControlsState>;
  shopBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  isMobile: boolean;
}) => {
  const { camera, gl } = useThree();
  const yaw = useRef(Math.PI); // Facing inward (-Z)
  const pitch = useRef(0);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Initial entrance spawn position for walk mode
    camera.position.set(0, 1.65, shopBounds.maxZ - 2.5);
    yaw.current = Math.PI;
    pitch.current = 0;
  }, [camera, shopBounds.maxZ]);

  // Mouse drag / Touch drag to look around naturally in 360°
  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      // Don't drag look if clicking on UI overlay
      if ((e.target as HTMLElement) !== canvas) return;
      isDragging.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      lastMousePos.current = { x: e.clientX, y: e.clientY };

      const sens = isMobile ? 0.005 : 0.003;
      yaw.current -= dx * sens;
      pitch.current = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, pitch.current - dy * sens));
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, isMobile]);

  useFrame((_, delta) => {
    const keys = walkKeysRef.current;
    const walkSpeed = 5.5 * delta;
    const turnSpeed = 2.2 * delta;

    if (keys.turnLeft) yaw.current += turnSpeed;
    if (keys.turnRight) yaw.current -= turnSpeed;

    // Direction vectors from current yaw
    const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const right = new THREE.Vector3(forward.z, 0, -forward.x);

    const move = new THREE.Vector3(0, 0, 0);
    if (keys.forward) move.add(forward);
    if (keys.backward) move.sub(forward);
    if (keys.right) move.add(right);
    if (keys.left) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(walkSpeed);
      camera.position.add(move);

      // Clamp inside store walls
      camera.position.x = Math.max(shopBounds.minX + 0.8, Math.min(shopBounds.maxX - 0.8, camera.position.x));
      camera.position.z = Math.max(shopBounds.minZ + 0.8, Math.min(shopBounds.maxZ - 0.8, camera.position.z));
    }

    camera.position.y = 1.65;

    // Look at target based on yaw and pitch
    const lookTarget = new THREE.Vector3(
      camera.position.x - Math.sin(yaw.current) * Math.cos(pitch.current) * 10,
      camera.position.y + Math.sin(pitch.current) * 10,
      camera.position.z - Math.cos(yaw.current) * Math.cos(pitch.current) * 10
    );
    camera.lookAt(lookTarget);
  });

  return null;
};

const CameraPresetRig = ({
  mode,
  controlsRef,
  isMobile,
}: {
  mode: 'showroom' | 'walk' | 'map';
  controlsRef: React.RefObject<any>;
  isMobile: boolean;
}) => {
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(0, 13, 19));
  const targetLook = useRef(new THREE.Vector3(0, 0.8, 0));

  useEffect(() => {
    if (mode === 'map') {
      targetPos.current.set(0, isMobile ? 30 : 25, 2.5);
      targetLook.current.set(0, 0, 0);
      isTransitioning.current = true;
    } else if (mode === 'showroom') {
      targetPos.current.set(0, isMobile ? 22 : 12, isMobile ? 22 : 18);
      targetLook.current.set(0, 0.8, 0);
      isTransitioning.current = true;
    } else {
      isTransitioning.current = false;
    }
  }, [mode, isMobile]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || mode === 'walk') return;
    const step = Math.min(1, delta * 4.5);
    camera.position.lerp(targetPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook.current, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(targetPos.current) < 0.1) {
      isTransitioning.current = false;
    }
  });

  return null;
};

interface CustomerSearchProps {
  isQRMode?: boolean;
}

const CustomerSearch: React.FC<CustomerSearchProps> = ({ isQRMode = false }) => {
  const [shopName, setShopName] = useState('');
  const [shopSelected, setShopSelected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [shopConfig, setShopConfig] = useState<ShopConfig>({ width: 30, depth: 20 });
  const [doors, setDoors] = useState<Door[]>([]);
  const [racks, setRacks] = useState<Rack[]>([]);
  const [rackProducts, setRackProducts] = useState<Record<string, Product[]>>({});
  const [selectedFloor, setSelectedFloor] = useState<number>(1);

  const [searchQuery, setSearchQuery] = useState('');
  const [foundProduct, setFoundProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [showArrow, setShowArrow] = useState(false);

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [clickedProductId, setClickedProductId] = useState<string | null>(null);
  const [clickedLegendRackId, setClickedLegendRackId] = useState<string | null>(null);

  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 768 : false));

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [shopSuggestions, setShopSuggestions] = useState<string[]>([]);
  const [allShopNames, setAllShopNames] = useState<string[]>([]);
  const [showShopDropdown, setShowShopDropdown] = useState(false);
  const [webglLost, setWebglLost] = useState(false);

  const [shoppingList, setShoppingList] = useState<Product[]>([]);
  const [completedItemIds, setCompletedItemIds] = useState<Set<string>>(new Set());
  const [showShoppingListPanel, setShowShoppingListPanel] = useState(false);
  const [activeRouteStepIndex, setActiveRouteStepIndex] = useState(0);
  const [cameraMode, setCameraMode] = useState<'showroom' | 'walk' | 'map'>('showroom');
  const orbitControlsRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const walkKeysRef = useRef<WalkControlsState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
  });

  // Global Keyboard listener for real First-Person Walking (WASD + Arrow Keys)
  useEffect(() => {
    if (cameraMode !== 'walk') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when user is typing in search input
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      const key = e.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') walkKeysRef.current.forward = true;
      if (key === 's' || key === 'arrowdown') walkKeysRef.current.backward = true;
      if (key === 'a') walkKeysRef.current.left = true;
      if (key === 'd') walkKeysRef.current.right = true;
      if (key === 'arrowleft' || key === 'q') walkKeysRef.current.turnLeft = true;
      if (key === 'arrowright' || key === 'e') walkKeysRef.current.turnRight = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'w' || key === 'arrowup') walkKeysRef.current.forward = false;
      if (key === 's' || key === 'arrowdown') walkKeysRef.current.backward = false;
      if (key === 'a') walkKeysRef.current.left = false;
      if (key === 'd') walkKeysRef.current.right = false;
      if (key === 'arrowleft' || key === 'q') walkKeysRef.current.turnLeft = false;
      if (key === 'arrowright' || key === 'e') walkKeysRef.current.turnRight = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      walkKeysRef.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        turnLeft: false,
        turnRight: false,
      };
    };
  }, [cameraMode]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);
  const [activeSuggestion, setActiveSuggestion] = useState<{ sourceProduct: Product; items: any[] } | null>(null);
  const [modalSuggestions, setModalSuggestions] = useState<any[]>([]);
  const [searchSuggestions, setSearchSuggestions] = useState<any[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const fetchSuggestionsForProduct = useCallback(async (product: Product, showFloatingBanner: boolean = true) => {
    try {
      setLoadingSuggestions(true);
      const shopParam = shopName ? `&shopName=${encodeURIComponent(shopName)}` : '';
      const { data } = await API.get(`/public/suggestions?productId=${product._id}&productName=${encodeURIComponent(product.productName)}${shopParam}&limit=4`);
      if (Array.isArray(data) && data.length > 0) {
        setModalSuggestions(data);
        if (showFloatingBanner) {
          setActiveSuggestion({ sourceProduct: product, items: data });
        }
      } else {
        const fallback = getClientSideSuggestions(product, allProducts);
        setModalSuggestions(fallback);
        if (showFloatingBanner && fallback.length > 0) {
          setActiveSuggestion({ sourceProduct: product, items: fallback });
        }
      }
    } catch (err) {
      console.warn("Failed to fetch suggestions from API, using store catalog matches", err);
      const fallback = getClientSideSuggestions(product, allProducts);
      setModalSuggestions(fallback);
      if (showFloatingBanner && fallback.length > 0) {
        setActiveSuggestion({ sourceProduct: product, items: fallback });
      }
    } finally {
      setLoadingSuggestions(false);
    }
  }, [shopName, allProducts]);

  const availableFloors = useMemo(() => {
    const set = new Set<number>([1]);
    const configuredFloors = Number(shopConfig?.totalFloors) || 1;
    for (let fl = 1; fl <= configuredFloors; fl++) {
      set.add(fl);
    }
    racks.forEach(r => set.add(Number(r.floor) || 1));
    doors.forEach(d => set.add(Number(d.floor) || 1));
    allProducts.forEach(p => {
      if (p.floor) set.add(Number(p.floor));
      if (p.rackId?.floor) set.add(Number(p.rackId.floor));
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [racks, doors, allProducts, shopConfig?.totalFloors]);

  const currentFloorRacks = useMemo(() => {
    return racks.filter(r => (Number(r.floor) || 1) === selectedFloor);
  }, [racks, selectedFloor]);

  const currentFloorDoors = useMemo(() => {
    return doors.filter(d => (Number(d.floor) || 1) === selectedFloor);
  }, [doors, selectedFloor]);

  const toggleShoppingListItem = (product: Product) => {
    setShoppingList(prev => {
      const exists = prev.some(p => p._id === product._id);
      if (exists) {
        return prev.filter(p => p._id !== product._id);
      } else {
        fetchSuggestionsForProduct(product, true);
        return [...prev, product];
      }
    });
  };

  const removeFromShoppingList = (productId: string) => {
    setShoppingList(prev => prev.filter(p => p._id !== productId));
    setCompletedItemIds(prev => {
      const next = new Set(prev);
      next.delete(productId);
      return next;
    });
  };

  const toggleItemCompleted = (productId: string) => {
    setCompletedItemIds(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const optimizedRoute = useMemo(() => {
    if (shoppingList.length === 0) return [];

    const entryDoor = doors.find(d => d.doorType === 'entry') || { positionX: 0, positionZ: (shopConfig.depth || 20) / 2 };

    const itemsWithPos = shoppingList.map(prod => {
      let x = 0;
      let z = 0;
      let rackName = 'Store Floor';

      if (prod.rackId && typeof prod.rackId === 'object' && prod.rackId.positionX !== undefined) {
        x = prod.rackId.positionX;
        z = prod.rackId.positionZ;
        rackName = prod.rackId.rackName || 'Rack';
      } else {
        const foundRack = racks.find(r => {
          const prods = rackProducts[r._id] || [];
          return prods.some(p => p._id === prod._id);
        });
        if (foundRack) {
          x = foundRack.positionX;
          z = foundRack.positionZ;
          rackName = foundRack.rackName;
        }
      }
      return { product: prod, x, z, rackName };
    });

    const route: typeof itemsWithPos = [];
    const remaining = [...itemsWithPos];
    let currPos = { x: entryDoor.positionX, z: entryDoor.positionZ };

    while (remaining.length > 0) {
      let nearestIdx = 0;
      let minDistance = Infinity;

      for (let i = 0; i < remaining.length; i++) {
        const dx = remaining[i].x - currPos.x;
        const dz = remaining[i].z - currPos.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < minDistance) {
          minDistance = dist;
          nearestIdx = i;
        }
      }

      const nextItem = remaining.splice(nearestIdx, 1)[0];
      route.push(nextItem);
      currPos = { x: nextItem.x, z: nextItem.z };
    }

    return route;
  }, [shoppingList, doors, racks, rackProducts, shopConfig]);

  const stepDistances = useMemo(() => {
    if (optimizedRoute.length === 0) return [];
    const entryDoor = doors.find(d => d.doorType === 'entry') || { positionX: 0, positionZ: (shopConfig.depth || 20) / 2 };
    let prevX = entryDoor.positionX;
    let prevZ = entryDoor.positionZ;

    return optimizedRoute.map(step => {
      const dx = step.x - prevX;
      const dz = step.z - prevZ;
      const dist = Math.sqrt(dx * dx + dz * dz);
      prevX = step.x;
      prevZ = step.z;
      return dist.toFixed(1);
    });
  }, [optimizedRoute, doors, shopConfig]);

  const findAStarAislePath = useCallback(
    (
      start: { x: number; z: number },
      goal: { x: number; z: number },
      floorRacks: Rack[],
      shopW: number,
      shopD: number
    ): [number, number, number][] => {
      const CELL_SIZE = 0.5;
      const minX = -shopW / 2;
      const maxX = shopW / 2;
      const minZ = -shopD / 2;
      const maxZ = shopD / 2;
      const cols = Math.floor((maxX - minX) / CELL_SIZE);
      const rows = Math.floor((maxZ - minZ) / CELL_SIZE);

      const toGrid = (x: number, z: number) => ({
        gx: Math.max(0, Math.min(cols - 1, Math.floor((x - minX) / CELL_SIZE))),
        gz: Math.max(0, Math.min(rows - 1, Math.floor((z - minZ) / CELL_SIZE))),
      });

      const toWorld = (gx: number, gz: number) => ({
        x: minX + (gx + 0.5) * CELL_SIZE,
        z: minZ + (gz + 0.5) * CELL_SIZE,
      });

      // Grid of blocked cells (occupied by racks + safety buffer)
      const grid = new Uint8Array(cols * rows);

      floorRacks.forEach(rack => {
        const rad = ((rack.rotation || 0) * Math.PI) / 180;
        const cos = Math.abs(Math.cos(rad));
        const sin = Math.abs(Math.sin(rad));
        const rw = (rack.width || 2) * cos + (rack.depth || 0.4) * sin;
        const rd = (rack.width || 2) * sin + (rack.depth || 0.4) * cos;
        const pad = 0.25; // aisle safety margin

        const rxMin = rack.positionX - rw / 2 - pad;
        const rxMax = rack.positionX + rw / 2 + pad;
        const rzMin = rack.positionZ - rd / 2 - pad;
        const rzMax = rack.positionZ + rd / 2 + pad;

        const gStart = toGrid(rxMin, rzMin);
        const gEnd = toGrid(rxMax, rzMax);

        for (let gx = gStart.gx; gx <= gEnd.gx; gx++) {
          for (let gz = gStart.gz; gz <= gEnd.gz; gz++) {
            grid[gz * cols + gx] = 1; // blocked
          }
        }
      });

      const startG = toGrid(start.x, start.z);
      const goalG = toGrid(goal.x, goal.z);

      // Free start and goal cells so path connects seamlessly
      grid[startG.gz * cols + startG.gx] = 0;
      grid[goalG.gz * cols + goalG.gx] = 0;

      // A* Search
      const openSet: number[] = [startG.gz * cols + startG.gx];
      const cameFrom = new Map<number, number>();
      const gScore = new Float32Array(cols * rows).fill(Infinity);
      const fScore = new Float32Array(cols * rows).fill(Infinity);

      const startIndex = startG.gz * cols + startG.gx;
      gScore[startIndex] = 0;
      fScore[startIndex] = Math.hypot(goalG.gx - startG.gx, goalG.gz - startG.gz);

      const neighbors = [
        { dx: 1, dz: 0, cost: 1 },
        { dx: -1, dz: 0, cost: 1 },
        { dx: 0, dz: 1, cost: 1 },
        { dx: 0, dz: -1, cost: 1 },
        { dx: 1, dz: 1, cost: 1.414 },
        { dx: -1, dz: 1, cost: 1.414 },
        { dx: 1, dz: -1, cost: 1.414 },
        { dx: -1, dz: -1, cost: 1.414 },
      ];

      let foundGoal = false;
      let closestIdx = startIndex;
      let minH = fScore[startIndex];
      let iterations = 0;

      while (openSet.length > 0 && iterations < 3500) {
        iterations++;
        let bestIdxInOpen = 0;
        let lowestF = fScore[openSet[0]];
        for (let i = 1; i < openSet.length; i++) {
          if (fScore[openSet[i]] < lowestF) {
            lowestF = fScore[openSet[i]];
            bestIdxInOpen = i;
          }
        }

        const current = openSet.splice(bestIdxInOpen, 1)[0];
        const cgx = current % cols;
        const cgz = Math.floor(current / cols);

        if (cgx === goalG.gx && cgz === goalG.gz) {
          foundGoal = true;
          break;
        }

        const hCurrent = Math.hypot(goalG.gx - cgx, goalG.gz - cgz);
        if (hCurrent < minH) {
          minH = hCurrent;
          closestIdx = current;
        }

        for (const n of neighbors) {
          const ngx = cgx + n.dx;
          const ngz = cgz + n.dz;
          if (ngx < 0 || ngx >= cols || ngz < 0 || ngz >= rows) continue;
          const nIndex = ngz * cols + ngx;
          if (grid[nIndex] === 1 && !(ngx === goalG.gx && ngz === goalG.gz)) continue;

          const tentativeG = gScore[current] + n.cost;
          if (tentativeG < gScore[nIndex]) {
            cameFrom.set(nIndex, current);
            gScore[nIndex] = tentativeG;
            const h = Math.hypot(goalG.gx - ngx, goalG.gz - ngz);
            fScore[nIndex] = tentativeG + h;
            if (!openSet.includes(nIndex)) {
              openSet.push(nIndex);
            }
          }
        }
      }

      // Reconstruct path
      const pathNodes: [number, number, number][] = [];
      let curr = foundGoal ? goalG.gz * cols + goalG.gx : closestIdx;
      while (curr !== undefined) {
        const gx = curr % cols;
        const gz = Math.floor(curr / cols);
        const w = toWorld(gx, gz);
        pathNodes.push([w.x, 0.22, w.z]);
        curr = cameFrom.get(curr)!;
      }
      pathNodes.reverse();

      if (pathNodes.length === 0) {
        return [
          [start.x, 0.22, start.z],
          [goal.x, 0.22, goal.z],
        ];
      }

      // Ensure exact start and goal points are preserved
      pathNodes[0] = [start.x, 0.22, start.z];
      pathNodes[pathNodes.length - 1] = [goal.x, 0.22, goal.z];

      // Downsample/smooth path nodes along straight segments
      const smoothed: [number, number, number][] = [pathNodes[0]];
      for (let i = 1; i < pathNodes.length - 1; i++) {
        const prev = smoothed[smoothed.length - 1];
        const currP = pathNodes[i];
        const next = pathNodes[i + 1];
        const dx1 = currP[0] - prev[0];
        const dz1 = currP[2] - prev[2];
        const dx2 = next[0] - currP[0];
        const dz2 = next[2] - currP[2];
        const cross = dx1 * dz2 - dz1 * dx2;
        if (Math.abs(cross) > 0.05 || i % 3 === 0) {
          smoothed.push(currP);
        }
      }
      smoothed.push(pathNodes[pathNodes.length - 1]);

      return smoothed;
    },
    []
  );

  const getRackFrontAccessPoint = useCallback((rack?: Rack): { x: number; z: number } => {
    if (!rack) return { x: 0, z: 0 };
    const rad = ((rack.rotation || 0) * Math.PI) / 180;
    // Shelf front is facing the positive normal of the rack rotation
    const frontDistance = (rack.depth || 0.4) / 2 + 0.65;
    const frontX = rack.positionX + Math.sin(rad) * frontDistance;
    const frontZ = rack.positionZ + Math.cos(rad) * frontDistance;
    return { x: frontX, z: frontZ };
  }, []);

  const getResolvedRack = useCallback(
    (product: Product | null | undefined): Rack | undefined => {
      if (!product) return undefined;
      if (product.rackId && typeof product.rackId === 'object' && (product.rackId as any).rackName) {
        return product.rackId as Rack;
      }
      const rackIdStr = typeof product.rackId === 'string' ? product.rackId : (product.rackId as any)?._id;
      return racks.find(r => isRackMatch(rackIdStr, r._id));
    },
    [racks]
  );

  const stairsPos = useMemo(
    () => ({
      x: (shopConfig?.width || 30) / 2 - 1.8,
      z: -(shopConfig?.depth || 20) / 2 + 2.2,
    }),
    [shopConfig]
  );

  const crossFloorProduct = useMemo(() => {
    if (!foundProduct) return null;
    const pFloor = Number(foundProduct.floor || getResolvedRack(foundProduct)?.floor) || 1;
    return pFloor !== selectedFloor ? foundProduct : null;
  }, [foundProduct, selectedFloor, getResolvedRack]);

  const stairsTargetFloor = useMemo(() => {
    if (crossFloorProduct) {
      return Number(crossFloorProduct.floor || getResolvedRack(crossFloorProduct)?.floor) || 1;
    }
    const otherStep = optimizedRoute.find(
      s => (Number(s.product.floor || getResolvedRack(s.product)?.floor) || 1) !== selectedFloor
    );
    if (otherStep) {
      return Number(otherStep.product.floor || getResolvedRack(otherStep.product)?.floor) || 1;
    }
    return undefined;
  }, [crossFloorProduct, optimizedRoute, selectedFloor, getResolvedRack]);

  const routePoints = useMemo(() => {
    const entryDoor =
      currentFloorDoors.find(d => d.doorType === 'entry') ||
      doors.find(d => d.doorType === 'entry') || {
        positionX: 0,
        positionZ: (shopConfig.depth || 20) / 2,
      };
    const exitDoor =
      currentFloorDoors.find(d => d.doorType === 'exit') ||
      doors.find(d => d.doorType === 'exit') || {
        positionX: 0,
        positionZ: -(shopConfig.depth || 20) / 2,
      };

    const currentFloorRackList = racks.filter(r => (Number(r.floor) || 1) === selectedFloor);
    const shopW = shopConfig.width || 30;
    const shopD = shopConfig.depth || 20;

    // Cross-floor search mode (no route items yet, user searched product on another floor -> locate Stairs!)
    if (optimizedRoute.length === 0) {
      if (!crossFloorProduct) return [];
      return findAStarAislePath(
        { x: entryDoor.positionX, z: entryDoor.positionZ },
        stairsPos,
        currentFloorRackList,
        shopW,
        shopD
      );
    }

    const floorSteps = optimizedRoute.filter(
      step => (Number(step.product.floor || getResolvedRack(step.product)?.floor) || 1) === selectedFloor
    );
    const hasOtherFloorItems = optimizedRoute.some(
      step => (Number(step.product.floor || getResolvedRack(step.product)?.floor) || 1) !== selectedFloor
    );

    if (floorSteps.length === 0 && !hasOtherFloorItems) return [];

    // On Floor 2, start from Stairs when store is multi-floor and has Floor 2 products, then go directly to Floor 2 Exit Door
    const startPt =
      selectedFloor === 2 && availableFloors.length > 1
        ? stairsPos
        : { x: entryDoor.positionX, z: entryDoor.positionZ };

    const waypoints: { x: number; z: number }[] = [startPt];

    floorSteps.forEach(step => {
      const stepRack = getResolvedRack(step.product);
      const accessPoint = getRackFrontAccessPoint(stepRack);
      waypoints.push(accessPoint);
    });

    if (hasOtherFloorItems && selectedFloor === 1) {
      waypoints.push(stairsPos);
    }

    if (floorSteps.length === 0 && hasOtherFloorItems) {
      // Only items on the other floor -> route directly to Stairs
      if (waypoints.length === 1) waypoints.push(stairsPos);
    } else {
      // Always end at current floor's Exit Door (e.g. Floor 2 Exit Door directly when on Floor 2!)
      waypoints.push({ x: exitDoor.positionX, z: exitDoor.positionZ });
    }

    const allPts: [number, number, number][] = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const segment = findAStarAislePath(
        waypoints[i],
        waypoints[i + 1],
        currentFloorRackList,
        shopW,
        shopD
      );
      if (i > 0) {
        segment.shift();
      }
      allPts.push(...segment);
    }

    return allPts;
  }, [
    optimizedRoute,
    crossFloorProduct,
    doors,
    currentFloorDoors,
    selectedFloor,
    availableFloors.length,
    shopConfig,
    racks,
    stairsPos,
    findAStarAislePath,
    getResolvedRack,
    getRackFrontAccessPoint,
  ]);

  const routeStopLabels = useMemo(() => {
    const entryDoor =
      currentFloorDoors.find(d => d.doorType === 'entry') ||
      doors.find(d => d.doorType === 'entry') || {
        positionX: 0,
        positionZ: (shopConfig.depth || 20) / 2,
      };
    const exitDoor =
      currentFloorDoors.find(d => d.doorType === 'exit') ||
      doors.find(d => d.doorType === 'exit') || {
        positionX: 0,
        positionZ: -(shopConfig.depth || 20) / 2,
      };

    if (optimizedRoute.length === 0) {
      if (!crossFloorProduct) return [];
      const targetFl = Number(crossFloorProduct.floor || getResolvedRack(crossFloorProduct)?.floor) || 2;
      return [
        {
          label: 'START',
          kind: 'entry' as const,
          position: [entryDoor.positionX, 0.12, entryDoor.positionZ] as [number, number, number],
        },
        {
          label: `STAIRS → FL ${targetFl}`,
          kind: 'stop' as const,
          position: [stairsPos.x, 0.12, stairsPos.z] as [number, number, number],
        },
      ];
    }

    const floorSteps = optimizedRoute.filter(
      step => (Number(step.product.floor || getResolvedRack(step.product)?.floor) || 1) === selectedFloor
    );
    const hasOtherFloorItems = optimizedRoute.some(
      step => (Number(step.product.floor || getResolvedRack(step.product)?.floor) || 1) !== selectedFloor
    );
    if (floorSteps.length === 0 && !hasOtherFloorItems) return [];

    const startLabel =
      selectedFloor === 2 && availableFloors.length > 1
        ? {
            label: 'STAIRS (FL 2)',
            kind: 'entry' as const,
            position: [stairsPos.x, 0.12, stairsPos.z] as [number, number, number],
          }
        : {
            label: 'START',
            kind: 'entry' as const,
            position: [entryDoor.positionX, 0.12, entryDoor.positionZ] as [number, number, number],
          };

    const stopPins = floorSteps.map((s, idx) => {
      const stepRack = getResolvedRack(s.product);
      const accessPoint = getRackFrontAccessPoint(stepRack);
      const letter = String.fromCharCode(65 + idx);
      return {
        label: `Stop ${letter}`,
        kind: 'stop' as const,
        position: [accessPoint.x, 0.12, accessPoint.z] as [number, number, number],
      };
    });

    const transitionPins =
      hasOtherFloorItems && selectedFloor === 1
        ? [
            {
              label: 'STAIRS → FL 2',
              kind: 'stop' as const,
              position: [stairsPos.x, 0.12, stairsPos.z] as [number, number, number],
            },
          ]
        : floorSteps.length === 0 && hasOtherFloorItems
        ? [
            {
              label: `STAIRS → FL ${stairsTargetFloor || 1}`,
              kind: 'stop' as const,
              position: [stairsPos.x, 0.12, stairsPos.z] as [number, number, number],
            },
          ]
        : [];

    const endPin =
      floorSteps.length === 0 && hasOtherFloorItems
        ? []
        : [
            {
              label: selectedFloor === 2 ? 'EXIT (FL 2)' : 'EXIT',
              kind: 'exit' as const,
              position: [exitDoor.positionX, 0.12, exitDoor.positionZ] as [number, number, number],
            },
          ];

    return [startLabel, ...stopPins, ...transitionPins, ...endPin];
  }, [
    optimizedRoute,
    crossFloorProduct,
    selectedFloor,
    availableFloors.length,
    currentFloorDoors,
    doors,
    shopConfig.depth,
    stairsPos,
    stairsTargetFloor,
    getResolvedRack,
    getRackFrontAccessPoint,
  ]);

  const totalRouteDistance = useMemo(() => {
    if (routePoints.length < 2) return 0;
    let total = 0;
    for (let i = 0; i < routePoints.length - 1; i++) {
      const dx = routePoints[i + 1][0] - routePoints[i][0];
      const dz = routePoints[i + 1][2] - routePoints[i][2];
      total += Math.hypot(dx, dz);
    }
    return total;
  }, [routePoints]);
  
  const navigate = useNavigate();
  const params = useParams<{ shopName?: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleAddToCart = async (product: Product) => {
    if (!user) { navigate('/login'); return; }
    try {
      await API.post('/cart/add', { productId: product._id, qty: 1 });
      toast({ title: 'Added to Cart', description: `${product.productName} added successfully` });
      fetchSuggestionsForProduct(product, true);
    } catch {
      toast({ variant: 'destructive', title: 'Failed', description: 'Could not add to cart' });
    }
  };

  const handleAddToWishlist = async (product: Product) => {
    if (!user) { navigate('/login'); return; }
    try {
      await API.post('/wishlist/add', { productId: product._id });
      toast({ title: 'Saved to Wishlist', description: `${product.productName} added to wishlist` });
    } catch {
      toast({ variant: 'destructive', title: 'Failed', description: 'Could not add to wishlist' });
    }
  };

  const initRef = useRef(false);

  React.useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);

    const urlShop = params.shopName || searchParams.get('shop') || searchParams.get('shopName');
    if (urlShop && urlShop !== 'null' && urlShop !== 'undefined') {
      setShopName(urlShop);
      loadShopData(urlShop);
      return () => window.removeEventListener('resize', handleResize);
    }

    setIsLoading(true);
    API.get('/shop-config/public/shops/list')
      .then(({ data }) => {
        const validShops = (Array.isArray(data) ? data : []).filter(
          (s): s is string => typeof s === 'string' && s.trim() !== '' && s !== 'null' && s !== 'undefined'
        );
        setAllShopNames(validShops);

        let initialShop = '';
        if (user?.role === 'shopper' && user.preferredShops && user.preferredShops.length > 0) {
          const pref = user.preferredShops.find(s => typeof s === 'string' && s.trim() !== '' && s !== 'null' && s !== 'undefined');
          if (pref) initialShop = pref;
        }

        if (!initialShop && user?.shopName && user.role !== 'shopper' && user.shopName !== 'null' && user.shopName !== 'undefined') {
          initialShop = user.shopName;
        }

        if (!initialShop && validShops.length > 0) {
          initialShop = validShops[0];
        }

        if (initialShop) {
          setShopName(initialShop);
          loadShopData(initialShop);
        } else {
          setIsLoading(false);
          toast({ variant: 'destructive', title: 'No stores found', description: 'No active stores found in the system.' });
        }
      })
      .catch(() => {
        setIsLoading(false);
        toast({ variant: 'destructive', title: 'Connection Error', description: 'Please ensure the backend is active.' });
      });

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadShopData = async (name: string) => {
    if (!name || typeof name !== 'string' || name === 'null' || name === 'undefined' || !name.trim()) {
      setIsLoading(false);
      return;
    }

    setDoors([]);
    setRacks([]);
    setRackProducts({});
    setAllProducts([]);
    setIsLoading(true);

    try {

      const [configRes, doorsRes, racksRes] = await Promise.all([
        API.get(`/shop-config/public/${name}`),
        API.get(`/doors/public/${name}`),
        API.get(`/public/racks/${name}`)
      ]);
      
      if (configRes.data) {
        setShopConfig({
          width: configRes.data.width || 30,
          depth: configRes.data.depth || 20,
          totalFloors: configRes.data.totalFloors || 1
        });
      }
      setDoors(doorsRes.data || []);
      const racksList = racksRes.data || [];
      setRacks(racksList);

      const productsMap: Record<string, Product[]> = {};
      const allProductsList: Product[] = [];
      racksList.forEach((rack: Rack) => {
        productsMap[rack._id] = [];
      });

      const rackPromises = racksList.map((rack: Rack) => 
        API.get(`/public/products/rack/${rack._id}`)
          .then(res => ({ rackId: rack._id, data: res.data }))
      );

      const rackResults = await Promise.allSettled(rackPromises);
      rackResults.forEach((result) => {
        if (result.status === 'fulfilled') {
          productsMap[result.value.rackId] = result.value.data;
          allProductsList.push(...result.value.data);
        } else {
          console.error("Rack API Error:", result.reason);
        }
      });

      setRackProducts(productsMap);
      setAllProducts(allProductsList);
      setShopSelected(true);
      
      setIsLoading(false);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not load shop environment.' });
      setIsLoading(false);
    }
  };

  const autoLoadShop = async (name: string) => {
    await loadShopData(name);
  };

  const handleShopNameInput = (value: string) => {
    setShopName(value);
  };

  const handleShopSelect = async () => {
    if (!shopName) return;
    await loadShopData(shopName);
  };

  const focusOnProductOrStairs = (product: Product) => {
    const resolvedRack = getResolvedRack(product);
    const prodFloor = Number(product.floor || resolvedRack?.floor) || 1;
    if (prodFloor !== selectedFloor) {
      // Locate Stairs on the current floor & open right-side Floor 2 route guide
      if (orbitControlsRef.current) {
        orbitControlsRef.current.target.set(stairsPos.x, 1.2, stairsPos.z);
        orbitControlsRef.current.update();
      }
      setShowShoppingListPanel(true);
      toast({
        title: `🪜 Take Stairs to Floor ${prodFloor}`,
        description: `${product.productName} is on Floor ${prodFloor} (${resolvedRack?.rackName || 'Rack'}). Follow the route to Stairs!`,
      });
    } else if (resolvedRack && orbitControlsRef.current) {
      orbitControlsRef.current.target.set(resolvedRack.positionX, 1.2, resolvedRack.positionZ);
      orbitControlsRef.current.update();
    }
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setFoundProduct(product);
    setClickedProductId(product._id);
    setShowArrow(true);
    fetchSuggestionsForProduct(product, false);
    focusOnProductOrStairs(product);
  };

  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (!q) {
      setFoundProduct(null);
      setNotFound(false);
      setShowArrow(false);
      return;
    }

    // 1. First check loaded in-memory products for instantaneous and accurate match
    const lowerQ = q.toLowerCase();
    let localMatch = allProducts.find(p => p.productName.toLowerCase() === lowerQ);
    if (!localMatch) {
      localMatch = allProducts.find(p => p.productName.toLowerCase().includes(lowerQ));
    }
    if (!localMatch) {
      localMatch = allProducts.find(p => (p.category && p.category.toLowerCase().includes(lowerQ)) || (p.brand && p.brand.toLowerCase().includes(lowerQ)));
    }

    if (localMatch) {
      setFoundProduct(localMatch);
      setSelectedProduct(localMatch);
      setClickedProductId(localMatch._id);
      setNotFound(false);
      setShowArrow(true);
      setFilteredProducts([]);
      setShowAllProducts(false);
      fetchSuggestionsForProduct(localMatch, true);
      focusOnProductOrStairs(localMatch);
      return;
    }

    // 2. If not found in loaded store memory, fallback to backend search API
    try {
      const shopParam = shopName ? `&shopName=${encodeURIComponent(shopName)}` : '';
      const { data } = await API.get(`/public/search?query=${encodeURIComponent(q)}${shopParam}`);
      if (Array.isArray(data) && data.length > 0) {
        const prod = data[0];
        setFoundProduct(prod);
        setSelectedProduct(prod);
        setClickedProductId(prod._id);
        setNotFound(false);
        setShowArrow(true);
        setFilteredProducts([]);
        setShowAllProducts(false);
        fetchSuggestionsForProduct(prod, true);
        focusOnProductOrStairs(prod);
      } else {
        setFoundProduct(null);
        setNotFound(true);
        setShowArrow(false);
      }
    } catch (error) {
      setFoundProduct(null);
      setNotFound(true);
      setShowArrow(false);
    }
  };

  const [showAllProducts, setShowAllProducts] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const shopParam = shopName ? `&shopName=${encodeURIComponent(shopName)}` : '';
        const firstMatch = allProducts.find(p => p.productName.toLowerCase().includes(q.toLowerCase()));
        const idParam = firstMatch ? `&productId=${firstMatch._id}` : '';
        const { data } = await API.get(
          `/public/suggestions?productName=${encodeURIComponent(firstMatch?.productName || q)}${idParam}${shopParam}&limit=4`
        );
        if (Array.isArray(data) && data.length > 0) {
          setSearchSuggestions(data);
        } else if (firstMatch) {
          setSearchSuggestions(getClientSideSuggestions(firstMatch, allProducts));
        } else {
          setSearchSuggestions([]);
        }
      } catch {
        const firstMatch = allProducts.find(p => p.productName.toLowerCase().includes(q.toLowerCase()));
        if (firstMatch) {
          setSearchSuggestions(getClientSideSuggestions(firstMatch, allProducts));
        } else {
          setSearchSuggestions([]);
        }
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, shopName, allProducts]);

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    setNotFound(false);
    setShowAllProducts(true);
    if (value.trim()) {
      const filtered = allProducts.filter(p =>
        p.productName.toLowerCase().includes(value.toLowerCase()) ||
        p.category.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      // Show all products when input is empty but focused
      setFilteredProducts(allProducts);
      setFoundProduct(null);
      setShowArrow(false);
    }
  };

  const handleSearchBlur = () => {
    // Delay so click on dropdown item registers first
    setTimeout(() => {
      setShowAllProducts(false);
      if (!searchQuery) setFilteredProducts([]);
    }, 200);
  };

  return (
    <div ref={containerRef} className="relative flex flex-col overflow-hidden bg-slate-50 h-[100dvh] w-full">
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-white/80 backdrop-blur-md rounded-3xl"
            style={{ pointerEvents: 'none' }}
          >
            {/* Skeleton store layout */}
            <div className="w-full max-w-md px-8 space-y-5">
              {/* Header skeleton */}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-200 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded-lg bg-slate-200 animate-pulse" />
                  <div className="h-3 w-20 rounded-lg bg-slate-100 animate-pulse" />
                </div>
              </div>
              {/* Rack skeletons */}
              <div className="grid grid-cols-3 gap-3">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="space-y-2">
                    <div className="h-20 rounded-2xl bg-slate-200 animate-pulse" style={{ animationDelay: `${i * 120}ms` }} />
                    <div className="h-3 w-3/4 rounded-lg bg-slate-100 animate-pulse" style={{ animationDelay: `${i * 120}ms` }} />
                  </div>
                ))}
              </div>
              {/* Bottom bar skeleton */}
              <div className="flex gap-3">
                <div className="h-10 flex-1 rounded-xl bg-slate-200 animate-pulse" />
                <div className="h-10 w-24 rounded-xl bg-slate-100 animate-pulse" />
              </div>
              {/* Loading label */}
              <p className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400 animate-pulse">
                Loading store...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="relative z-50 bg-white shadow-sm border-b border-slate-100 shrink-0"
        style={{ padding: isMobile ? '8px 12px' : '14px 24px' }}
      >
        <div className={`flex items-center justify-between ${isMobile ? 'mb-2' : 'mb-3'}`}>
          <div className="relative">
            {isQRMode || params.shopName ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white shadow-sm border border-slate-800">
                <QrCode size={16} className="text-orange-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">In-Store 3D Navigator</span>
                <span className="text-[10px] font-bold text-slate-300">| {shopName}</span>
              </div>
            ) : (
              <button
                onClick={() => setShowShopDropdown(!showShopDropdown)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 text-orange-600 border border-orange-100/50 hover:bg-orange-100 transition-all group"
              >
                <Store size={16} className="group-hover:rotate-12 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">{shopName || 'Select Store'}</span>
                <ChevronRight size={14} className={`transition-transform duration-300 ${showShopDropdown ? 'rotate-90' : ''}`} />
              </button>
            )}
            <AnimatePresence>
              {showShopDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full left-0 mt-2 w-48 bg-white/90 backdrop-blur-xl border border-slate-100 rounded-2xl shadow-xl z-[70] overflow-hidden"
                >
                  <div className="p-2 border-b border-slate-50">
                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest px-2">Active Neighborhoods</p>
                  </div>
                  {(user?.role === 'shopper' ? (user.preferredShops || []) : allShopNames).map((name) => (
                    <button
                      key={name}
                      onClick={() => { setShopName(name); autoLoadShop(name); setShowShopDropdown(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 transition-colors text-left ${shopName === name ? 'text-orange-600' : 'text-slate-600'}`}
                    >
                      <div className={`h-2 w-2 rounded-full ${shopName === name ? 'bg-orange-500 shadow-[0_0_8px_rgba(234,88,12,0.5)]' : 'bg-slate-200'}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest">{name}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div />
        </div>

        <div className="relative flex gap-2">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder={isMobile ? "Search products..." : "Search for a product to locate on the map..."}
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              onFocus={() => { setShowAllProducts(true); setFilteredProducts(searchQuery.trim() ? filteredProducts : allProducts); }}
              onBlur={handleSearchBlur}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full h-10 sm:h-12 pl-11 pr-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold placeholder:text-slate-400 placeholder:font-medium focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-500/10 transition-all shadow-inner"
            />
            <AnimatePresence>
              {showAllProducts && filteredProducts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-100 overflow-hidden z-[60] shadow-lg"
                  style={{ maxHeight: isMobile ? '50vh' : '320px', overflowY: 'auto' }}
                >
                  {searchQuery === '' && (
                    <div className="px-4 py-2.5 border-b border-slate-50 bg-slate-50">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">All Products ({filteredProducts.length})</p>
                    </div>
                  )}
                  {filteredProducts.map((product, idx) => {
                    const inRoute = shoppingList.some(p => p._id === product._id);
                    return (
                      <div
                        key={product._id}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setSearchQuery(product.productName);
                          setFilteredProducts([]);
                          setShowAllProducts(false);
                          handleProductClick(product);
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-orange-50/60 transition-colors text-left cursor-pointer"
                        style={{ borderBottom: idx < filteredProducts.length - 1 ? '1px solid #f8fafc' : 'none' }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {product.imageUrl || product.image ? (
                            <img
                              src={product.imageUrl || product.image}
                              alt={product.productName}
                              className="h-9 w-9 rounded-lg object-cover shrink-0 border border-slate-100 bg-white"
                            />
                          ) : (
                            <div className="h-9 w-9 rounded-lg bg-slate-50 flex items-center justify-center shrink-0">
                              <Package size={14} className="text-slate-400" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{product.productName}</p>
                            <p className="text-[10px] text-slate-400 font-medium truncate">{product.category} • ₹{product.price}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <span className="px-2 py-0.5 bg-orange-50 text-orange-600 text-[9px] font-black uppercase tracking-wider rounded border border-orange-100">
                            Floor {product.floor || product.rackId?.floor || 1}
                          </span>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-wider rounded">
                            {product.rackId?.rackName || 'Store'}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleShoppingListItem(product);
                              toast({ title: inRoute ? 'Removed from Route' : '✓ Added to Shortest Path Route', description: `${product.productName}` });
                            }}
                            className={`h-7 px-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all ${
                              inRoute
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95'
                            }`}
                          >
                            <Plus size={11} className={inRoute ? 'rotate-45' : ''} />
                            {inRoute ? 'In Route' : 'Add Route'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {searchQuery.trim().length >= 2 && searchSuggestions.length > 0 && (
                    <div className="border-t-2 border-orange-100 bg-gradient-to-b from-orange-50/70 to-amber-50/30 p-3">
                      <div className="flex items-center gap-1.5 mb-2 px-1">
                        <Sparkles size={12} className="text-orange-500" />
                        <p className="text-[9px] font-black uppercase tracking-widest text-orange-600">
                          Recommended With "{searchQuery.trim()}" — Add to Route
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {searchSuggestions.map((sug: any) => {
                          const sugInRoute = shoppingList.some(p => p._id === sug._id);
                          return (
                            <div
                              key={`search-sug-${sug._id}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                handleProductClick(sug);
                                setSearchQuery(sug.productName);
                                setFilteredProducts([]);
                                setShowAllProducts(false);
                              }}
                              className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white border border-orange-100 shadow-sm cursor-pointer hover:bg-orange-50/80 transition-all active:scale-[0.98]"
                              title="Click to view product in store"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {sug.imageUrl || sug.image ? (
                                  <img
                                    src={sug.imageUrl || sug.image}
                                    alt={sug.productName}
                                    className="h-7 w-7 rounded-lg object-cover shrink-0 border border-orange-100"
                                  />
                                ) : (
                                  <div className="h-7 w-7 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                                    <Package size={12} className="text-orange-400" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-800 truncate">{sug.productName}</p>
                                  <p className="text-[9px] font-bold text-orange-600 truncate">
                                    ₹{sug.price} • Floor {sug.floor || sug.rackId?.floor || 1}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleShoppingListItem(sug);
                                  toast({
                                    title: sugInRoute ? 'Removed from Route' : '✓ Added Recommended Item to Route',
                                    description: `${sug.productName}`,
                                  });
                                }}
                                className={`h-6 px-2 rounded-lg text-[8px] font-black uppercase tracking-wider shrink-0 flex items-center gap-1 transition-all ${
                                  sugInRoute
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-orange-500 hover:bg-orange-600 text-white'
                                }`}
                              >
                                <Plus size={9} className={sugInRoute ? 'rotate-45' : ''} />
                                {sugInRoute ? 'In Route' : 'Route'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSearch}
            disabled={isLoading}
            className="h-12 px-5 sm:px-6 rounded-2xl border-none text-white font-black text-xs uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 shadow-sm shadow-orange-500/20 hover:border-slate-200 hover:shadow-orange-500/30 transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #EA580C 0%, #D97706 100%)' }}
          >
            <Search size={16} />
            {!isMobile && <span>Find</span>}
          </motion.button>
        </div>
      </motion.div>

      <div className="relative overflow-hidden w-full flex-1 min-h-0" style={{ margin: 0 }}>
        {/* Floating Store Floor Switcher Bar */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex flex-nowrap overflow-x-auto max-w-[calc(100vw-24px)] no-scrollbar items-center gap-1 sm:gap-1.5 bg-white/95 backdrop-blur-xl p-1 sm:p-1.5 rounded-2xl border border-slate-200/80 shadow-md">
          <div className="flex items-center gap-1 px-1.5 text-slate-500 shrink-0">
            <Layers size={12} className="text-orange-500" />
            <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest hidden xs:inline">Floor</span>
          </div>
          {availableFloors.map(fl => {
            const isActive = selectedFloor === fl;
            const floorRackCount = racks.filter(r => (Number(r.floor) || 1) === fl).length;
            return (
              <button
                key={fl}
                onClick={() => setSelectedFloor(fl)}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all shrink-0 flex items-center gap-1 sm:gap-1.5 ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25 scale-[1.02]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>🏢 {fl === 1 ? 'Fl 1' : `Fl ${fl}`}</span>
                <span className={`text-[8px] px-1 py-0.2 rounded ${isActive ? 'bg-black/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {floorRackCount}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {notFound && (
            <motion.div
              initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 sm:gap-2.5 px-3 py-2 sm:px-5 sm:py-3 bg-rose-500 text-white rounded-xl sm:rounded-2xl shadow-sm shadow-rose-500/30 text-xs sm:text-sm font-bold max-w-[90vw]"
            >
              <AlertCircle size={16} /> Product not found in store
            </motion.div>
          )}
          {foundProduct && showArrow && (
            <motion.div
              initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              className={`absolute top-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 sm:gap-2.5 px-3 py-2 sm:px-5 sm:py-3 text-white rounded-xl sm:rounded-2xl shadow-sm text-xs sm:text-sm font-bold max-w-[92vw] ${
                crossFloorProduct ? 'bg-sky-600 shadow-sky-500/30' : 'bg-emerald-500 shadow-emerald-500/30'
              }`}
            >
              <MapPin size={16} className="shrink-0" />
              {crossFloorProduct ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <span>
                    Take Stairs → <span className="font-black">Floor {stairsTargetFloor}</span> ({getResolvedRack(crossFloorProduct)?.rackName || 'Rack'})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (stairsTargetFloor) {
                        setSelectedFloor(stairsTargetFloor);
                        const r = getResolvedRack(crossFloorProduct);
                        if (r && orbitControlsRef.current) {
                          orbitControlsRef.current.target.set(r.positionX, 1.2, r.positionZ);
                          orbitControlsRef.current.update();
                        }
                      }
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white text-sky-700 text-[10px] font-black uppercase tracking-wider hover:bg-sky-50 active:scale-95"
                  >
                    Go to Fl {stairsTargetFloor} →
                  </button>
                </div>
              ) : (
                <span className="truncate">
                  Found in <span className="font-black italic">{getResolvedRack(foundProduct)?.rackName || 'Rack'}</span> (Fl {foundProduct.floor || getResolvedRack(foundProduct)?.floor || 1} • Shelf {foundProduct.shelfNumber || 1} • Col {foundProduct.columnNumber || 1})
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right-Side Controls: Unselect Product + Floor Racks Legend */}
        <div className="absolute top-4 right-3 sm:right-4 z-30 flex flex-col items-end gap-2 pointer-events-none">
          {(foundProduct || selectedProduct || clickedProductId || showArrow) && (
            <button
              type="button"
              onClick={() => {
                setSelectedProduct(null);
                setFoundProduct(null);
                setClickedProductId(null);
                setShowArrow(false);
                setNotFound(false);
              }}
              className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/95 hover:bg-rose-600 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-lg border border-white/15 transition-all active:scale-95"
              title="Clear selected product and show all racks"
            >
              <X size={14} />
              <span>Unselect Product</span>
            </button>
          )}

          {!isMobile && currentFloorRacks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="pointer-events-auto bg-white/80 backdrop-blur-xl rounded-2xl p-4 shadow-sm border border-slate-100/80 max-h-[260px] overflow-y-auto"
            >
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
                Floor {selectedFloor} Racks ({currentFloorRacks.length})
              </p>
              <div className="space-y-2">
                {currentFloorRacks.map((rack, i) => (
                  <div 
                    key={rack._id} 
                    className="flex items-center gap-2.5 group cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors"
                    onClick={() => {
                      setClickedLegendRackId(rack._id);
                      setTimeout(() => {
                        setClickedLegendRackId(current => current === rack._id ? null : current);
                      }, 5000);
                    }}
                  >
                    <div
                      className="h-3.5 w-3.5 rounded-full shrink-0 shadow-sm ring-2 ring-white group-hover:scale-125 transition-transform"
                      style={{ backgroundColor: rack.color || ['#EA580C', '#10B981', '#8B5CF6', '#06B6D4', '#F43F5E', '#F59E0B'][i % 6] }}
                    />
                    <span className={`text-[11px] font-bold truncate transition-colors ${clickedLegendRackId === rack._id ? 'text-primary' : 'text-slate-600'}`}>{rack.rackName}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Camera View Mode Switcher */}
        <div className="absolute top-14 sm:top-16 left-3 sm:left-4 z-20 flex items-center gap-1 bg-white/95 backdrop-blur-xl p-1 rounded-2xl border border-slate-200/80 shadow-md">
          {[
            { id: 'showroom' as const, label: 'Showroom', icon: Store },
            { id: 'walk' as const, label: 'Walk', icon: Eye },
            { id: 'map' as const, label: 'Top Map', icon: Compass },
          ].map((preset) => {
            const active = cameraMode === preset.id;
            const Icon = preset.icon;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraMode(preset.id)}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[8.5px] sm:text-[9px] font-black uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon size={12} className={active ? 'text-orange-400' : 'text-slate-400'} />
                <span>{preset.label}</span>
              </button>
            );
          })}
          {!isMobile && (
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="px-2.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 text-slate-600 hover:bg-slate-100 transition-all border-l border-slate-200/80 ml-0.5 pl-3"
            >
              {isFullscreen ? <Minimize2 size={12} className="text-orange-500" /> : <Maximize2 size={12} className="text-slate-500" />}
              <span>{isFullscreen ? 'Exit' : 'Full'}</span>
            </button>
          )}
        </div>

        {/* Real First-Person Walk Controls HUD (Visible in "Walk Inside" mode) */}
        {cameraMode === 'walk' && (
          <div className="absolute bottom-4 sm:bottom-6 left-3 sm:left-6 z-30 flex flex-col gap-1.5 sm:gap-2 pointer-events-auto">
            {/* Control hint badge */}
            <div className="bg-slate-900/90 backdrop-blur-md text-white px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-2xl shadow-xl border border-slate-800 text-[10px] sm:text-[11px] font-bold flex items-center gap-1.5 sm:gap-2 max-w-[280px] sm:max-w-none">
              <Footprints size={14} className="text-orange-400 animate-pulse shrink-0" />
              <span>{isMobile ? 'Use buttons below or drag screen' : 'Use WASD / Arrow Keys or buttons below'}</span>
            </div>

            {/* Touch/Mouse On-Screen Walking Pad */}
            <div className="bg-white/95 backdrop-blur-md p-2 sm:p-2.5 rounded-3xl shadow-xl border border-slate-200/80 flex flex-col items-center gap-1 sm:gap-1.5 w-fit">
              {/* Forward */}
              <button
                type="button"
                onMouseDown={() => { walkKeysRef.current.forward = true; }}
                onMouseUp={() => { walkKeysRef.current.forward = false; }}
                onMouseLeave={() => { walkKeysRef.current.forward = false; }}
                onTouchStart={(e) => { e.preventDefault(); walkKeysRef.current.forward = true; }}
                onTouchEnd={() => { walkKeysRef.current.forward = false; }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-orange-500 active:scale-95 transition-all shadow-md"
                title="Walk Forward (W / Up Arrow)"
              >
                <ArrowUp size={16} />
              </button>

              {/* Left / Backward / Right row */}
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onMouseDown={() => { walkKeysRef.current.left = true; }}
                  onMouseUp={() => { walkKeysRef.current.left = false; }}
                  onMouseLeave={() => { walkKeysRef.current.left = false; }}
                  onTouchStart={(e) => { e.preventDefault(); walkKeysRef.current.left = true; }}
                  onTouchEnd={() => { walkKeysRef.current.left = false; }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center hover:bg-orange-500 hover:text-white active:scale-95 transition-all"
                  title="Step Left (A)"
                >
                  <ArrowLeft size={16} />
                </button>

                <button
                  type="button"
                  onMouseDown={() => { walkKeysRef.current.backward = true; }}
                  onMouseUp={() => { walkKeysRef.current.backward = false; }}
                  onMouseLeave={() => { walkKeysRef.current.backward = false; }}
                  onTouchStart={(e) => { e.preventDefault(); walkKeysRef.current.backward = true; }}
                  onTouchEnd={() => { walkKeysRef.current.backward = false; }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-orange-500 active:scale-95 transition-all shadow-md"
                  title="Walk Backward (S / Down Arrow)"
                >
                  <ArrowDown size={16} />
                </button>

                <button
                  type="button"
                  onMouseDown={() => { walkKeysRef.current.right = true; }}
                  onMouseUp={() => { walkKeysRef.current.right = false; }}
                  onMouseLeave={() => { walkKeysRef.current.right = false; }}
                  onTouchStart={(e) => { e.preventDefault(); walkKeysRef.current.right = true; }}
                  onTouchEnd={() => { walkKeysRef.current.right = false; }}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center hover:bg-orange-500 hover:text-white active:scale-95 transition-all"
                  title="Step Right (D)"
                >
                  <ArrowRight size={16} />
                </button>
              </div>

              {/* Turn Left / Turn Right row */}
              <div className="flex items-center gap-1 sm:gap-1.5 pt-0.5">
                <button
                  type="button"
                  onMouseDown={() => { walkKeysRef.current.turnLeft = true; }}
                  onMouseUp={() => { walkKeysRef.current.turnLeft = false; }}
                  onMouseLeave={() => { walkKeysRef.current.turnLeft = false; }}
                  onTouchStart={(e) => { e.preventDefault(); walkKeysRef.current.turnLeft = true; }}
                  onTouchEnd={() => { walkKeysRef.current.turnLeft = false; }}
                  className="px-2 sm:px-2.5 py-1 rounded-xl bg-orange-50 text-orange-600 font-black text-[8.5px] sm:text-[9px] uppercase tracking-wider flex items-center gap-1 hover:bg-orange-100 active:scale-95"
                  title="Turn View Left (Q / Left Arrow)"
                >
                  <RotateCcw size={10} /> Turn L
                </button>

                <button
                  type="button"
                  onMouseDown={() => { walkKeysRef.current.turnRight = true; }}
                  onMouseUp={() => { walkKeysRef.current.turnRight = false; }}
                  onMouseLeave={() => { walkKeysRef.current.turnRight = false; }}
                  onTouchStart={(e) => { e.preventDefault(); walkKeysRef.current.turnRight = true; }}
                  onTouchEnd={() => { walkKeysRef.current.turnRight = false; }}
                  className="px-2 sm:px-2.5 py-1 rounded-xl bg-orange-50 text-orange-600 font-black text-[8.5px] sm:text-[9px] uppercase tracking-wider flex items-center gap-1 hover:bg-orange-100 active:scale-95"
                  title="Turn View Right (E / Right Arrow)"
                >
                  Turn R <RotateCcw size={10} className="scale-x-[-1]" />
                </button>
              </div>
            </div>
          </div>
        )}

          <Canvas
            shadows={!isMobile}
            frameloop="always"
            performance={{ min: 0.5 }}
            camera={{
              position: isMobile ? [0, 22, 22] : [0, 12, 18],
              fov: isMobile ? 55 : 46
            }}
            style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #ede7dc 100%)' }}
            gl={{ 
              antialias: false, 
              powerPreference: 'default', 
              failIfMajorPerformanceCaveat: false, 
              stencil: false,
              alpha: false,
              depth: true
            }}
            dpr={isMobile ? 1 : [1, 1.1]}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              canvas.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                console.warn('WebGL context lost — showing recovery UI');
                setWebglLost(true);
              });
              canvas.addEventListener('webglcontextrestored', () => {
                console.info('WebGL context restored');
                setWebglLost(false);
              });
            }}
          >
            <ambientLight intensity={0.85} />
            <hemisphereLight args={['#ffffff', '#e7dfd3', 0.65]} />
            <directionalLight position={[12, 22, 14]} intensity={1.05} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
            <pointLight position={[0, 4.2, 0]} intensity={0.4} color="#fffbeb" />

            {/* Warm hardwood parquet for Floor 2 Clothing Boutique, cream ceramic tiles for Floor 1 */}
            {selectedFloor === 2 ? (
              <BoutiqueWoodFloor3D
                width={shopConfig?.width || 30}
                depth={shopConfig?.depth || 20}
              />
            ) : (
              <CreamTileFloor3D
                width={shopConfig?.width || 30}
                depth={shopConfig?.depth || 20}
              />
            )}

            <StoreInteriorDecor3D
              width={shopConfig?.width || 30}
              depth={shopConfig?.depth || 20}
              shopName={shopName || 'SOHO'}
              totalFloors={availableFloors.length}
              currentFloor={selectedFloor}
              stairsHighlighted={Boolean(stairsTargetFloor)}
              stairsTargetFloor={stairsTargetFloor}
              onStairsClick={() => {
                if (stairsTargetFloor) {
                  setSelectedFloor(stairsTargetFloor);
                  if (crossFloorProduct) {
                    const targetRack = getResolvedRack(crossFloorProduct);
                    if (targetRack && orbitControlsRef.current) {
                      orbitControlsRef.current.target.set(targetRack.positionX, 1.2, targetRack.positionZ);
                      orbitControlsRef.current.update();
                    }
                  }
                }
              }}
              exitPosition={
                (() => {
                  const ex = currentFloorDoors.find(d => d.doorType === 'exit') || doors.find(d => d.doorType === 'exit');
                  return ex ? [ex.positionX, ex.positionZ] : undefined;
                })()
              }
            />
            <ContactShadows frames={1} resolution={isMobile ? 256 : 512} scale={shopConfig?.width || 30} blur={2} opacity={0.14} far={10} color="#0f172a" />

            {currentFloorDoors.map((door) => {
              const dWidth = door.width || 1.8;
              const dHeight = door.height || 2.6;
              const dColor = door.doorType === 'entry' ? '#10b981' : '#f43f5e';
              return (
                <group key={door._id} position={[door.positionX, 0, door.positionZ]} rotation={[0, (door.rotation || 0) * Math.PI / 180, 0]}>
                  {/* Floor welcome/exit zone mat */}
                  <Plane args={[dWidth + 0.6, 1.2]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                    <meshBasicMaterial color={dColor} transparent opacity={0.28} />
                  </Plane>
                  {/* Door side pillars */}
                  <Box args={[0.14, dHeight, 0.22]} position={[-dWidth / 2, dHeight / 2, 0]}>
                    <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
                  </Box>
                  <Box args={[0.14, dHeight, 0.22]} position={[dWidth / 2, dHeight / 2, 0]}>
                    <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
                  </Box>
                  {/* Glowing overhead portal header */}
                  <Box args={[dWidth + 0.3, 0.35, 0.24]} position={[0, dHeight + 0.15, 0]}>
                    <meshStandardMaterial color={dColor} emissive={dColor} emissiveIntensity={0.6} />
                  </Box>
                  {/* Glass door leaf */}
                  <Box args={[dWidth - 0.1, dHeight - 0.1, 0.06]} position={[0, dHeight / 2, 0]}>
                    <meshStandardMaterial color={dColor} transparent opacity={0.25} />
                  </Box>
                  <Text
                    position={[0, dHeight + 0.55, 0]}
                    fontSize={0.3}
                    color="white"
                    outlineWidth={0.02}
                    outlineColor="#0f172a"
                    fontWeight="bold"
                    anchorY="bottom"
                  >
                    {door.doorType === 'entry' ? 'ENTRANCE' : 'EXIT / CHECKOUT'}
                  </Text>
                </group>
              );
            })}

            {currentFloorRacks.map((rack) => (
              <SupermarketRack
                key={rack._id}
                rack={rack}
                products={rackProducts[rack._id] || []}
                isHighlighted={
                  Boolean(
                    (showArrow && foundProduct && isRackMatch(foundProduct.rackId, rack._id)) ||
                    (selectedProduct && isRackMatch(selectedProduct.rackId, rack._id)) ||
                    (clickedProductId && (rackProducts[rack._id] || []).some((p: Product) => p._id === clickedProductId)) ||
                    clickedLegendRackId === rack._id
                  )
                }
                highlightedProductId={foundProduct?._id || selectedProduct?._id}
                targetProductName={
                  (foundProduct && isRackMatch(foundProduct.rackId, rack._id) ? foundProduct.productName : null) ||
                  (selectedProduct && isRackMatch(selectedProduct.rackId, rack._id) ? selectedProduct.productName : null)
                }
                setSelectedProduct={handleProductClick}
                searchActive={showArrow || Boolean(selectedProduct)}
                clickedProductId={clickedProductId}
                routeProductIds={new Set(shoppingList.map(p => p._id))}
                routeActive={shoppingList.length > 0}
              />
            ))}

            <GoogleMapsRoute3D
              points={routePoints}
              activeStepIndex={activeRouteStepIndex}
              stopLabels={routeStopLabels}
            />

            {cameraMode === 'walk' ? (
              <FirstPersonWalkController
                walkKeysRef={walkKeysRef}
                shopBounds={{
                  minX: -(shopConfig?.width || 30) / 2,
                  maxX: (shopConfig?.width || 30) / 2,
                  minZ: -(shopConfig?.depth || 20) / 2,
                  maxZ: (shopConfig?.depth || 20) / 2,
                }}
                isMobile={isMobile}
              />
            ) : (
              <>
                <CameraPresetRig
                  mode={cameraMode}
                  controlsRef={orbitControlsRef}
                  isMobile={isMobile}
                />
                <OrbitControls
                  ref={orbitControlsRef}
                  maxPolarAngle={Math.PI / 2.05}
                  minDistance={1.2}
                  maxDistance={50}
                  target={[0, 0.8, 0]}
                  enableDamping
                  dampingFactor={0.05}
                  enablePan={true}
                  screenSpacePanning={true}
                  zoomToCursor={true}
                  panSpeed={1.2}
                />
              </>
            )}
            <Environment preset="apartment" />
          </Canvas>

        {/* WebGL Context Lost Recovery */}
        {webglLost && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-8 text-center max-w-xs shadow-xl">
              <div className="h-14 w-14 mx-auto rounded-2xl bg-amber-50 flex items-center justify-center mb-4">
                <AlertCircle size={28} className="text-amber-500" />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-2">3D View Interrupted</h3>
              <p className="text-sm text-slate-500 mb-5">The 3D renderer lost context. This can happen with heavy GPU usage.</p>
              <button
                onClick={() => setWebglLost(false)}
                className="w-full h-12 rounded-xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 mb-2"
              >
                Dismiss
              </button>
              <button
                onClick={() => window.location.reload()}
                className="w-full h-10 rounded-xl bg-orange-50 text-orange-600 font-bold text-xs uppercase tracking-widest hover:bg-orange-100 transition-all"
              >
                Reload Page
              </button>
            </div>
          </div>
        )}
        {/* Google Maps-style Live Dimensions & Route HUD */}
        <div className="absolute bottom-3 left-2 sm:bottom-6 sm:left-4 z-20 flex flex-col gap-2 pointer-events-none">
          {shoppingList.length > 0 && totalRouteDistance > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="pointer-events-auto bg-white/95 backdrop-blur-xl border border-sky-200 rounded-2xl px-3 py-2 sm:px-4 sm:py-3 shadow-xl text-slate-900 max-w-[85vw] sm:max-w-xs"
            >
              <div className="flex items-center gap-2 text-sky-600 text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-1">
                <Route size={13} />
                <span>Google Maps Route • Floor {selectedFloor}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-base sm:text-lg font-black text-slate-900">{totalRouteDistance.toFixed(1)} m</span>
                <span className="text-xs font-bold text-emerald-600">
                  (~{Math.max(5, Math.round(totalRouteDistance / 1.2))}s walk)
                </span>
              </div>
              {optimizedRoute[activeRouteStepIndex] && (
                <p className="text-[10px] font-bold text-slate-500 mt-1 truncate">
                  Next: <span className="font-black text-sky-600">Stop {String.fromCharCode(65 + activeRouteStepIndex)}</span> • <span className="text-orange-600">{optimizedRoute[activeRouteStepIndex].product.productName}</span> ({optimizedRoute[activeRouteStepIndex].rackName})
                </p>
              )}
              {(() => {
                const otherFloors = Array.from(
                  new Set(
                    optimizedRoute
                      .map((s) => Number(s.product.floor || s.product.rackId?.floor) || 1)
                      .filter((fl) => fl !== selectedFloor)
                  )
                ).sort((a, b) => a - b);
                if (otherFloors.length === 0) return null;
                return (
                  <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-slate-100">
                    {otherFloors.map((fl) => {
                      const count = optimizedRoute.filter(
                        (s) => (Number(s.product.floor || s.product.rackId?.floor) || 1) === fl
                      ).length;
                      return (
                        <button
                          key={`switch-fl-${fl}`}
                          type="button"
                          onClick={() => setSelectedFloor(fl)}
                          className="px-2 py-0.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[9px] font-black uppercase tracking-wider transition-colors"
                        >
                          Switch to Floor {fl} ({count}) →
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </motion.div>
          )}
          <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-black text-slate-600 uppercase tracking-wider w-fit shadow-sm">
            📐 Floor {selectedFloor}: {shopConfig?.width || 30}m × {shopConfig?.depth || 20}m
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => { setSelectedProduct(null); setClickedProductId(null); }}
          >
            <motion.div
              initial={{ opacity: 0, y: isMobile ? '100%' : 25, scale: isMobile ? 1 : 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: isMobile ? '100%' : 25, scale: isMobile ? 1 : 0.95 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-full sm:max-w-md max-h-[82vh] sm:max-h-[85vh] bg-white rounded-t-[2.2rem] sm:rounded-[2rem] border border-slate-100 shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Mobile swipe indicator drag pill */}
              <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

              {/* Header Bar */}
              <div className="flex items-center justify-between px-4 sm:px-6 pt-2 pb-2.5 border-b border-slate-100 shrink-0 bg-white/95">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-wider shrink-0">
                    Floor {selectedProduct.floor || getResolvedRack(selectedProduct)?.floor || 1}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-wider truncate">
                    {getResolvedRack(selectedProduct)?.rackName || 'Store Rack'}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => { setSelectedProduct(null); setClickedProductId(null); }}
                    className="px-2.5 py-1 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-600 text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-all active:scale-95"
                    title="View rack in 3D store"
                  >
                    <Eye size={12} />
                    <span>View 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedProduct(null); setClickedProductId(null); }}
                    className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-all active:scale-90"
                    title="Close dialog"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Scrollable Modal Content */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-3 pb-4 space-y-3 sm:space-y-4">
                {/* Product Image */}
                {(selectedProduct.imageUrl || selectedProduct.image) && (
                  <div className="relative w-full h-36 sm:h-48 bg-slate-50 rounded-2xl overflow-hidden border border-orange-100/70 shadow-sm group shrink-0">
                    <img
                      src={selectedProduct.imageUrl || selectedProduct.image}
                      alt={selectedProduct.productName}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 bg-slate-900/85 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                      <span>🏢 Floor {selectedProduct.floor || selectedProduct.rackId?.floor || 1}</span>
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 bg-emerald-600/90 backdrop-blur-md px-3 py-1 rounded-xl text-white text-xs sm:text-sm font-black shadow-md">
                      ₹{selectedProduct.price}
                    </div>
                  </div>
                )}

                {/* Product Title & Fallback Price */}
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug tracking-tight">
                    {selectedProduct.productName}
                  </h3>
                  {!(selectedProduct.imageUrl || selectedProduct.image) && (
                    <p className="text-xl sm:text-2xl font-black text-orange-600 italic mt-0.5">₹{selectedProduct.price}</p>
                  )}
                  {selectedProduct.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{selectedProduct.description}</p>
                  )}
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-2 text-left">
                  <div className="bg-slate-50 rounded-xl p-2.5 sm:p-3 border border-slate-100">
                    <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Category</p>
                    <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{selectedProduct.category}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5 sm:p-3 border border-slate-100">
                    <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Stock</p>
                    <p className={`text-xs sm:text-sm font-bold truncate ${selectedProduct.quantity < 5 ? 'text-rose-500' : 'text-slate-800'}`}>
                      {selectedProduct.quantity} units
                    </p>
                  </div>
                  <div className="col-span-2 bg-orange-50/70 rounded-xl p-2.5 sm:p-3 border border-orange-100/60 flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center shadow-sm shrink-0">
                      <MapPin size={15} className="text-orange-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[8px] sm:text-[9px] font-black text-orange-500 uppercase tracking-widest">Store Location</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                        Floor {selectedProduct.floor || getResolvedRack(selectedProduct)?.floor || 1} • {getResolvedRack(selectedProduct)?.rackName || 'Rack'} • Shelf {selectedProduct.shelfNumber || 1} • Col {selectedProduct.columnNumber || 1}
                      </p>
                    </div>
                  </div>
                  {selectedProduct.brand && (
                    <div className="bg-slate-50 rounded-xl p-2.5 sm:p-3 border border-slate-100">
                      <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Brand</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{selectedProduct.brand}</p>
                    </div>
                  )}
                  {selectedProduct.size && (
                    <div className="bg-slate-50 rounded-xl p-2.5 sm:p-3 border border-slate-100">
                      <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Size</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{selectedProduct.size}</p>
                    </div>
                  )}
                </div>

                {/* Frequently Paired Together */}
                {modalSuggestions.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 mb-2.5">
                      <Sparkles size={13} className="text-orange-500 animate-pulse" />
                      <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-800">
                        Frequently Paired Together
                      </p>
                    </div>
                    <div className="space-y-2 pr-1">
                      {modalSuggestions.map((sug) => {
                        const inRoute = shoppingList.some(p => p._id === sug._id);
                        return (
                          <div
                            key={sug._id}
                            onClick={() => handleProductClick(sug)}
                            className="flex items-center justify-between p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-orange-50/50 border border-orange-100/70 hover:bg-orange-100/70 transition-all cursor-pointer group active:scale-[0.98]"
                            title="Click to view this product"
                          >
                            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                              {sug.imageUrl || sug.image ? (
                                <img src={sug.imageUrl || sug.image} alt={sug.productName} className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl object-cover shrink-0 border border-orange-100" />
                              ) : (
                                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-white flex items-center justify-center shrink-0 border border-orange-100">
                                  <Package size={14} className="text-orange-400" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-black text-slate-900 truncate group-hover:text-orange-600 transition-colors">{sug.productName}</p>
                                <p className="text-[9px] font-bold text-orange-600 truncate">
                                  ₹{sug.price} • Floor {sug.floor || sug.rackId?.floor || 1} • {sug.rackId?.rackName || 'Rack'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleShoppingListItem(sug);
                                  toast({
                                    title: inRoute ? 'Removed from Route' : '✓ Added to Shortest Path Route',
                                    description: `${sug.productName}`
                                  });
                                }}
                                className={`px-2 py-1 rounded-lg text-[8px] sm:text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 ${
                                  inRoute
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95'
                                }`}
                              >
                                <Plus size={10} className={inRoute ? 'rotate-45' : ''} />
                                {inRoute ? 'In' : 'Route'}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToCart(sug);
                                }}
                                className="h-7 w-7 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center active:scale-95 shadow-sm"
                                title="Add to Cart"
                              >
                                <ShoppingCart size={11} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Primary Action Buttons — moved to sticky footer below */}
              </div>

              {/* Sticky Footer — Action Buttons (always visible, never scrolls off) */}
              <div className="shrink-0 px-4 sm:px-6 pt-3 pb-4 sm:pb-5 border-t border-slate-100 bg-white space-y-2">
                  <button
                    onClick={() => {
                      toggleShoppingListItem(selectedProduct);
                      toast({
                        title: shoppingList.some(p => p._id === selectedProduct._id) ? 'Removed from Route' : '✓ Added to Shortest Path Route',
                        description: `${selectedProduct.productName}`
                      });
                    }}
                    className="w-full h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[10px] sm:text-[11px] flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-sm"
                  >
                    <Route size={15} />
                    {shoppingList.some(p => p._id === selectedProduct._id) ? '✓ Added to Route' : '+ Add to Shortest Path Route'}
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToCart(selectedProduct)}
                      className="flex-1 h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] sm:text-[11px] flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-[0.98] shadow-sm"
                    >
                      <ShoppingCart size={15} /> Add to Cart
                    </button>
                    <button
                      onClick={() => handleAddToWishlist(selectedProduct)}
                      className="h-11 sm:h-12 w-11 sm:w-12 rounded-xl sm:rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 transition-all flex items-center justify-center active:scale-95 shrink-0"
                      title="Wishlist"
                    >
                      <Heart size={18} />
                    </button>
                  </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Smart Suggestion Drawer */}
      <AnimatePresence>
        {activeSuggestion && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-16 sm:bottom-24 left-1/2 -translate-x-1/2 z-[75] w-[94vw] max-w-xl bg-white/95 backdrop-blur-2xl border-2 border-orange-300 rounded-[2rem] shadow-2xl p-3 sm:p-5"
          >
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-orange-100">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm">
                  <Sparkles size={14} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Added {activeSuggestion.sourceProduct.productName}! Suggested Next:
                  </h4>
                  <p className="text-[9px] font-bold text-orange-600">
                    Frequently bought together — add to your route or cart
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveSuggestion(null)}
                className="h-7 w-7 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeSuggestion.items.slice(0, 4).map((sug: any) => {
                const inRoute = shoppingList.some(p => p._id === sug._id);
                return (
                  <div
                    key={sug._id}
                    onClick={() => {
                      handleProductClick(sug);
                      setActiveSuggestion(null);
                    }}
                    className="flex items-center justify-between p-2.5 bg-orange-50/50 hover:bg-orange-100/90 rounded-2xl border border-orange-100 transition-all cursor-pointer group active:scale-[0.98]"
                    title="Click to view product in store"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {sug.imageUrl ? (
                        <img src={sug.imageUrl} alt={sug.productName} className="h-10 w-10 rounded-xl object-cover shrink-0 border border-orange-100" />
                      ) : (
                        <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shrink-0 border border-orange-100">
                          <Package size={16} className="text-orange-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate group-hover:text-orange-600 transition-colors">{sug.productName}</p>
                        <p className="text-[10px] font-bold text-orange-600 mt-0.5">
                          ₹{sug.price} • Floor {sug.floor || sug.rackId?.floor || 1}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleShoppingListItem(sug);
                          toast({
                            title: inRoute ? 'Removed from Route' : '✓ Added to Shortest Path Route',
                            description: `${sug.productName}`
                          });
                        }}
                        className={`h-7 px-2 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-all ${
                          inRoute
                            ? 'bg-emerald-500 text-white shadow-sm'
                            : 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm active:scale-95'
                        }`}
                      >
                        <Plus size={10} className={inRoute ? 'rotate-45' : ''} />
                        {inRoute ? 'In' : 'Route'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(sug);
                        }}
                        className="h-7 w-7 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center active:scale-95 shadow-sm"
                        title="Add to Cart"
                      >
                        <ShoppingCart size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Shortest Route Button & Panel */}
      <div className="absolute bottom-3 right-2 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3 max-w-[92vw] sm:max-w-sm w-full pointer-events-none">
        {/* Route Drawer Panel */}
        <AnimatePresence>
          {showShoppingListPanel && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-[2rem] shadow-2xl p-3.5 sm:p-5 pointer-events-auto flex flex-col max-h-[75vh] overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
                    <Route size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Shortest Shopping Path</h3>
                    <p className="text-[10px] font-bold text-sky-600">
                      {totalRouteDistance > 0
                        ? `Total: ${totalRouteDistance.toFixed(1)} m • ~${Math.max(5, Math.round(totalRouteDistance / 1.2))}s walk`
                        : 'Entry Gate → Items → Exit Gate'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShoppingListPanel(false)}
                  className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Waypoint steps */}
              <div className="overflow-y-auto space-y-2.5 pr-1 flex-1">
                {/* Entry door */}
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800">
                  <div className="h-7 w-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 font-black text-xs">
                    🚪
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-black uppercase tracking-wider">Start: Entry Gate (Fl {selectedFloor})</p>
                    <p className="text-[9px] font-bold text-emerald-600">Enter store floor</p>
                  </div>
                </div>

                {/* Cross-floor searched product guide (when shoppingList is empty and product is on another floor) */}
                {optimizedRoute.length === 0 && crossFloorProduct && (
                  <>
                    <div
                      onClick={() => {
                        if (stairsTargetFloor) {
                          setSelectedFloor(stairsTargetFloor);
                          const r = getResolvedRack(crossFloorProduct);
                          if (r && orbitControlsRef.current) {
                            orbitControlsRef.current.target.set(r.positionX, 1.2, r.positionZ);
                            orbitControlsRef.current.update();
                          }
                        }
                      }}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 cursor-pointer hover:bg-sky-100 transition-colors"
                    >
                      <div className="h-7 w-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 font-black text-xs">
                        🪜
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase tracking-wider">Go to Stairs → Floor {stairsTargetFloor}</p>
                        <p className="text-[9px] font-bold text-sky-700">Tap to switch 3D view to Floor {stairsTargetFloor}</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                      <p className="text-[9px] font-black uppercase tracking-widest text-amber-700">
                        Floor {stairsTargetFloor} Route (From Stairs → Product → Exit)
                      </p>
                      <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-amber-100">
                        <span className="h-5 w-5 rounded-full bg-sky-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                          A
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black text-slate-900 truncate">{crossFloorProduct.productName}</p>
                          <p className="text-[10px] font-bold text-slate-500 truncate">
                            From Stairs • Fl {stairsTargetFloor} • {getResolvedRack(crossFloorProduct)?.rackName || 'Rack'} • Shelf {crossFloorProduct.shelfNumber || 1} • Col {crossFloorProduct.columnNumber || 1}
                          </p>
                        </div>
                      </div>
                      <p className="text-[10px] font-bold text-rose-600 pl-1">
                        🏁 Then proceed to {stairsTargetFloor === 2 ? 'Floor 1 Exit Door (via Stairs) or Floor 2 Exit' : 'Floor 1 Exit Door'}
                      </p>
                    </div>
                  </>
                )}

                {/* Optimized item stops */}
                {optimizedRoute.map((step, idx) => {
                  const isCompleted = completedItemIds.has(step.product._id);
                  const isCurrentTarget = idx === activeRouteStepIndex && !isCompleted;
                  const stepFloor = Number(step.product.floor || getResolvedRack(step.product)?.floor) || 1;
                  const prevFloor =
                    idx > 0
                      ? Number(optimizedRoute[idx - 1].product.floor || getResolvedRack(optimizedRoute[idx - 1].product)?.floor) || 1
                      : selectedFloor;
                  const showStairsTransition = stepFloor !== prevFloor;

                  return (
                    <React.Fragment key={`route-step-${step.product._id}`}>
                      {showStairsTransition && (
                        <div
                          onClick={() => setSelectedFloor(stepFloor)}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 cursor-pointer hover:bg-sky-100 transition-colors"
                        >
                          <div className="h-7 w-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 font-black text-xs">
                            🪜
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-black uppercase tracking-wider">Take Stairs → Floor {stepFloor}</p>
                            <p className="text-[9px] font-bold text-sky-700">From Stairs to {getResolvedRack(step.product)?.rackName || step.rackName}</p>
                          </div>
                        </div>
                      )}
                      <div
                        className={`flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-xl border transition-all cursor-pointer ${
                          isCompleted
                            ? 'bg-slate-50 border-slate-200 opacity-60'
                            : isCurrentTarget
                            ? 'bg-orange-50 border-orange-200 shadow-sm ring-2 ring-orange-400/30'
                            : 'bg-white border-slate-100 hover:bg-slate-50'
                        }`}
                        onClick={() => {
                          setActiveRouteStepIndex(idx);
                          setFoundProduct(step.product);
                          setSelectedProduct(step.product);
                          setClickedProductId(step.product._id);
                          setShowArrow(true);
                          if (stepFloor !== selectedFloor) {
                            setSelectedFloor(stepFloor);
                            toast({
                              title: `🏢 Switched to Floor ${stepFloor}`,
                              description: `${step.product.productName} is on Floor ${stepFloor}`
                            });
                          }
                          const targetRack = getResolvedRack(step.product);
                          if (targetRack && orbitControlsRef.current) {
                            orbitControlsRef.current.target.set(targetRack.positionX, 1.2, targetRack.positionZ);
                            orbitControlsRef.current.update();
                          }
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleItemCompleted(step.product._id);
                          }}
                          className={`h-6 w-6 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                            isCompleted ? 'bg-emerald-500 text-white' : 'border-2 border-slate-300 hover:border-orange-500'
                          }`}
                        >
                          {isCompleted && <Check size={14} strokeWidth={3} />}
                        </button>

                        {step.product.imageUrl || step.product.image ? (
                          <img
                            src={step.product.imageUrl || step.product.image}
                            alt={step.product.productName}
                            className="h-9 w-9 rounded-lg object-cover shrink-0 border border-slate-100 bg-white"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100">
                            <Package size={14} className="text-slate-400" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`h-5 w-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 ${
                              isCompleted
                                ? 'bg-emerald-500 text-white'
                                : isCurrentTarget
                                ? 'bg-orange-500 text-white'
                                : 'bg-sky-600 text-white'
                            }`}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <p className={`text-xs font-black truncate ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                              {step.product.productName}
                            </p>
                          </div>
                          <p className="text-[10px] font-bold text-slate-500 mt-0.5 truncate pl-6">
                            Fl {stepFloor} • {getResolvedRack(step.product)?.rackName || step.rackName} • Shelf {step.product.shelfNumber || 1} • Col {step.product.columnNumber || 1}
                          </p>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromShoppingList(step.product._id);
                          }}
                          className="p-1 text-slate-300 hover:text-rose-500 shrink-0"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </React.Fragment>
                  );
                })}

                {/* Exit door */}
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-800">
                  <div className="h-7 w-7 rounded-lg bg-rose-500 text-white flex items-center justify-center shrink-0 font-black text-xs">
                    🏁
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-black uppercase tracking-wider">
                      Finish: {selectedFloor === 2 ? 'Floor 2 Exit Gate' : 'Floor 1 Exit Gate'}
                    </p>
                    <p className="text-[9px] font-bold text-rose-600">
                      {selectedFloor === 2 ? 'Direct exit on Floor 2 (or Stairs to Floor 1)' : 'Proceed to checkout counter'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {completedItemIds.size} of {shoppingList.length} items collected
                </span>
                <button
                  onClick={() => {
                    setShoppingList([]);
                    setCompletedItemIds(new Set());
                    setShowShoppingListPanel(false);
                  }}
                  className="text-[10px] font-black text-rose-500 hover:underline uppercase tracking-widest"
                >
                  Clear Route
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Route Trigger Button */}
        <button
          onClick={() => setShowShoppingListPanel(!showShoppingListPanel)}
          className="pointer-events-auto flex items-center gap-2 sm:gap-3 px-3 py-2.5 sm:px-5 sm:py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-[9px] sm:text-xs uppercase tracking-widest shadow-2xl transition-all active:scale-95 border border-slate-700"
        >
          <Route size={18} className="text-orange-500 animate-pulse" />
          <span>Shortest Path Route ({shoppingList.length})</span>
          {shoppingList.length > 0 && (
            <span className="h-5 px-2 rounded-full bg-orange-500 text-white font-black text-[10px] flex items-center justify-center">
              {shoppingList.length}
            </span>
          )}
        </button>
      </div>

    </div>
  );
};

export default CustomerSearch;
