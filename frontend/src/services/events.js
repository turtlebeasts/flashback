import { api } from "./api";

export async function listEvents(memoryId) {
  const { data } = await api.get(`/memories/${memoryId}/events`);
  return data;
}

export async function createEvent(memoryId, { type, title, body, date, file }) {
  // TEXT -> JSON; IMAGE/VIDEO -> multipart
  if (type === "TEXT") {
    const { data } = await api.post(`/memories/${memoryId}/events`, {
      type,
      title,
      body,
      date,
    });
    return data;
  }
  const form = new FormData();
  form.append("type", type);
  form.append("title", title);
  form.append("date", date);
  if (file) form.append("file", file);
  const { data } = await api.post(`/memories/${memoryId}/events`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function updateEvent(id, payload) {
  const isMultipart = payload?.file != null;
  if (!isMultipart) {
    const { data } = await api.patch(`/events/${id}`, payload);
    return data;
  }
  const form = new FormData();
  if (payload.title) form.append("title", payload.title);
  if (payload.body) form.append("body", payload.body);
  if (payload.date) form.append("date", payload.date);
  if (payload.file) form.append("file", payload.file);
  const { data } = await api.patch(`/events/${id}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function deleteEvent(id) {
  const { data } = await api.delete(`/events/${id}`);
  return data;
}
