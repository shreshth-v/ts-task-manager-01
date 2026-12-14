import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./services/taskService";
import type { Task } from "./types/task";

// @ts-ignore CSS side-effect imports are handled by the bundler.
import "./App.css";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const loadTasks = async () => {
    try {
      setError("");
      const data = await getTasks();
      setTasks(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAddTask = async (title: string): Promise<void> => {
    try {
      const newTask = await createTask(title);
      setTasks((previousTasks) => [newTask, ...previousTasks]);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not add task");
    }
  };

  const handleToggleTask = async (task: Task): Promise<void> => {
    try {
      const updatedTask = await updateTask(task._id, !task.completed);
      setTasks((previousTasks) =>
        previousTasks.map((item) =>
          item._id === updatedTask._id ? updatedTask : item,
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update task");
    }
  };

  const handleDeleteTask = async (id: string): Promise<void> => {
    try {
      await deleteTask(id);
      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete task");
    }
  };

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="app-container">
      <section className="task-card">
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1>Task Manager</h1>
        <p className="subtitle">Keep track of the things that matter.</p>
        <TaskForm onAddTask={handleAddTask} />
        <div className="task-summary">
          <span>{tasks.length} total tasks</span>
          <span>{completedCount} completed</span>
        </div>
        {error && <p className="error-message">{error}</p>}
        {loading ? (
          <p className="empty-message">Loading tasks...</p>
        ) : (
          <TaskList
            tasks={tasks}
            onToggle={handleToggleTask}
            onDelete={handleDeleteTask}
          />
        )}
      </section>
    </main>
  );
}

export default App;
