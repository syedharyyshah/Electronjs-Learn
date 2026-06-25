import { createAsyncThunk } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";
import api from "@/services/axios";
import type { Task } from "@/types/task";

interface TaskApiResponse {
  success: boolean;
  message: string;
  data: {
    task?: Task;
    tasks?: Task[];
  };
}

interface TaskFormData {
  title: string;
  description: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate: string;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

const normalizeTask = (task: Record<string, unknown>): Task => {
  return {
    id: (task._id as string) || (task.id as string),
    title: task.title as string,
    description: task.description as string,
    status: task.status as "todo" | "in-progress" | "done",
    priority: task.priority as "low" | "medium" | "high",
    dueDate: task.dueDate as string,
    createdAt: task.createdAt as string,
  };
};

export const fetchTasks = createAsyncThunk<Task[], void, { rejectValue: string }>(
  "tasks/fetchTasks",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<TaskApiResponse>("/tasks");
      const tasks = response.data.data.tasks || [];
      return tasks.map(normalizeTask);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch tasks"));
    }
  }
);

export const createTask = createAsyncThunk<Task, TaskFormData, { rejectValue: string }>(
  "tasks/createTask",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post<TaskApiResponse>("/tasks", data);
      const task = response.data.data.task;
      if (!task) {
        throw new Error("No task returned from server");
      }
      return normalizeTask(task);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to create task"));
    }
  }
);

export const updateTaskApi = createAsyncThunk<Task, Task, { rejectValue: string }>(
  "tasks/updateTask",
  async (task, { rejectWithValue }) => {
    try {
      const { id, ...taskData } = task;
      const response = await api.put<TaskApiResponse>(`/tasks/${id}`, taskData);
      const updatedTask = response.data.data.task;
      if (!updatedTask) {
        throw new Error("No task returned from server");
      }
      return normalizeTask(updatedTask);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to update task"));
    }
  }
);

export const deleteTaskApi = createAsyncThunk<string, string, { rejectValue: string }>(
  "tasks/deleteTask",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/tasks/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to delete task"));
    }
  }
);

export const toggleTaskStatusApi = createAsyncThunk<Task, string, { rejectValue: string }>(
  "tasks/toggleTaskStatus",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.patch<TaskApiResponse>(`/tasks/${id}/toggle`);
      const task = response.data.data.task;
      if (!task) {
        throw new Error("No task returned from server");
      }
      return normalizeTask(task);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to toggle task status"));
    }
  }
);
