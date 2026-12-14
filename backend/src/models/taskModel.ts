import mongoose, { Schema } from "mongoose";

interface Task {
  title: string;
  completed: boolean;
}

const taskSchema = new Schema<Task>(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [120, "Task title cannot exceed 120 characters"],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Task = mongoose.model<Task>("Task", taskSchema);

export default Task;
