import api from "../base/api";

import type { UploadResponse } from "./upload.types";

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file, file.name);

  const response = await api.post<UploadResponse>("/api/upload", formData);

  if (!response.data.imageUrl) {
    throw new Error("Image upload failed");
  }

  return response.data.imageUrl;
}

export async function uploadDocument(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("document", file, file.name);

  const response = await api.post<UploadResponse>("/api/upload/document", formData);

  if (!response.data.fileUrl) {
    throw new Error("Document upload failed");
  }

  return response.data.fileUrl;
}
