import { enhanceImage } from '../../images/handlers/enhanceImage.ts';

/**
 * Enhances all images in a listing's photoUrls array
 * Returns a new array with enhanced image URLs
 */
export async function enhanceListingImages(photoUrls: string[]): Promise<string[]> {
    if (!photoUrls || photoUrls.length === 0) {
        return [];
    }

    const enhancedUrls: string[] = [];

    for (const photoUrl of photoUrls) {
        try {
            const enhancedUrl = await enhanceImage(photoUrl);
            enhancedUrls.push(enhancedUrl);
        } catch (error) {
            console.error(`Failed to enhance image ${photoUrl}:`, error);
            // Fallback to original image if enhancement fails
            enhancedUrls.push(photoUrl);
        }
    }

    return enhancedUrls;
}

