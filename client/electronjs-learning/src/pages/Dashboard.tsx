import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import {
  fetchTasks,
  createTask,
  updateTaskApi,
  deleteTaskApi,
  toggleTaskStatusApi,
  selectTasksByStatus,
} from "@/features/tasks/taskSlice";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";
import type { Task, TaskFilter, TaskFormData } from "@/types/task";

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const isOverdue = (task: Task): boolean => {
  if (task.status === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

const isDueToday = (task: Task): boolean => {
  if (task.status === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  return due.getTime() === today.getTime();
};

const FILTER_TABS: { key: TaskFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "todo", label: "Todo" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

function Dashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((state) => state.auth);
  const { tasks } = useAppSelector((state) => state.tasks);

  const [activeFilter, setActiveFilter] = useState<TaskFilter>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    const state = location.state as { welcomeMessage?: string } | null;
    if (state?.welcomeMessage) {
      toast.success(state.welcomeMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (user) {
      dispatch(fetchTasks());
    }
  }, [dispatch, user]);

  const currentPath = window.electron?.getPath() || "Not available";

  const filteredTasks = useMemo(
    () => selectTasksByStatus(tasks, activeFilter),
    [tasks, activeFilter]
  );

  const stats = useMemo(() => {
    const pending = tasks.filter((t) => t.status === "todo" || t.status === "in-progress").length;
    const dueToday = tasks.filter(isDueToday).length;
    return {
      total: tasks.length,
      done: tasks.filter((t) => t.status === "done").length,
      inProgress: tasks.filter((t) => t.status === "in-progress").length,
      overdue: tasks.filter(isOverdue).length,
      pending,
      dueToday,
    };
  }, [tasks]);

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const openAddModal = () => {
    setModalMode("add");
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setModalMode("edit");
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleTaskSubmit = async (data: TaskFormData) => {
    if (modalMode === "add") {
      const result = await dispatch(createTask(data));
      if (createTask.fulfilled.match(result)) {
        toast.success("Task added!");
        closeModal();
      } else {
        toast.error(result.payload || "Failed to add task");
      }
    } else if (editingTask) {
      const updatedTask: Task = {
        ...editingTask,
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        dueDate: new Date(data.dueDate).toISOString(),
      };
      const result = await dispatch(updateTaskApi(updatedTask));
      if (updateTaskApi.fulfilled.match(result)) {
        toast.success("Task updated!");
        closeModal();
      } else {
        toast.error(result.payload || "Failed to update task");
      }
    }
  };

  const handleToggleComplete = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const result = await dispatch(toggleTaskStatusApi(id));
    if (toggleTaskStatusApi.fulfilled.match(result)) {
      if (task.status === "done") {
        toast("Task marked as pending");
      } else {
        toast.success("Task completed! 🎉");
      }
    } else {
      toast.error(result.payload || "Failed to toggle task status");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete this task?")) {
      const result = await dispatch(deleteTaskApi(id));
      if (deleteTaskApi.fulfilled.match(result)) {
        toast.success("Task deleted!");
      } else {
        toast.error(result.payload || "Failed to delete task");
      }
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Welcome Banner */}
        <div className="mb-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {getGreeting()}, {user.name}! 👋
              </h1>
              <p className="mt-2 text-indigo-100">
                You have {stats.pending} task{stats.pending !== 1 ? "s" : ""} pending and{" "}
                {stats.dueToday} due today
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-indigo-200">Today is</p>
              <p className="font-medium">{todayFormatted}</p>
            </div>
          </div>
        </div>

        {/* Header row */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">Your Tasks</h2>
            <p className="mt-1 text-sm text-slate-500">Path: {currentPath}</p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white shadow transition hover:bg-indigo-700"
          >
            + Add Task
          </button>
        </div>

        {/* Stats bar */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-2xl font-bold text-indigo-700">{stats.total}</p>
            <p className="mt-1 text-sm text-indigo-600">Total Tasks</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-2xl font-bold text-emerald-700">{stats.done}</p>
            <p className="mt-1 text-sm text-emerald-600">Completed</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-4">
            <p className="text-2xl font-bold text-blue-700">{stats.inProgress}</p>
            <p className="mt-1 text-sm text-blue-600">In Progress</p>
          </div>
          <div className="rounded-xl bg-red-50 p-4">
            <p className="text-2xl font-bold text-red-700">{stats.overdue}</p>
            <p className="mt-1 text-sm text-red-600">Overdue</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveFilter(tab.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                activeFilter === tab.key
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Task grid or empty state */}
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
            <span className="text-6xl" aria-hidden="true">
              📋
            </span>
            <p className="mt-4 text-lg font-medium text-slate-700">No tasks found</p>
            <p className="mt-1 text-slate-500">Add a new task to get started</p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white transition hover:bg-indigo-700"
            >
              + Add Task
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleTaskSubmit}
        initialTask={editingTask}
        mode={modalMode}
      />
    </div>
  );
}

export default Dashboard;
