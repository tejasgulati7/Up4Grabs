import { supabase } from '../../utils/supabase.ts';

const CLOUDINARY_CLOUD_NAME = Deno.env.get('CLOUDINARY_CLOUD_NAME');
if (!CLOUDINARY_CLOUD_NAME) {
    throw new Error('CLOUDINARY_CLOUD_NAME environment variable is required');
}
const CLOUDINARY_ENHANCE_TRANSFORM = Deno.env.get('CLOUDINARY_ENHANCE_TRANSFORM') || 'e_improve';

function inferExtFromTransform(transform: string): 'jpg' | 'png' | 'webp' {
    const t = transform.toLowerCase();
    if (t.includes('f_png')) return 'png';
    if (t.includes('f_webp')) return 'webp';
    return 'jpg';
}

async function sha256Hex(input: string): Promise<string> {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function getEnhancedImageIfCached(imageUrl: string): Promise<string | null> {
    const cacheHash = await sha256Hex(`${imageUrl}|${CLOUDINARY_ENHANCE_TRANSFORM}`);
    const extHint = inferExtFromTransform(CLOUDINARY_ENHANCE_TRANSFORM);
    const cachedPath = `enhanced/${cacheHash}.${extHint}`;

    const { data: urlData } = supabase
        .storage
        .from('listing-images')
        .getPublicUrl(cachedPath);
    const publicUrl = urlData?.publicUrl;
    if (!publicUrl) return null;

    try {
        const head = await fetch(publicUrl, { method: 'HEAD' });
        if (head.ok) return publicUrl;
    } catch { }
    return null;
}

export async function enhanceImage(imageUrl: string): Promise<string> {
    const encodedRemoteUrl = encodeURIComponent(imageUrl);
    const cloudinaryUrl = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch/${CLOUDINARY_ENHANCE_TRANSFORM}/${encodedRemoteUrl}`;

    const cacheHash = await sha256Hex(`${imageUrl}|${CLOUDINARY_ENHANCE_TRANSFORM}`);
    const extHint = inferExtFromTransform(CLOUDINARY_ENHANCE_TRANSFORM);
    const cachedPath = `enhanced/${cacheHash}.${extHint}`;
    try {
        const { data: existing, error: existingError } = await supabase
            .storage
            .from('listing-images')
            .download(cachedPath);
        if (!existingError && existing) {
            const { data: cachedUrl } = supabase
                .storage
                .from('listing-images')
                .getPublicUrl(cachedPath);
            if (cachedUrl?.publicUrl) {
                return cachedUrl.publicUrl;
            }
        }
    } catch { }

    const transformed = await fetch(cloudinaryUrl);
    if (!transformed.ok) {
        const errText = await transformed.text().catch(() => '');
        throw new Error(`Cloudinary fetch failed: ${transformed.status} ${transformed.statusText} ${errText}`);
    }

    const contentType = transformed.headers.get('content-type') || 'image/jpeg';
    const enhancedBuffer = await transformed.arrayBuffer();
    const fileName = cachedPath;

    const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('listing-images')
        .upload(fileName, enhancedBuffer, {
            contentType,
            upsert: false
        });

    if (uploadError) {
        throw new Error(`Failed to upload enhanced image: ${uploadError.message}`);
    }

    const { data: urlData } = supabase
        .storage
        .from('listing-images')
        .getPublicUrl(uploadData.path);

    if (!urlData?.publicUrl) {
        throw new Error('Failed to get public URL for enhanced image');
    }

    return urlData.publicUrl;
}

