'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/lib/supabase';
import {
  Sparkles,
  Upload,
  X,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  MessageCircle,
  Cpu,
  Download,
} from 'lucide-react';

type TryOnModalProps = {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product) => void;
  whatsappUrl: string;
};

type CloudflareModelOption = {
  id: string;
  label: string;
};

const CLOUDFLARE_MODELS: CloudflareModelOption[] = [
  {
    id: 'google/nano-banana-3',
    label: 'Google Nano Banana 3 (Multi-Image Edit)',
  },
  {
    id: 'black-forest-labs/flux-2-klein-4b',
    label: 'FLUX.2 Klein 4B (Fast)',
  },
  {
    id: '@cf/black-forest-labs/flux-2-klein-9b',
    label: 'FLUX.2 Klein 9B (Balanced)',
  },
  {
    id: 'black-forest-labs/flux-3.1-image',
    label: 'FLUX 3.1 Image',
  },
];

const MAX_DIMENSION = 1280;
const TARGET_MAX_BYTES = Math.floor(5.5 * 1024 * 1024); // Stay safely under 6 MB server cap

async function resizeImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    return file;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to decode image file.'));
    image.src = dataUrl;
  });

  const largestSide = Math.max(img.naturalWidth || 1, img.naturalHeight || 1);
  const scale = largestSide > MAX_DIMENSION ? MAX_DIMENSION / largestSide : 1;

  if (scale === 1 && file.size <= TARGET_MAX_BYTES) {
    return file;
  }

  const targetWidth = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
  const targetHeight = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return file;
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const qualities = [0.85, 0.72, 0.58];
  const baseName = file.name.replace(/\.[^/.]+$/, '') || 'photo';

  for (const quality of qualities) {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality);
    });

    if (!blob) continue;
    if (
      blob.size <= TARGET_MAX_BYTES ||
      quality === qualities[qualities.length - 1]
    ) {
      return new File([blob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
    }
  }

  return file;
}

function buildDownloadFilename(product: Product): string {
  const rawSlug = (product.sku || product.name || 'tryon')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `baxis-vastrawali-${rawSlug || 'tryon'}.png`;
}

