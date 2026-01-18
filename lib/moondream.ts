export interface MoondreamResponse {
    caption: string;
}

// Use 127.0.0.1 to avoid potential localhost resolution issues (IPv4 vs IPv6)
export const MOONDREAM_API_URL = "http://127.0.0.1:2020/v1";

export async function generateLocalDescription(imageUrl: string): Promise<string> {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

        const response = await fetch(`${MOONDREAM_API_URL}/caption`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                image_url: imageUrl,
                length: "normal", // or "short", "long"
            }),
            signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Moondream API error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.caption;
    } catch (error) {
        console.error("Error generating description locally:", error);
        throw error;
    }
}

export async function checkLocalServiceStatus(): Promise<boolean> {
    try {
        // Moondream usually has a lightweight endpoint, or we can check header
        // Since there isn't a dedicated health endpoint documented, we'll try a simple info request or assume running if connection refused isn't thrown immediately on a HEAD request to root, 
        // however the /v1/caption is the main usage. 
        // Let's try to fetch models as a health check
        const response = await fetch(`${MOONDREAM_API_URL}/models`); // Assuming this endpoint exists based on CLI 'models' command implies some introspection
        return response.ok;
    } catch (error) {
        return false;
    }
}
