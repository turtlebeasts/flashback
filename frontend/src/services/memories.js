import { api } from "./api";

export async function listMemories() {
  const { data } = await api.get("/memories");
  return data; // includes eventsCount, likesCount, commentsCount
}
export async function createMemory({
  title,
  description,
  visibility = "PRIVATE",
}) {
  const { data } = await api.post("/memories", {
    title,
    description,
    visibility,
  });
  return data;
}
export async function getMemory(id) {
  const { data } = await api.get(`/memories/${id}`);
  return data; // includes events[], counts, liked
}
export async function updateMemory(id, patch) {
  const { data } = await api.patch(`/memories/${id}`, patch);
  return data;
}
export async function deleteMemory(id) {
  const { data } = await api.delete(`/memories/${id}`);
  return data;
}
