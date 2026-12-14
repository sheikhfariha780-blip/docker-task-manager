
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Could not load tasks");
      setTasks(await response.json());
      setError("");
    } catch {
      setError("Backend connect nahi ho raha. Backend server check karein.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });

      if (!response.ok) throw new Error("Task add nahi hua");

      setTitle("");
      await loadTasks();
    } catch {
      setError("Task add nahi hua. Backend check karein.");
    }
  }

  async function toggleTask(task) {
    try {
      const response = await fetch(`${API}/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });

      if (!response.ok) throw new Error();
      await loadTasks();
    } catch {
      setError("Status update nahi hua. Backend route check karein.");
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Ye task delete karna hai?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();
      await loadTasks();
    } catch {
      setError("Task delete nahi hua.");
    }
  }

  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesSearch = task.title
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesFilter =
          filter === "all" ||
          (filter === "completed" && task.completed) ||
          (filter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
      }),
    [tasks, search, filter]
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✓</span>
          <span>TaskFlow</span>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav className="nav-menu">
          {[
            ["all", "▦", "All Tasks"],
            ["pending", "◷", "Pending"],
            ["completed", "✓", "Completed"],
          ].map(([value, icon, label]) => (
            <button
              key={value}
              className={`nav-item ${filter === value ? "active" : ""}`}
              onClick={() => setFilter(value)}
            >
              <span>{icon}</span>
              {label}
              <span className="nav-count">
                {value === "all"
                  ? tasks.length
                  : value === "pending"
                    ? pending
                    : completed}
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="motivation-icon">✦</div>
          <h3>Small steps,</h3>
          <h3>big progress.</h3>
          <p>Keep going. You are doing great!</p>
        </div>

        <div className="profile">
          <div className="avatar">F</div>
          <div>
            <strong>Farii</strong>
            <p>TaskFlow Workspace</p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">YOUR PERSONAL WORKSPACE</span>
            <h2>My Dashboard</h2>
          </div>

          <input
            className="search-input"
            placeholder="⌕  Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tasks"
          />
        </header>

        <section className="welcome">
          <div>
            <span className="welcome-tag">✦ YOUR PRODUCTIVITY SPACE</span>
            <h1>Good things start with one task.</h1>
            <p>Plan your day, focus on what matters, and make progress.</p>
          </div>
          <div className="welcome-art" aria-hidden="true">✧</div>
        </section>

        {error && <div className="error-banner">{error}</div>}

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-icon purple">▤</div>
            <p>Total Tasks</p>
            <strong>{tasks.length}</strong>
            <span>Tasks in your workspace</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon orange">◷</div>
            <p>Pending</p>
            <strong>{pending}</strong>
            <span>Still to be completed</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon green">✓</div>
            <p>Completed</p>
            <strong>{completed}</strong>
            <span>Tasks finished</span>
          </article>

          <article className="stat-card progress-card">
            <div className="stat-icon blue">↗</div>
            <p>Overall Progress</p>
            <strong>{progress}%</strong>
            <div className="progress-track">
              <div style={{ width: `${progress}%` }} />
            </div>
          </article>
        </section>

        <section className="task-panel">
          <div className="section-heading">
            <div>
              <h2>Your Tasks</h2>
              <p>Every little step counts.</p>
            </div>
            <span className="task-total">{filteredTasks.length} tasks</span>
          </div>

          <form className="add-form" onSubmit={addTask}>
            <div className="add-title">
              <span className="plus-icon">＋</span>
              <strong>Add a new task</strong>
            </div>

            <div className="add-controls">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What do you want to accomplish?"
                maxLength={255}
                aria-label="New task title"
              />
              <button type="submit" className="primary-button">
                + Add Task
              </button>
            </div>
          </form>

          <div className="filter-row">
            <div className="filter-tabs">
              {[
                ["all", "All Tasks"],
                ["pending", "Pending"],
                ["completed", "Completed"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  className={filter === value ? "selected" : ""}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Loading your tasks...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✦</div>
              <h3>No tasks here yet</h3>
              <p>Add a task above and start making progress.</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <button
                    className={`check-button ${task.completed ? "checked" : ""}`}
                    onClick={() => toggleTask(task)}
                    aria-label={
                      task.completed ? "Mark as pending" : "Mark as completed"
                    }
                    title="Change task status"
                  >
                    {task.completed ? "✓" : ""}
                  </button>

                  <div className="task-info">
                    <h3 className={task.completed ? "done-title" : ""}>
                      {task.title}
                    </h3>
                    <p>
                      {task.completed
                        ? "Great work! Task completed."
                        : "One step closer to your goal."}
                    </p>
                  </div>

                  <span
                    className={`status-badge ${
                      task.completed ? "done" : "pending"
                    }`}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    title="Delete task"
                  >
                    🗑
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="footer">
          <span>✦ TaskFlow</span>
          <span>Built with React, Node.js, PostgreSQL & Docker</span>
        </footer>
      </main>
    </div>
  );
}

export default App;