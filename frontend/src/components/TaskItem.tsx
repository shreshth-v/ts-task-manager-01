import type { Task } from "../types/task";

interface TaskItemProps {
  key: string;
  task: Task;
  onToggle(task: Task): Promise<void>;
  onDelete(id: string): Promise<void>;
}

function TaskItem({ key, task, onToggle, onDelete }: TaskItemProps) {
  return (
    <div className="task-item">
      <label className="task-label">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
        />
        <span
          className={task.completed ? "task-title completed" : "task-title"}
        >
          {task.title}
        </span>
      </label>
      <button
        className="delete-button"
        type="button"
        onClick={() => onDelete(task._id)}
      >
        Delete
      </button>
    </div>
  );
}

export default TaskItem;
