export type TaskStatus = 'Backlog' | 'To Do' | 'Doing' | 'Completed' | 'On Hold';
export type TaskPriority = 'No Priority' | 'Low' | 'Medium' | 'High' | 'Urgent';
export type Theme = 'light' | 'dark';
export type ColorMode = 'amber' | 'blue' | 'pink' | 'rose' | 'emerald' | 'black';

export interface User {
  id: string;
  fullName: string;
  email: string | null;
  title: string | null;
  username: string | null;
  isGuest: boolean;
  theme: Theme;
  colorMode: ColorMode;
  avatarColor: string;
  createdAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  priority: TaskPriority;
  dueDate: string | null;
  done: boolean;
  taskId: string;
  assigneeId: string | null;
  assignee: User | null;
  createdAt: string;
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  authorId: string | null;
  author: User | null;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  labels: string[];
  assigneeId: string | null;
  assignee: User | null;
  projectId: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  priority: TaskPriority;
  leadId: string | null;
  lead: User | null;
  dueDate: string | null;
  createdAt: string;
}
