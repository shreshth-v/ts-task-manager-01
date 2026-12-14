import TaskItem from "./TaskItem";
import type { Task } from "../types/task";

interface TaskListProps {
  tasks: Task[];
  onToggle(task: Task): Promise<void>;
  onDelete(id: string): Promise<void>;
}

function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="empty-message">No tasks yet. Add your first task!</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default TaskList;
