import { api } from "./api";

async function uploadFile(endpoint, file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post(endpoint, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function uploadThumbnail(file) {
  return uploadFile("/uploads/thumbnail", file);
}

export async function uploadPdf(file) {
  return uploadFile("/uploads/pdf", file);
}

export async function uploadPpt(file) {
  return uploadFile("/uploads/ppt", file);
}

export async function uploadVideo(file) {
  return uploadFile("/uploads/video", file);
}
