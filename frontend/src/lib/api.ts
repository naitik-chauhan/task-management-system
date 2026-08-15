const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  guestLogin: (name?: string) =>
    request<{ accessToken: string; user: any }>('/auth/guest', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  me: () => request<any>('/auth/me'),
  updateMe: (data: Record<string, any>) =>
    request<any>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),

  getTasks: (projectId?: string) =>
    request<any[]>(`/tasks${projectId ? `?projectId=${projectId}` : ''}`),
  getTask: (id: string) => request<any>(`/tasks/${id}`),
  createTask: (data: Record<string, any>) =>
    request<any>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: string, data: Record<string, any>) =>
    request<any>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteTask: (id: string) =>
    request<void>(`/tasks/${id}`, { method: 'DELETE' }),

  getProjects: () => request<any[]>('/projects'),
  createProject: (data: Record<string, any>) =>
    request<any>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: string, data: Record<string, any>) =>
    request<any>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteProject: (id: string) =>
    request<void>(`/projects/${id}`, { method: 'DELETE' }),

  getSubtasks: (taskId: string) => request<any[]>(`/tasks/${taskId}/subtasks`),
  createSubtask: (taskId: string, data: Record<string, any>) =>
    request<any>(`/tasks/${taskId}/subtasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateSubtask: (subtaskId: string, data: Record<string, any>) =>
    request<any>(`/tasks/subtasks/${subtaskId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteSubtask: (subtaskId: string) =>
    request<void>(`/tasks/subtasks/${subtaskId}`, { method: 'DELETE' }),

  getComments: (taskId: string) => request<any[]>(`/tasks/${taskId}/comments`),
  createComment: (taskId: string, content: string) =>
    request<any>(`/tasks/${taskId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};
