// Uploads directly from the browser to Cloudinary using an UNSIGNED upload
// preset, so we never need to expose the Cloudinary API secret or run our
// own upload API route. Configure the preset in the Cloudinary dashboard
// under Settings -> Upload -> Upload presets (set signing mode to "Unsigned").
export async function uploadImage(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !preset) {
    throw new Error("Cloudinary is not configured. Check your .env file.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", preset);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Image upload failed. Check your Cloudinary preset/cloud name.");
  }

  const data = await res.json();
  return data.secure_url as string;
}
