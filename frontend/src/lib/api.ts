const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function request(path: string, opts?: RequestInit) {
  const res = await fetch(`${API}${path}`, opts);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || res.statusText);
  }
  return res.json();
}

export const api = {
  /* Assignments CRUD */

  getAssignments: () => request("/api/assignments"),

  getAssignment: (id: string) => request(`/api/assignments/${id}`),

  createAssignment: (data: Record<string, any>, file?: File) => {
    const fd = new FormData();
    if (file) fd.append("file", file);
    fd.append("data", JSON.stringify(data));
    return request("/api/assignments", { method: "POST", body: fd });
  },

  deleteAssignment: (id: string) =>
    request(`/api/assignments/${id}`, { method: "DELETE" }),

  regenerateAssignment: (id: string) =>
    request(`/api/assignments/${id}/regenerate`, { method: "POST" }),
};