export default function TryOnModal({
  product,
  onClose,
  onAddToBag,
  whatsappUrl,
}: TryOnModalProps) {
  const [selectedModel, setSelectedModel] = useState<string>(
    CLOUDFLARE_MODELS[0].id
  );
  const [resolution, setResolution] = useState<'1K' | '2K'>('1K');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string>('');
  const [aiResultUrl, setAiResultUrl] = useState<string>('');
  const [modelUsed, setModelUsed] = useState<string>('');
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Revoke temporary object URL when preview URL changes or unmounts
  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  // Reset session state whenever modal opens for a different product
  useEffect(() => {
    setSelectedFile(null);
    setLocalPreviewUrl('');
    setAiResultUrl('');
    setModelUsed('');
    setErrorMsg('');
    setPreparingPhoto(false);
    setGenerating(false);
    setDownloading(false);
  }, [product]);

  if (!product) return null;

  async function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    e.target.value = '';
    if (!rawFile) return;

    setErrorMsg('');
    setAiResultUrl('');
    setModelUsed('');
    setPreparingPhoto(true);

    try {
      const preparedFile = await resizeImageForUpload(rawFile);
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      setSelectedFile(preparedFile);
      setLocalPreviewUrl(URL.createObjectURL(preparedFile));
    } catch {
      setErrorMsg('Could not process that photo. Please try another JPG or PNG.');
    } finally {
      setPreparingPhoto(false);
    }
  }

  async function handleGenerateTryOn() {
    if (!selectedFile || !product || generating || preparingPhoto) return;
    setGenerating(true);
    setErrorMsg('');
    setModelUsed('');

    try {
      const formData = new FormData();
      formData.append('personImage', selectedFile);
      formData.append('productImageUrl', product.images[0] || '');
      formData.append('productName', product.name);
      formData.append('productCategory', product.category);
      formData.append('model', selectedModel);
      formData.append('resolution', resolution);

      const res = await fetch('/api/try-on', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Failed to generate virtual try-on.');
        return;
      }

      setAiResultUrl(json.resultDataUrl || '');
      setModelUsed(typeof json.modelUsed === 'string' ? json.modelUsed : '');
    } catch {
      setErrorMsg('Network error while connecting to AI Try-On.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleDownloadPreview() {
    if (!aiResultUrl || !product || downloading) return;
    setDownloading(true);
    setErrorMsg('');

    try {
      const response = await fetch(aiResultUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = buildDownloadFilename(product);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 1000);
    } catch {
      setErrorMsg('Could not download the preview image. Please try again.');
    } finally {
      setDownloading(false);
    }
  }

  function handleCloseAndWipe() {
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setSelectedFile(null);
    setLocalPreviewUrl('');
    setAiResultUrl('');
    setModelUsed('');
    setErrorMsg('');
    setDownloading(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={handleCloseAndWipe}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 p-5 sm:p-6 space-y-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              AI Virtual Try-On
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 mt-1">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseAndWipe}
            aria-label="Close Try-On"
            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zero-Storage Privacy Guarantee */}
        <div className="flex items-center gap-2 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            <strong>Session-Only Privacy:</strong> Your photo is resized in your
            browser, processed temporarily in memory, and never saved. Closing
            this window clears everything immediately.
          </span>
        </div>

        {/* Model & Resolution Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-stone-50 p-3 rounded-xl border border-stone-200">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase text-stone-500 mb-1">
              Cloudflare AI Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs sm:text-sm font-medium text-stone-800"
            >
              {CLOUDFLARE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-stone-500 mb-1">
              Resolution
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as '1K' | '2K')}
              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs sm:text-sm font-medium text-stone-800"
            >
              <option value="1K">1K (Fast)</option>
              <option value="2K">2K (Detailed)</option>
            </select>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {/* Selected Outfit */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase text-stone-500">
              Selected Outfit
            </p>
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
              <img
                src={product.images[0] || '/placeholder.png'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Shopper Photo / AI Result */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <p className="text-[11px] font-bold uppercase text-stone-500">
                {aiResultUrl ? 'AI Try-On Preview' : 'Your Photo'}
              </p>
              {aiResultUrl && modelUsed && (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-stone-700 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-full">
                  <Cpu className="w-3 h-3 text-amber-700 shrink-0" />
                  <span>{modelUsed}</span>
                </span>
              )}
            </div>
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-stone-100 border-2 border-dashed border-stone-300 flex flex-col items-center justify-center relative">
              {aiResultUrl ? (
                <img
                  src={aiResultUrl}
                  alt="AI Virtual Try-On Preview"
                  className="w-full h-full object-cover"
                />
              ) : localPreviewUrl ? (
                <img
                  src={localPreviewUrl}
                  alt="Uploaded preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-stone-200/60 transition">
                  <Upload className="w-7 h-7 text-amber-700 mb-2" />
                  <span className="text-xs font-semibold text-stone-800">
                    Upload Your Photo
                  </span>
                  <span className="text-[11px] text-stone-500 mt-1">
                    Front-facing photo works best (auto-resized under 6 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFilePick}
                    className="hidden"
                  />
                </label>
              )}

              {(preparingPhoto || generating) && (
                <div className="absolute inset-0 bg-stone-950/75 text-white flex flex-col items-center justify-center p-4 text-center">
                  <RefreshCw className="w-7 h-7 text-amber-400 animate-spin mb-2" />
                  <p className="text-xs font-semibold">
                    {preparingPhoto
                      ? 'Optimizing photo size...'
                      : 'Draping outfit with AI...'}
                  </p>
                  <p className="text-[11px] text-stone-300 mt-1">
                    {preparingPhoto
                      ? 'Keeping upload fast and lightweight'
                      : 'Usually takes 8–15 seconds'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{localPreviewUrl ? 'Change Photo' : 'Choose Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFilePick}
              className="hidden"
            />
          </label>

          <button
            type="button"
            disabled={!selectedFile || generating || preparingPhoto}
            onClick={handleGenerateTryOn}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {generating
                ? 'Generating Try-On...'
                : aiResultUrl
                  ? 'Regenerate Preview'
                  : 'Try Outfit on Me'}
            </span>
          </button>
        </div>

        {/* Post-Try-On Shopping & Download Actions */}
        {aiResultUrl && (
          <div className="space-y-2.5 pt-3 border-t border-stone-200">
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPreview}
              className="w-full inline-flex items-center justify-center gap-2 border border-stone-300 hover:bg-stone-100 disabled:opacity-50 text-stone-800 font-semibold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-700" />
              <span>
                {downloading ? 'Preparing Download...' : 'Download Preview'}
              </span>
            </button>

            {product.in_stock && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleCloseAndWipe();
                    onAddToBag(product);
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-semibold py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-400" />
                  <span>Add to Shopping Bag</span>
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl text-xs sm:text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}