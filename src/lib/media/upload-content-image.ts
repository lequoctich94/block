type UploadResponse = {
  error?: string;
  data?: { url: string };
};

export async function uploadContentImage(
  file: File,
  alt?: string,
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('alt', alt?.trim() || file.name);

  const res = await fetch('/api/admin/media/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const json = (await res.json()) as UploadResponse;
  if (!res.ok || !json.data?.url) {
    throw new Error(json.error ?? 'Image upload failed');
  }

  return json.data.url;
}
