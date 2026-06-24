import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityStyles = {
  high: "bg-red-100 text-red-700 border border-red-200",
  medium: "bg-amber-100 text-amber-700 border border-amber-200",
  low: "bg-green-100 text-green-700 border border-green-200",
} as const;

const statusStyles = {
  todo: "bg-slate-100 text-slate-600",
  "in-progress": "bg-blue-100 text-blue-700",
  done: "bg-emerald-100 text-emerald-700",
} as const;

const statusLabels = {
  todo: "Todo",
  "in-progress": "In Progress",
  done: "Done",
} as const;

const isOverdue = (task: Task): boolean => {
  if (task.status === "done") {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

const formatDueDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const overdue = isOverdue(task);
  const isDone = task.status === "done";

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition ${
        overdue ? "border-l-4 border-l-red-400" : ""
      } ${isDone ? "opacity-75" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${priorityStyles[task.priority]}`}
        >
          {task.priority}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[task.status]}`}>
          {statusLabels[task.status]}
        </span>
      </div>

      <h3 className={`font-semibold text-slate-800 ${isDone ? "line-through" : ""}`}>{task.title}</h3>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{task.description}</p>
      )}

      <p className="mt-3 text-sm text-slate-500">
        <span aria-hidden="true">📅</span> Due: {formatDueDate(task.dueDate)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
        >
          ✓ Complete
        </button>
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="rounded-lg bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          ✏ Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
        >
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
