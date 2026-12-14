const API_URL = `${(import.meta as ImportMeta & { env: { VITE_API_URL: string } }).env.VITE_API_URL}/tasks`;
import type { Task, ApiResponse } from "../types/task";

export const getTasks = async (): Promise<Task[]> => {
  const response = await fetch(API_URL);

  // export interface ApiResponse<Task[]> {
  //   success: boolean;
  //   message?: string;
  //   data?: Task[];
  // }

  const result: ApiResponse<Task[]> = await response.json();
  if (!response.ok) throw new Error(result.message || "Could not fetch tasks");
  return result.data!;
};

export const createTask = async (title: string): Promise<Task> => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const result: ApiResponse<Task> = await response.json();
  if (!response.ok) throw new Error(result.message || "Could not create task");
  return result.data!;
};

export const updateTask = async (
  id: string,
  completed: boolean,
): Promise<Task> => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  const result: ApiResponse<Task> = await response.json();
  if (!response.ok) throw new Error(result.message || "Could not update task");
  return result.data!;
};

export const deleteTask = async (id: string): Promise<ApiResponse<void>> => {
  const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  const result: ApiResponse<void> = await response.json();
  if (!response.ok) throw new Error(result.message || "Could not delete task");
  return result!;
};
