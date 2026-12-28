export async function fetchHealth() {
  const response = await fetch("/api/health");
  return response.json();
}

export async function fetchDocuments() {
  const response = await fetch("/api/documents");
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not load documents.");
  return result.files || [];
}

export async function uploadDocuments(files) {
  const form = new FormData();
  [...files].forEach((file) => form.append("files", file));
  const response = await fetch("/api/documents", { method: "POST", body: form });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      result.error || `Upload failed (HTTP ${response.status}). Check the server terminal.`
    );
  }
  return result;
}

export async function deleteDocument(name) {
  const response = await fetch(`/api/documents/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not delete document.");
  return result;
}

export async function fetchChats() {
  const response = await fetch("/api/chats");
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not load chats.");
  return result.chats || [];
}

export async function deleteChatById(id) {
  const response = await fetch(`/api/chats/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not delete chat.");
  return result;
}

export async function askQuestion(question, chatId) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, ...(chatId ? { chatId } : {}) }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not get an answer.");
  return result;
}
