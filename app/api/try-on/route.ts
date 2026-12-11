import { NextRequest, NextResponse } from 'next/server';

const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB limit
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5; // Max 5 try-on requests per IP every 10 minutes

const SUPPORTED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ipRequestTimestamps = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'unknown';
}

function checkRateLimit(
  ip: string,
  now: number
): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recentTimestamps = (ipRequestTimestamps.get(ip) || []).filter(
    (ts) => ts > windowStart
  );

  if (recentTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldestInWindow = recentTimestamps[0];
    const retryAfterMs = Math.max(
      1000,
      oldestInWindow + RATE_LIMIT_WINDOW_MS - now
    );
    ipRequestTimestamps.set(ip, recentTimestamps);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recentTimestamps.push(now);
  ipRequestTimestamps.set(ip, recentTimestamps);

  // Periodically prune stale IP entries so the Map stays bounded
  if (ipRequestTimestamps.size > 500) {
    for (const [key, timestamps] of ipRequestTimestamps.entries()) {
      const valid = timestamps.filter((ts) => ts > windowStart);
      if (valid.length === 0) {
        ipRequestTimestamps.delete(key);
      } else {
        ipRequestTimestamps.set(key, valid);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

function normalizeMimeType(rawMime: string, urlOrName: string): string {
  const cleaned = rawMime.split(';')[0]?.trim().toLowerCase() || '';
  if (cleaned === 'image/jpg') return 'image/jpeg';
  if (SUPPORTED_IMAGE_TYPES.has(cleaned)) return cleaned;

  const cleanPath = urlOrName.split('?')[0].toLowerCase();
  if (cleanPath.endsWith('.png')) return 'image/png';
  if (cleanPath.endsWith('.webp')) return 'image/webp';
  if (cleanPath.endsWith('.jpg') || cleanPath.endsWith('.jpeg')) {
    return 'image/jpeg';
  }
  if (cleanPath.endsWith('.avif')) return 'image/avif';

  return cleaned;
}

function extensionForMime(mime: string): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

function getCandidateModels(): string[] {
  const configured = (process.env.OPENAI_TRYON_MODEL || '').trim();
  const defaults = [
    'gpt-image-1.5',
    'gpt-image-1-mini',
    'gpt-image-2.5-flare',
  ];

  if (!configured) return defaults;
  return [configured, ...defaults.filter((m) => m !== configured)];
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateCheck = checkRateLimit(clientIp, Date.now());

  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: `You have reached the AI Try-On limit (${MAX_REQUESTS_PER_WINDOW} previews per 10 minutes). Please wait ${rateCheck.retryAfterSeconds} seconds and try again.`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateCheck.retryAfterSeconds),
        },
      }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Virtual try-on is not configured on the server yet.' },
      { status: 500 }
    );
  }

  try {
    const formData = await req.formData();
    const personFile = formData.get('personImage');
    const productImageUrl = String(formData.get('productImageUrl') || '').trim();
    const productName = String(formData.get('productName') || 'outfit').trim();
    const productCategory = String(formData.get('productCategory') || '').trim();

    if (!(personFile instanceof File)) {
      return NextResponse.json(
        { error: 'Please upload a clear photo of yourself.' },
        { status: 400 }
      );
    }

    const normalizedPersonMime = normalizeMimeType(
      personFile.type,
      personFile.name
    );
    if (!SUPPORTED_IMAGE_TYPES.has(normalizedPersonMime)) {
      return NextResponse.json(
        {
          error:
            'Unsupported photo format. Please upload a JPEG, PNG, or WebP image.',
        },
        { status: 400 }
      );
    }

    if (personFile.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'Please upload an image smaller than 6 MB.' },
        { status: 400 }
      );
    }

    if (!productImageUrl.startsWith('http')) {
      return NextResponse.json(
        { error: 'Missing valid product image.' },
        { status: 400 }
      );
    }

    // Read shopper photo into RAM only (never written to disk or Supabase)
    const personBytes = await personFile.arrayBuffer();
    const personBlob = new Blob([personBytes], { type: normalizedPersonMime });
    const personExt = extensionForMime(normalizedPersonMime);

    // Fetch outfit image into RAM and validate supported format
    const outfitRes = await fetch(productImageUrl);
    if (!outfitRes.ok) {
      return NextResponse.json(
        { error: 'Unable to load the selected outfit image.' },
        { status: 400 }
      );
    }

    const rawOutfitMime = outfitRes.headers.get('content-type') || '';
    const normalizedOutfitMime = normalizeMimeType(
      rawOutfitMime,
      productImageUrl
    );

    if (!SUPPORTED_IMAGE_TYPES.has(normalizedOutfitMime)) {
      return NextResponse.json(
        {
          error: `This outfit image uses an unsupported format (${normalizedOutfitMime || 'unknown'}). Please re-upload the product photo as JPG, PNG, or WebP.`,
        },
        { status: 400 }
      );
    }

    const outfitBytes = await outfitRes.arrayBuffer();
    const outfitBlob = new Blob([outfitBytes], { type: normalizedOutfitMime });
    const outfitExt = extensionForMime(normalizedOutfitMime);

    const prompt = [
      `Virtual fashion try-on for Baxi's Vastrawali boutique.`,
      `The first image is the customer. The second image is the garment (${productName}${productCategory ? `, ${productCategory}` : ''}).`,
      `Edit the first image so the customer is realistically wearing the outfit shown in the second image.`,
      `Keep the customer's face, identity, hair, skin tone, pose, and background consistent with the first image, while naturally matching the fabric color, texture, embroidery, and drape of the outfit from the second image.`,
    ].join(' ');

    const modelsToTry = getCandidateModels();
    let lastErrorMessage = 'AI try-on generation failed.';
    let lastStatus = 502;

    for (const modelId of modelsToTry) {
      const openaiForm = new FormData();
      openaiForm.append('model', modelId);
      openaiForm.append('prompt', prompt);
      // Pass both reference images in memory; primary image first
      openaiForm.append('image[]', personBlob, `customer.${personExt}`);
      openaiForm.append('image[]', outfitBlob, `outfit.${outfitExt}`);
      openaiForm.append('size', '1024x1536');
      openaiForm.append('quality', 'medium');
      openaiForm.append('output_format', 'png');

      if (modelId === 'gpt-image-1.5') {
        openaiForm.append('input_fidelity', 'high');
      }

      const openaiRes = await fetch('https://api.openai.com/v1/images/edits', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: openaiForm,
      });

      const openaiJson = await openaiRes.json();

      if (!openaiRes.ok) {
        lastErrorMessage =
          openaiJson?.error?.message ||
          `OpenAI image edit failed with model "${modelId}".`;
        lastStatus = openaiRes.status;
        continue;
      }

      const b64 = openaiJson?.data?.[0]?.b64_json;
      if (b64) {
        // Return temporary base64 data URL directly; nothing is saved on server or DB
        return NextResponse.json({
          modelUsed: modelId,
          resultDataUrl: `data:image/png;base64,${b64}`,
        });
      }

      lastErrorMessage =
        'No preview image was returned. Try a clearer front-facing photo.';
      lastStatus = 422;
    }

    return NextResponse.json({ error: lastErrorMessage }, { status: lastStatus });
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error while generating virtual try-on.' },
      { status: 500 }
    );
  }
}