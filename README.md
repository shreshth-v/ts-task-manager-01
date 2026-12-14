# TypeScript Task Manager — JavaScript-style starter

A working MERN task manager whose source files use `.ts` and `.tsx` extensions, but initially contain JavaScript-style code without explicit TypeScript annotations.

## Important teaching note

- `.ts` / `.tsx` extensions make TypeScript tooling parse the files as TypeScript.
- This starter deliberately omits interfaces, type aliases, typed parameters, typed return values and generic arguments.
- With `strict: true`, `npm run typecheck` is expected to report errors (especially implicit `any` and inferred state issues). This is intentional for the classroom exercise.
- The app itself runs with `tsx` (backend) and Vite (frontend). These tools transpile the source; they do not perform a full TypeScript type-check.
- Do not confuse "runs" with "passes TypeScript type-checking". The class activity is to progressively add types until type-check passes.

## Features

- View all tasks
- Create a task
- Mark a task complete / incomplete
- Delete a task
- Store tasks in MongoDB

## Requirements

- Node.js LTS and npm
- MongoDB local installation OR a MongoDB Atlas connection string

## 1. Create the project

```bash
mkdir typescript-task-manager
cd typescript-task-manager
mkdir backend
```

Create the frontend with Vite:

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
cd ..
```

Create the backend:

```bash
cd backend
npm init -y
npm install express mongoose cors dotenv
npm install -D typescript tsx @types/node @types/express @types/cors
npx tsc --init
cd ..
```

## 2. Final folder structure

```text
typescript-task-manager/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts
│   │   ├── controllers/
│   │   │   └── taskController.ts
│   │   ├── middlewares/
│   │   │   └── errorMiddleware.ts
│   │   ├── models/
│   │   │   └── taskModel.ts
│   │   ├── routes/
│   │   │   └── taskRoutes.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── TaskForm.tsx
    │   │   ├── TaskItem.tsx
    │   │   └── TaskList.tsx
    │   ├── services/
    │   │   └── taskService.ts
    │   ├── types/
    │   │   └── README.md
    │   ├── App.tsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.tsx
    ├── .env.example
    └── package.json
```

The `frontend/src/types` folder is intentionally reserved for the lesson where students will add shared frontend types. It contains no type declarations yet.

## 3. Backend configuration

### `backend/package.json`

Replace the generated file with:

```json
{
  "name": "task-manager-backend",
  "version": "1.0.0",
  "private": true,
  "type": "commonjs",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "typecheck": "tsc --noEmit",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "mongoose": "^8.9.5"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "@types/node": "^22.10.5",
    "tsx": "^4.19.2",
    "typescript": "^5.7.3"
  }
}
```

Then run `npm install` inside `backend`.

### `backend/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "noEmitOnError": true
  },
  "include": ["src"]
}
```

### `backend/.env.example`

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/typescript_task_manager
```

Create a real `.env` file in `backend/` by copying `.env.example`, then set your own MongoDB connection string. For MongoDB Atlas, use the connection string from your Atlas cluster.

### `backend/.gitignore`

```gitignore
node_modules/
dist/
.env
```

## 4. Backend source files

### `backend/src/config/db.ts`

```ts
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
```

### `backend/src/models/taskModel.ts`

```ts
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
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
  {
    timestamps: true,
  }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
```

### `backend/src/controllers/taskController.ts`

```ts
import Task from "../models/taskModel";

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    const task = await Task.create({ title: title.trim() });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { completed } = req.body;

    if (typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Completed must be true or false",
      });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { completed },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
```

### `backend/src/routes/taskRoutes.ts`

```ts
import { Router } from "express";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../controllers/taskController";

const router = Router();

router.get("/", getTasks);
router.post("/", createTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;
```

### `backend/src/middlewares/errorMiddleware.ts`

```ts
const errorMiddleware = (error, req, res, next) => {
  console.error(error);

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Internal server error",
  });
};

export default errorMiddleware;
```

### `backend/src/app.ts`

```ts
import express from "express";
import cors from "cors";
import taskRoutes from "./routes/taskRoutes";
import errorMiddleware from "./middlewares/errorMiddleware";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

app.use("/api/tasks", taskRoutes);

app.use(errorMiddleware);

export default app;
```

### `backend/src/server.ts`

```ts
import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import connectDB from "./config/db";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
```

## 5. Frontend configuration

### `frontend/.env.example`

```env
VITE_API_URL=http://localhost:5000/api
```

Copy this to `frontend/.env`. Vite only exposes environment variables prefixed with `VITE_`. Never put secrets in frontend environment variables.

### `frontend/src/types/README.md`

```md
This folder is intentionally empty in the JavaScript-style starter.

Class exercise:
1. Create a Task interface.
2. Create a CreateTaskInput type if needed.
3. Import the types into components and service functions.
4. Add types to useState, props, event handlers and API responses.
```

## 6. Frontend source files

### `frontend/src/services/taskService.ts`

```ts
const API_URL = `${import.meta.env.VITE_API_URL}/tasks`;

export const getTasks = async () => {
  const response = await fetch(API_URL);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Could not fetch tasks");
  }

  return result.data;
};

export const createTask = async (title) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Could not create task");
  }

  return result.data;
};

export const updateTask = async (id, completed) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ completed }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Could not update task");
  }

  return result.data;
};

export const deleteTask = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Could not delete task");
  }

  return result;
};
```

### `frontend/src/components/TaskForm.tsx`

```tsx
import { useState } from "react";

function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim()) return;

    await onAddTask(title.trim());
    setTitle("");
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="What needs to be done?"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <button type="submit">Add task</button>
    </form>
  );
}

export default TaskForm;
```

### `frontend/src/components/TaskItem.tsx`

