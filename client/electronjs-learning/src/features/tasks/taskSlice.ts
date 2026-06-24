import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { logout } from "@/features/auth/authSlice";
import { loginUser, fetchProfile } from "@/features/auth/authApi";
import type { Task, TaskStatus } from "@/types/task";

interface TasksState {
  tasks: Task[];
  userId: string | null;
}

const initialState: TasksState = {
  tasks: [],
  userId: null,
};

const getStorageKey = (userId: string): string => `tasks_${userId}`;

const loadTasksFromStorage = (userId: string): Task[] => {
  try {
    const stored = localStorage.getItem(getStorageKey(userId));
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored) as Task[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveTasksToStorage = (userId: string, tasks: Task[]): void => {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(tasks));
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    loadTasksForUser: (state, action: PayloadAction<string>) => {
      state.userId = action.payload;
      state.tasks = loadTasksFromStorage(action.payload);
    },
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.unshift(action.payload);
      if (state.userId) {
        saveTasksToStorage(state.userId, state.tasks);
      }
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.tasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
        if (state.userId) {
          saveTasksToStorage(state.userId, state.tasks);
        }
      }
    },
    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
      if (state.userId) {
        saveTasksToStorage(state.userId, state.tasks);
      }
    },
    toggleTaskStatus: (state, action: PayloadAction<string>) => {
      const task = state.tasks.find((item) => item.id === action.payload);
      if (!task) {
        return;
      }
      task.status = task.status === "done" ? "todo" : "done";
      if (state.userId) {
        saveTasksToStorage(state.userId, state.tasks);
      }
    },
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
          state.tasks = loadTasksFromStorage(userId);
        }
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        const userId = action.payload._id;
        if (userId) {
          state.userId = userId;
          state.tasks = loadTasksFromStorage(userId);
        }
      });
  },
});

export const { loadTasksForUser, addTask, updateTask, deleteTask, toggleTaskStatus, clearTasks } =
  taskSlice.actions;

export const selectTasksByStatus = (tasks: Task[], filter: TaskStatus | "all"): Task[] => {
  if (filter === "all") {
    return tasks;
  }
  return tasks.filter((task) => task.status === filter);
};

export default taskSlice.reducer;
