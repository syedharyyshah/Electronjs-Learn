import { createSlice } from "@reduxjs/toolkit";
import { logout } from "@/features/auth/authSlice";
import { loginUser, fetchProfile } from "@/features/auth/authApi";
import {
  fetchTasks,
  createTask,
  updateTaskApi,
  deleteTaskApi,
  toggleTaskStatusApi,
} from "./taskApi";
import type { Task, TaskStatus } from "@/types/task";

interface TasksState {
  tasks: Task[];
  userId: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: TasksState = {
  tasks: [],
  userId: null,
  loading: false,
  error: null,
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.tasks = [];
      state.userId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, (state) => {
        state.tasks = [];
        state.userId = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const userId = action.payload.user._id;
        if (userId) {
          state.userId = userId;
        }
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        const userId = action.payload._id;
        if (userId) {
          state.userId = userId;
        }
      })
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch tasks";
      })
      .addCase(createTask.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks.unshift(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to create task";
      })
      .addCase(updateTaskApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTaskApi.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex((task) => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(updateTaskApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update task";
      })
      .addCase(deleteTaskApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTaskApi.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = state.tasks.filter((task) => task.id !== action.payload);
      })
      .addCase(deleteTaskApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to delete task";
      })
      .addCase(toggleTaskStatusApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleTaskStatusApi.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.tasks.findIndex((task) => task.id === action.payload.id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(toggleTaskStatusApi.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to toggle task status";
      });
  },
});

export const { clearTasks } = taskSlice.actions;
export { fetchTasks, createTask, updateTaskApi, deleteTaskApi, toggleTaskStatusApi };

export const selectTasksByStatus = (tasks: Task[], filter: TaskStatus | "all"): Task[] => {
  if (filter === "all") {
    return tasks;
  }
  return tasks.filter((task) => task.status === filter);
};

export default taskSlice.reducer;
