import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, QrCode, Upload, X, Store, ArrowRight, AlertCircle } from 'lucide-react';
import jsQR from 'jsqr';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface ScanShopQRModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Extracts the target shop name from a scanned QR payload.
 * Supports full URLs (/store-map/:shopName, /in-store/:shopName, ?shop=...),
 * JSON strings ({ shopName }), or plain shop names.
 */
function extractShopNameFromQR(rawText: string): string | null {
  const text = rawText.trim();
  if (!text) return null;

  // 1. JSON payload
  if (text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const name = parsed.shopName || parsed.shop || parsed.store;
      if (typeof name === 'string' && name.trim()) return name.trim();
    } catch {
      // fall through
    }
  }

  // 2. Full URL or relative path
  try {
    const url = text.startsWith('http://') || text.startsWith('https://')
      ? new URL(text)
      : new URL(text, window.location.origin);

    const queryShop = url.searchParams.get('shop') || url.searchParams.get('shopName');
    if (queryShop && queryShop.trim()) return decodeURIComponent(queryShop.trim());

    const match = url.pathname.match(/\/(?:store-map|in-store|shop)\/([^/?#]+)/i);
    if (match && match[1]) return decodeURIComponent(match[1].trim());
  } catch {
    // Not a URL, treat as plain shop name
  }

  // 3. Plain shop name (avoid raw URLs that didn't match)
  if (!text.includes('://') && !text.startsWith('/')) {
    return text;
  }
  return null;
}

const ScanShopQRModal: React.FC<ScanShopQRModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [availableShops, setAvailableShops] = useState<string[]>([]);
  const [verifying, setVerifying] = useState(false);

  const stopCamera = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const openSpecificShop = async (rawPayload: string) => {
    if (verifying) return;
    const shopName = extractShopNameFromQR(rawPayload);
    if (!shopName) {
      toast({
        variant: 'destructive',
        title: 'Invalid Shop QR',
        description: 'Could not find a shop name in this QR code.',
      });
      return;
    }

    setVerifying(true);
    try {
      await api.get(`/shop-config/public/${encodeURIComponent(shopName)}`);
      stopCamera();
      onClose();
      toast({
        title: `✓ Verified Shop: ${shopName}`,
        description: 'Opening 3D Store View...',
      });
      navigate(`/store-map/${encodeURIComponent(shopName)}`);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Shop QR Not Recognized',
        description: `"${shopName}" was not found. Please scan a valid Store QR code.`,
      });
    } finally {
      setVerifying(false);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera is not supported in this browser. Upload a QR image or select a shop below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);

      scanTimerRef.current = window.setInterval(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) return;

        const w = video.videoWidth;
        const h = video.videoHeight;
        if (!w || !h) return;

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(video, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const code = jsQR(imageData.data, w, h, { inversionAttempts: 'dontInvert' });
        if (code && code.data) {
          openSpecificShop(code.data);
        }
      }, 150);
    } catch {
      setCameraError('Camera access denied. Please allow camera permission, upload a QR image, or choose a shop below.');
      setCameraActive(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(imageData.data, img.width, img.height);
        if (code && code.data) {
          openSpecificShop(code.data);
        } else {
          toast({
            variant: 'destructive',
            title: 'QR Not Detected',
            description: 'Could not detect a valid QR code in this image.',
          });
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      return;
    }
    startCamera();
    api
      .get('/shop-config/public/shops/list')
      .then(({ data }) => {
        if (Array.isArray(data)) {
          setAvailableShops(data.filter((s) => typeof s === 'string' && s.trim() && s !== 'null'));
        }
      })
      .catch(() => {});

    return () => {
      stopCamera();
    };
  }, [open]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
          onClick={() => {
            stopCamera();
            onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[2rem] border border-slate-100 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <QrCode size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider">Scan Shop QR</h3>
                  <p className="text-[10px] font-bold text-orange-100">Point at a store QR code to open its 3D view</p>
                </div>
              </div>
              <button
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="h-8 w-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Camera Viewport */}
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center border border-slate-200">
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
                />
                <canvas ref={canvasRef} className="hidden" />

                {cameraActive && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-44 h-44 border-2 border-orange-400 rounded-2xl shadow-[0_0_0_9999px_rgba(15,23,42,0.45)] relative">
                      <motion.div
                        animate={{ y: [0, 160, 0] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-0.5 w-full bg-orange-400 shadow-[0_0_12px_#fb923c]"
                      />
                    </div>
                  </div>
                )}

                {!cameraActive && (
                  <div className="p-4 text-center text-slate-300 space-y-2">
                    <AlertCircle size={28} className="mx-auto text-orange-400" />
                    <p className="text-xs font-bold leading-relaxed">
                      {cameraError || 'Starting camera...'}
                    </p>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5"
                    >
                      <Camera size={12} /> Retry Camera
                    </button>
                  </div>
                )}
              </div>

              {/* Upload QR Image Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-11 rounded-xl border-2 border-dashed border-orange-200 bg-orange-50/60 hover:bg-orange-50 text-orange-600 font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <Upload size={15} /> Upload Store QR Image
              </button>

              {/* Manual QR Link / Shop Name Entry */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (manualInput.trim()) openSpecificShop(manualInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Paste QR link or enter shop name..."
                  className="flex-1 h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-orange-400"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1"
                >
                  Open <ArrowRight size={12} />
                </button>
              </form>

              {/* Quick Shop List */}
              {availableShops.length > 0 && (
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">
                    Or Jump Directly to a Store
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {availableShops.map((shop) => (
                      <button
                        key={shop}
                        type="button"
                        onClick={() => openSpecificShop(shop)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-600 border border-slate-200 hover:border-orange-200 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all"
                      >
                        <Store size={11} /> {shop}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ScanShopQRModal;
