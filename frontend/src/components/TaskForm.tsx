import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";

interface TaskFormProps {
  onAddTask(title: string): Promise<void>;
}

function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    await onAddTask(title.trim());
    setTitle("");
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="What needs to be done?"
        value={title}
        onChange={handleChange}
      />
      <button type="submit">Add task</button>
    </form>
  );
}

export default TaskForm;