```tsx
function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div className="task-item">
      <label className="task-label">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
        />
        <span className={task.completed ? "task-title completed" : "task-title"}>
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
```

### `frontend/src/components/TaskList.tsx`

```tsx
import TaskItem from "./TaskItem";

function TaskList({ tasks, onToggle, onDelete }) {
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
```

### `frontend/src/App.tsx`

```tsx
import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./services/taskService";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      setError("");
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      setError(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAddTask = async (title) => {
    try {
      const newTask = await createTask(title);
      setTasks((previousTasks) => [newTask, ...previousTasks]);
    } catch (error) {
      setError(error.message || "Could not add task");
    }
  };

  const handleToggleTask = async (task) => {
    try {
      const updatedTask = await updateTask(
        task._id,
        !task.completed
      );

      setTasks((previousTasks) =>
        previousTasks.map((item) =>
          item._id === updatedTask._id ? updatedTask : item
        )
      );
    } catch (error) {
      setError(error.message || "Could not update task");
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id)
      );
    } catch (error) {
      setError(error.message || "Could not delete task");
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
```

### `frontend/src/App.css`

```css
.app-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 64px 20px;
}

.task-card {
  width: 100%;
  max-width: 680px;
  padding: 36px;
  background: #ffffff;
  border: 1px solid #e8eaf0;
  border-radius: 18px;
  box-shadow: 0 16px 50px rgba(30, 41, 59, 0.08);
}

.eyebrow {
  margin: 0 0 10px;
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

h1 {
  margin: 0;
  color: #172033;
  font-size: 32px;
}

.subtitle {
  margin: 8px 0 28px;
  color: #64748b;
}

.task-form {
  display: flex;
  gap: 10px;
}

.task-form input {
  flex: 1;
  min-width: 0;
  padding: 13px 14px;
  border: 1px solid #d8deea;
  border-radius: 9px;
  outline: none;
  font: inherit;
}

.task-form input:focus {
  border-color: #5268d9;
}

.task-form button,
.delete-button {
  border: 0;
  border-radius: 9px;
  cursor: pointer;
  font: inherit;
  font-weight: 600;
}

.task-form button {
  padding: 0 18px;
  color: white;
  background: #4258c9;
}

.task-summary {
  display: flex;
  justify-content: space-between;
  margin: 26px 0 10px;
  color: #64748b;
  font-size: 13px;
}

.task-list {
  margin-top: 12px;
  border-top: 1px solid #edf0f5;
}

.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 2px;
  border-bottom: 1px solid #edf0f5;
}

.task-label {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.task-label input {
  width: 17px;
  height: 17px;
  accent-color: #4258c9;
}

.task-title {
  overflow-wrap: anywhere;
  color: #263248;
}

.completed {
  color: #94a3b8;
  text-decoration: line-through;
}

.delete-button {
  padding: 8px 11px;
  color: #b42318;
  background: #fff0ee;
}

.empty-message {
  padding: 28px 0;
  color: #8490a3;
  text-align: center;
}

.error-message {
  padding: 10px 12px;
  color: #b42318;
  background: #fff0ee;
  border-radius: 8px;
}

@media (max-width: 520px) {
  .task-card {
    padding: 24px 18px;
  }

  .task-form {
    flex-direction: column;
  }

  .task-form button {
    padding: 12px;
  }
}
```

### `frontend/src/index.css`

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background: #f4f6fb;
  font-family: Inter, Arial, sans-serif;
}
```

### `frontend/src/main.tsx`

Use the Vite-generated `main.tsx` or replace it with:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

## 7. Run the application

Open two terminals.

Terminal 1 — backend:

```bash
cd typescript-task-manager/backend
npm run dev
```

Terminal 2 — frontend:

```bash
cd typescript-task-manager/frontend
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

Check the backend health endpoint at `http://localhost:5000/api/health`.

## 8. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update completed status |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/health` | Check API status |

Example POST body:

```json
{
  "title": "Prepare TypeScript lecture"
}
```

Example PATCH body:

```json
{
  "completed": true
}
```

## 9. Suggested classroom TypeScript conversion order

Teach TypeScript in the same codebase, one layer at a time:

1. **Backend model:** Create a `Task` interface and use it to describe the document shape. Explain that Mongoose schema validation is runtime validation, while TypeScript types are compile-time checks.
2. **Backend controller:** Type Express `Request`, `Response`, and `NextFunction`; type request body and route params.
3. **Error middleware:** Add the Express error-handler parameter types.
4. **Frontend model:** Create a `Task` interface with `_id`, `title`, `completed`, `createdAt`, and `updatedAt`.
5. **API service:** Add parameter and return types to `getTasks`, `createTask`, `updateTask`, and `deleteTask`.
6. **React state:** Change `useState([])` to `useState<Task[]>([])`.
7. **Component props:** Create prop types for `TaskForm`, `TaskItem`, and `TaskList`.
8. **Event handlers:** Type form events using `React.FormEvent<HTMLFormElement>` and input events using `React.ChangeEvent<HTMLInputElement>`.
9. **Type-check:** Run `npm run typecheck` in the backend and `npx tsc -b` in the frontend. Resolve errors progressively.

### Important concepts to explain

- TypeScript types do not validate incoming HTTP data at runtime. For production-grade request validation, add a runtime validator such as Zod.
- A Mongoose schema validates and casts data at runtime; a TypeScript interface does not replace it.
- Frontend types do not automatically become available to the backend. They are separate applications. You can introduce a shared package later if you want to teach shared types.
- The `.env` file belongs in each app that needs its own environment variables. Backend secrets must never be exposed to the browser.
- This starter has no authentication, user accounts, pagination, or deployment configuration; those are intentionally outside the beginner project scope.
