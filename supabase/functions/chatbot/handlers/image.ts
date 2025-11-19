export async function fetchAndEncodeImage(imageUrl) {
  const response = await fetch(imageUrl);
  if (!response.ok) throw new Error("Failed to fetch image");
  const arrayBuffer = await response.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  const base64Data = btoa(uint8Array.reduce((data, byte)=>data + String.fromCharCode(byte), ""));
  const extension = imageUrl.split(".").pop()?.toLowerCase();
  const mimeTypes = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp"
  };
  const mimeType = mimeTypes[extension ?? ""] || "image/jpeg";
  return {
    mimeType,
    data: base64Data
  };
}
