import { api } from "./api";

export async function listPublicMemories({ page = 1, limit = 12 } = {}) {
  const { data } = await api.get("/public/memories", {
    params: { page, limit },
  });
  return data; // { page, limit, total, items: [...] }
}

export async function getPublicMemory(id) {
  const { data } = await api.get(`/public/memories/${id}`);
  return data; // includes events + counts + owner
}

export async function getPublicUser(id) {
  const { data } = await api.get(`/public/users/${id}`);
  return data;
}

export async function searchPublicMemories(q, limit = 5) {
  const { data } = await api.get("/public/memories", { params: { q, limit } });
  return data.items; // only need items for dropdown
}
