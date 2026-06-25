import { Request, Response, NextFunction } from "express";
import { Task } from "../models/task.model";
import type { HttpError } from "../types/index.d";

export const getTasks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: { tasks },
    });
  } catch (error) {
    next(error as HttpError);
  }
};

export const createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const { title, description, status, priority, dueDate } = req.body as {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      dueDate?: string;
    };

    if (!title || !dueDate) {
      res.status(400).json({ success: false, message: "Title and due date are required" });
      return;
    }

    const task = await Task.create({
      user: req.user.id,
      title,
      description: description || "",
      status: status || "todo",
      priority: priority || "medium",
      dueDate: new Date(dueDate),
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: { task },
    });
  } catch (error) {
    next(error as HttpError);
  }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const { id } = req.params;
    const { title, description, status, priority, dueDate } = req.body as {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      dueDate?: string;
    };

    const task = await Task.findOne({ _id: id, user: req.user.id });

    if (!task) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);

    await task.save();

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: { task },
    });
  } catch (error) {
    next(error as HttpError);
  }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const { id } = req.params;

    const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });

    if (!task) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error as HttpError);
  }
};

export const toggleTaskStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const { id } = req.params;

    const task = await Task.findOne({ _id: id, user: req.user.id });

    if (!task) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    task.status = task.status === "done" ? "todo" : "done";
    await task.save();

    res.status(200).json({
      success: true,
      message: "Task status toggled successfully",
      data: { task },
    });
  } catch (error) {
    next(error as HttpError);
  }
};
