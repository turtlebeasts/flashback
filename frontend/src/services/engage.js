import { api } from "./api";

// ---------- Likes ----------
export async function getLikes(memoryId) {
  const { data } = await api.get(`/memories/${memoryId}/likes`);
  return data; // { likes, liked }
}

export async function toggleLike(memoryId) {
  const { data } = await api.post(`/memories/${memoryId}/like`);
  return data; // { liked, likes }
}

// ---------- Comments ----------
export async function listComments(memoryId, { page = 1, limit = 20 } = {}) {
  const { data } = await api.get(`/memories/${memoryId}/comments`, {
    params: { page, limit },
  });
  return data; // { page, limit, total, items }
}

export async function addComment(memoryId, body) {
  const { data } = await api.post(`/memories/${memoryId}/comments`, { body });
  return data;
}

export async function deleteComment(id) {
  const { data } = await api.delete(`/comments/${id}`);
  return data;
}
