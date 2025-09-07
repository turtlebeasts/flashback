import { api } from "./api";

export async function getMe() {
  const { data } = await api.get("/profile/me");
  return data;
}

export async function uploadAvatar(file, onProgress) {
  const form = new FormData();
  form.append("avatar", file);

  const { data } = await api.post("/profile/avatar", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress) {
        const percent = Math.round((e.loaded * 100) / e.total);
        onProgress(percent);
      }
    },
  });
  return data;
}
