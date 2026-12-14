module.exports=["[project]/app/api/try-on/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$track$2d$dynamic$2d$import$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/track-dynamic-import.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
;
const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB limit
const RATE_LIMIT_WINDOW_MS = 48 * 60 * 60 * 1000; // 48 hours
const MAX_REQUESTS_PER_WINDOW = 4; // Max 4 try-on generations per IP every 48 hours
const SUPPORTED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp'
]);
const ALLOWED_MODELS = new Set([
    'google/nano-banana-3',
    'black-forest-labs/flux-2-klein-4b',
    '@cf/black-forest-labs/flux-2-klein-9b',
    'black-forest-labs/flux-3.1-image'
]);
const ipRequestTimestamps = new Map();
function getClientIp(req) {
    const forwardedFor = req.headers.get('x-forwarded-for');
    if (forwardedFor) {
        const firstIp = forwardedFor.split(',')[0]?.trim();
        if (firstIp) return firstIp;
    }
    const realIp = req.headers.get('x-real-ip')?.trim();
    if (realIp) return realIp;
    return 'unknown';
}
function checkRateLimit(ip, now) {
    const windowStart = now - RATE_LIMIT_WINDOW_MS;
    const recentTimestamps = (ipRequestTimestamps.get(ip) || []).filter((ts)=>ts > windowStart);
    if (recentTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
        const oldestInWindow = recentTimestamps[0];
        const retryAfterMs = Math.max(1000, oldestInWindow + RATE_LIMIT_WINDOW_MS - now);
        const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);
        const retryAfterHours = Math.max(1, Math.ceil(retryAfterSeconds / 3600));
        ipRequestTimestamps.set(ip, recentTimestamps);
        return {
            allowed: false,
            retryAfterSeconds,
            retryAfterHours
        };
    }
    recentTimestamps.push(now);
    ipRequestTimestamps.set(ip, recentTimestamps);
    if (ipRequestTimestamps.size > 1000) {
        for (const [key, timestamps] of ipRequestTimestamps.entries()){
            const valid = timestamps.filter((ts)=>ts > windowStart);
            if (valid.length === 0) {
                ipRequestTimestamps.delete(key);
            } else {
                ipRequestTimestamps.set(key, valid);
            }
        }
    }
    return {
        allowed: true,
        retryAfterSeconds: 0,
        retryAfterHours: 0
    };
}
function normalizeMimeType(rawMime, urlOrName) {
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
function extensionForMime(mime) {
    if (mime === 'image/png') return 'png';
    if (mime === 'image/webp') return 'webp';
    return 'jpg';
}
async function convertAvifBufferToJpegInMemory(avifBuffer) {
    try {
        const sharpModule = await /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$track$2d$dynamic$2d$import$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["trackDynamicImport"])(__turbopack_context__.A("[externals]/sharp [external] (sharp, esm_import, [project]/node_modules/sharp, async loader)"));
        const sharpFn = sharpModule.default;
        const jpegBuf = await sharpFn(Buffer.from(avifBuffer)).jpeg({
            quality: 88
        }).toBuffer();
        const arrayBuffer = jpegBuf.buffer.slice(jpegBuf.byteOffset, jpegBuf.byteOffset + jpegBuf.byteLength);
        return {
            bytes: arrayBuffer,
            mimeType: 'image/jpeg'
        };
    } catch  {
        return null;
    }
}
function getCandidateModels(requestedModel) {
    const cleanedRequested = requestedModel.trim();
    const envConfigured = (process.env.CLOUDFLARE_TRYON_MODEL || '').trim();
    const defaults = [
        'google/nano-banana-3',
        'black-forest-labs/flux-2-klein-4b',
        '@cf/black-forest-labs/flux-2-klein-9b',
        'black-forest-labs/flux-3.1-image'
    ];
    const primary = (ALLOWED_MODELS.has(cleanedRequested) ? cleanedRequested : '') || (ALLOWED_MODELS.has(envConfigured) ? envConfigured : '') || defaults[0];
    return [
        primary,
        ...defaults.filter((m)=>m !== primary)
    ];
}
async function extractCloudflareImageDataUrl(cfRes) {
    const contentType = (cfRes.headers.get('content-type') || '').toLowerCase();
    if (contentType.startsWith('image/')) {
        const arrayBuf = await cfRes.arrayBuffer();
        const base64 = Buffer.from(arrayBuf).toString('base64');
        return `data:${contentType.split(';')[0]};base64,${base64}`;
    }
    const json = await cfRes.json().catch(()=>null);
    const rawImage = json?.result?.image || json?.image || json?.result?.b64_json || '';
    if (typeof rawImage === 'string' && rawImage.length > 0) {
        if (rawImage.startsWith('data:image/') || rawImage.startsWith('http://') || rawImage.startsWith('https://')) {
            return rawImage;
        }
        return `data:image/png;base64,${rawImage}`;
    }
    return '';
}
async function POST(req) {
    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, Date.now());
    if (!rateCheck.allowed) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: `You have reached the AI Try-On limit of ${MAX_REQUESTS_PER_WINDOW} generations per 48 hours. Please try again in about ${rateCheck.retryAfterHours} hour(s).`,
            retryAfterSeconds: rateCheck.retryAfterSeconds,
            retryAfterHours: rateCheck.retryAfterHours
        }, {
            status: 429,
            headers: {
                'Retry-After': String(rateCheck.retryAfterSeconds)
            }
        });
    }
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    if (!accountId || !apiToken) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Cloudflare AI is not configured yet (missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN).'
        }, {
            status: 500
        });
    }
    try {
        const formData = await req.formData();
        const personFile = formData.get('personImage');
        const productImageUrl = String(formData.get('productImageUrl') || '').trim();
        const productName = String(formData.get('productName') || 'outfit').trim();
        const productCategory = String(formData.get('productCategory') || '').trim();
        const productDescription = String(formData.get('productDescription') || '').trim();
        const requestedModel = String(formData.get('model') || '').trim();
        const requestedResolution = String(formData.get('resolution') || '1K').trim().toUpperCase();
        const resolution = requestedResolution === '2K' ? '2K' : '1K';
        if (!(personFile instanceof File)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Please upload a clear photo of yourself.'
            }, {
                status: 400
            });
        }
        const normalizedPersonMime = normalizeMimeType(personFile.type, personFile.name);
        if (!SUPPORTED_IMAGE_TYPES.has(normalizedPersonMime)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Unsupported photo format. Please upload a JPEG, PNG, or WebP image.'
            }, {
                status: 400
            });
        }
        if (personFile.size > MAX_FILE_BYTES) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Please upload an image smaller than 6 MB.'
            }, {
                status: 400
            });
        }
        if (!productImageUrl.startsWith('http')) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Missing valid product image.'
            }, {
                status: 400
            });
        }
        // Read shopper photo into RAM only (never written to disk or Supabase)
        const personBytes = await personFile.arrayBuffer();
        const personBase64 = Buffer.from(personBytes).toString('base64');
        const personDataUrl = `data:${normalizedPersonMime};base64,${personBase64}`;
        const personExt = extensionForMime(normalizedPersonMime);
        // Fetch outfit image into RAM
        const outfitRes = await fetch(productImageUrl);
        if (!outfitRes.ok) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Unable to load the selected outfit image.'
            }, {
                status: 400
            });
        }
        const rawOutfitMime = outfitRes.headers.get('content-type') || '';
        let normalizedOutfitMime = normalizeMimeType(rawOutfitMime, productImageUrl);
        let outfitBytes = await outfitRes.arrayBuffer();
        // Automatically convert AVIF product images to JPEG in RAM
        if (normalizedOutfitMime === 'image/avif') {
            const converted = await convertAvifBufferToJpegInMemory(outfitBytes);
            if (converted) {
                outfitBytes = converted.bytes;
                normalizedOutfitMime = converted.mimeType;
            }
        }
        if (!SUPPORTED_IMAGE_TYPES.has(normalizedOutfitMime)) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: `This outfit image uses an unsupported format (${normalizedOutfitMime || 'unknown'}). Please re-upload the product photo as JPG, PNG, or WebP.`
            }, {
                status: 400
            });
        }
        const outfitExt = extensionForMime(normalizedOutfitMime);
        const outfitDetails = [
            productName,
            productCategory ? `(${productCategory})` : '',
            productDescription ? `- ${productDescription.slice(0, 180)}` : ''
        ].filter(Boolean).join(' ');
        const prompt = [
            `STRICT VIRTUAL TRY-ON PHOTO EDIT for Baxi's Vastrawali.`,
            `Image 1 is the customer photo (base image). Image 2 is the exact boutique garment to wear: ${outfitDetails}.`,
            `TASK: Dress the person in Image 1 with the exact garment from Image 2.`,
            `DO NOT CHANGE THE POSE: Keep the exact head angle, body posture, arm/hand positions, framing, and camera perspective from Image 1.`,
            `DO NOT CHANGE THE BACKGROUND: Keep the exact original background, walls, objects, and ambient lighting from Image 1 untouched—do not add or invent any new background.`,
            `DO NOT CHANGE THE IDENTITY: Preserve the person's exact face, facial features, skin tone, hair, and expression from Image 1.`,
            `EXACT GARMENT & COLOR MATCH: Copy the exact garment color, shade, pattern, print, embroidery, neckline, sleeves, and drape from Image 2 without shifting hues, brightness, or fabric design. Realistic natural clothing folds only.`
        ].join(' ');
        const modelsToTry = getCandidateModels(requestedModel);
        let lastErrorMessage = 'Cloudflare AI try-on generation failed.';
        let lastStatus = 502;
        for (const modelId of modelsToTry){
            const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${modelId}`;
            let cfRes;
            if (modelId === 'google/nano-banana-3') {
                cfRes = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${apiToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        prompt,
                        image_input: [
                            personDataUrl,
                            productImageUrl
                        ],
                        aspect_ratio: '3:4',
                        resolution,
                        output_format: 'png'
                    })
                });
            } else if (modelId === 'black-forest-labs/flux-3.1-image') {
                cfRes = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${apiToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        prompt,
                        images: [
                            personDataUrl,
                            productImageUrl
                        ],
                        aspect_ratio: '3:4',
                        resolution
                    })
                });
            } else {
                const multipart = new FormData();
                multipart.append('prompt', prompt);
                multipart.append('width', resolution === '2K' ? '1024' : '768');
                multipart.append('height', resolution === '2K' ? '1365' : '1024');
                multipart.append('input_image_0', new Blob([
                    personBytes
                ], {
                    type: normalizedPersonMime
                }), `customer.${personExt}`);
                multipart.append('input_image_1', new Blob([
                    outfitBytes
                ], {
                    type: normalizedOutfitMime
                }), `outfit.${outfitExt}`);
                cfRes = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${apiToken}`
                    },
                    body: multipart
                });
            }
            if (!cfRes.ok) {
                const errJson = await cfRes.json().catch(()=>null);
                lastErrorMessage = errJson?.errors?.[0]?.message || errJson?.message || `Cloudflare AI failed for model "${modelId}".`;
                lastStatus = cfRes.status;
                continue;
            }
            const resultDataUrl = await extractCloudflareImageDataUrl(cfRes);
            if (resultDataUrl) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    modelUsed: modelId,
                    resultDataUrl
                });
            }
            lastErrorMessage = `Model "${modelId}" returned no image data.`;
            lastStatus = 422;
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: lastErrorMessage
        }, {
            status: lastStatus
        });
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Unexpected error while generating virtual try-on.'
        }, {
            status: 500
        });
    }
}
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/module-loading/track-module-loading.external.js [external] (next/dist/server/app-render/module-loading/track-module-loading.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/module-loading/track-module-loading.external.js", () => require("next/dist/server/app-render/module-loading/track-module-loading.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__162tu1040riqs._.js.map