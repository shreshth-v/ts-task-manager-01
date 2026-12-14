import type { Request, Response, NextFunction } from "express";
import Task from "../models/taskModel";

export const getTasks = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (
  // req: Request<{url params}, {response obj}, { requestbody }>,
  req: Request<{}, {}, { title: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      res
        .status(400)
        .json({ success: false, message: "Task title is required" });
    }

    const task = await Task.create({ title: title.trim() });
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
  req: Request<{ id: string }, {}, { completed: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { completed } = req.body;

    if (typeof completed !== "boolean") {
      res
        .status(400)
        .json({ success: false, message: "Completed must be true or false" });
      return;
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { completed },
      { new: true, runValidators: true },
    );

    if (!task) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
  req: Request<{ id: string }, {}, {}>,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      res.status(404).json({
        success: false,
        message: "Task not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
