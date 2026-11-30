import ProjectsPage from "./modules/projects/ProjectsPage";
import NotesPage from "./modules/notes/NotesPage";
import CalendarPage from "./modules/calendar/CalendarPage";
import SettingsPage from "./modules/settings/SettingsPage";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  FolderKanban,
  StickyNote,
  Settings,
  Search,
  Bell,
  Plus,
  ChevronDown,
  MoreHorizontal,
  ArrowUpRight,
  Clock3,
  CircleCheck,
  Circle,
  Flame,
  Zap,
  Menu,
  X,
  UserRound,
  Save,
} from "lucide-react";
import "./App.css";
import "./LocalizationTheme.css";
import "./TaskModal.css";

type Task = {
  id: number;
  title: string;
  project: string;
  projectId?: number;
  time: string;
  date?: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
};

type ProjectOption = {
  id: number;
  name: string;
  color: string;
};

const initialTasks: Task[] = [
  {
    id: 1,
    title: "Review mathematics lessons",
    project: "Study",
    time: "09:00 AM",
    priority: "High",
    done: false,
  },
  {
    id: 2,
    title: "Finish LifeOS dashboard",
    project: "LifeOS",
    time: "11:30 AM",
    priority: "High",
    done: false,
  },
  {
    id: 3,
    title: "Read 10 pages of a book",
    project: "Personal",
    time: "02:00 PM",
    priority: "Low",
    done: true,
  },
  {
    id: 4,
    title: "Practice English vocabulary",
    project: "Study",
    time: "04:00 PM",
    priority: "Medium",
    done: false,
  },
];

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "My Tasks", icon: CheckSquare },
  { label: "Calendar", icon: CalendarDays },
  { label: "Projects", icon: FolderKanban },
  { label: "Notes", icon: StickyNote },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [language, setLanguage] = useState<"en" | "fa">(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("lifeos.preferences") || "{}");
      return saved.language === "fa" ? "fa" : "en";
    } catch { return "en"; }
  });
  const [profileName, setProfileName] = useState(() => localStorage.getItem("lifeos.profile.name") || "AmirAli");
  const [profileDraft, setProfileDraft] = useState(profileName);
  const [profileOpen, setProfileOpen] = useState(false);
  const fa = language === "fa";

  function changeLanguage(next: "en" | "fa") {
    setLanguage(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
    try {
      const saved = JSON.parse(localStorage.getItem("lifeos.preferences") || "{}");
      localStorage.setItem("lifeos.preferences", JSON.stringify({ ...saved, language: next }));
    } catch {
      localStorage.setItem("lifeos.preferences", JSON.stringify({ language: next }));
    }
  }

  function saveProfile() {
    const nextName = profileDraft.trim();
    if (!nextName) return;
    setProfileName(nextName);
    localStorage.setItem("lifeos.profile.name", nextName);
    setProfileOpen(false);
  }

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem("lifeos.tasks");
      const today = new Date();
      const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      if (!saved) return initialTasks.map((task) => ({ ...task, date: todayKey }));
      const parsed = JSON.parse(saved) as Task[];
      return parsed.map((task) => ({ ...task, date: task.date || todayKey }));
    } catch {
      return initialTasks;
    }
  });

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskProject, setTaskProject] = useState("Personal");
  const [taskTime, setTaskTime] = useState("");
  const [taskDate, setTaskDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  });
  const [taskPriority, setTaskPriority] =
    useState<"High" | "Medium" | "Low">("Medium");

  const [availableProjects, setAvailableProjects] =
    useState<ProjectOption[]>([]);

  useEffect(() => {
    localStorage.setItem("lifeos.tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Restore the user's appearance and language preferences on every app launch.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lifeos.preferences");
      if (!saved) return;
      const preferences = JSON.parse(saved);
      document.documentElement.dataset.theme = preferences.theme === "light" ? "light" : "dark";
      document.documentElement.lang = language;
      document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
      document.documentElement.dataset.compact = String(Boolean(preferences.compactMode));
      document.documentElement.dataset.reduceMotion = String(Boolean(preferences.reduceMotion));
    } catch {
      document.documentElement.dataset.theme = "dark";
    }
  }, [language]);

  const completed = tasks.filter((task) => task.done).length;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.project.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "In progress" && !task.done) ||
        (filter === "Completed" && task.done);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, filter, search]);

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

 function addTask(forDate?: string) {
  try {
    const saved = localStorage.getItem("lifeos.projects");

    const projects: ProjectOption[] = saved
      ? JSON.parse(saved)
      : [
          { id: 1, name: "LifeOS", color: "#9b7cff" },
          { id: 2, name: "Study", color: "#55a6ff" },
          { id: 3, name: "Personal", color: "#42c99a" },
        ];

    setAvailableProjects(projects);
    setTaskProject(
      projects.some((project) => project.name === "Personal")
        ? "Personal"
        : projects[0]?.name || ""
    );
  } catch {
    setAvailableProjects([]);
    setTaskProject("");
  }

  setTaskTitle("");
  setIsProjectMenuOpen(false);
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  setTaskDate(forDate || todayKey);
  setTaskTime("");
  setTaskPriority("Medium");
  setIsTaskModalOpen(true);
}

function saveTask() {
  if (!taskTitle.trim()) return;

  const formattedTime = taskTime
    ? new Date(`2000-01-01T${taskTime}`).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Anytime";

  const selectedProject = availableProjects.find(
    (project) => project.name === taskProject
  );

  setTasks((current) => [
    ...current,
    {
      id: Date.now(),
      title: taskTitle.trim(),
      project: selectedProject?.name || taskProject || "Personal",
      projectId: selectedProject?.id,
      time: formattedTime,
      date: taskDate,
      priority: taskPriority,
      done: false,
    },
  ]);

  setIsTaskModalOpen(false);
}

  const pageTitle =
    activePage === "Dashboard"
      ? `${fa ? "عصر بخیر" : "Good evening"}, ${profileName}`
      : activePage;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Zap size={21} fill="currentColor" />
          </div>

          <span>
            Life<span className="brand-accent">OS</span>
          </span>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">{profileName.charAt(0).toUpperCase()}</div>

          <div className="workspace-info">
            <strong>{fa ? "فضای کاری من" : "My Workspace"}</strong>
            <span>{fa ? "فضای شخصی" : "Personal space"}</span>
          </div>

          <ChevronDown size={16} className="muted-icon" />
        </div>

        <div className="nav-label">{fa ? "فضای کاری" : "WORKSPACE"}</div>

        <nav className="main-nav">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${
                activePage === label ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(label);
                setMenuOpen(false);
              }}
            >
              <Icon size={19} />
              <span>{fa ? (({ Dashboard: "داشبورد", "My Tasks": "وظایف من", Calendar: "تقویم", Projects: "پروژه‌ها", Notes: "یادداشت‌ها" } as Record<string, string>)[label] || label) : label}</span>

              {label === "My Tasks" && (
                <span className="nav-count">
                  {tasks.filter((task) => !task.done).length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="nav-label tools-label">{fa ? "ترجیحات" : "PREFERENCES"}</div>

        <button
          className={`nav-item ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>{fa ? "تنظیمات" : "Settings"}</span>
        </button>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Flame size={18} />
            </div>

            <strong>{fa ? "مسیر بهره‌وری تو" : "Your productivity journey"}</strong>

            <p>{fa ? "قدم‌های کوچک، اتفاق‌های بزرگ می‌سازند." : "Small steps make big things happen."}</p>

            <div className="upgrade-progress">
              <span style={{ width: `${progress}%` }} />
            </div>

            <small>
              {progress}% {fa ? 'از کارهای امروز انجام شده' : "of today's tasks completed"}
            </small>
          </div>

          <div className="profile">
            <div className="profile-avatar">{profileName.charAt(0).toUpperCase()}</div>

            <div className="profile-info">
              <strong>{profileName}</strong>
              <span>{fa ? "حساب شخصی" : "Personal account"}</span>
            </div>

            <button className="profile-edit-button" aria-label={fa ? "ویرایش پروفایل" : "Edit profile"} onClick={() => { setProfileDraft(profileName); setProfileOpen(true); }}><MoreHorizontal size={20} /></button>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search anything..."
              />

              <kbd>⌘ K</kbd>
            </label>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <button className="top-avatar profile-top-button" onClick={() => { setProfileDraft(profileName); setProfileOpen(true); }} aria-label="Open profile">{profileName.charAt(0).toUpperCase()}</button>
          </div>
        </header>

        <div className="page-content">
          {activePage !== "Calendar" && (
          <section className="welcome-row">
            <div>
              <div className="date-label">
                SUNDAY, NOVEMBER 29, 2026
              </div>

              <h1>{pageTitle}</h1>

              <p className="subtitle">
                {activePage === "Dashboard"
                  ? "Here's what's happening with your life today."
                  : `Your ${activePage.toLowerCase()} overview.`}
              </p>
            </div>

            {(activePage === "Dashboard" ||
              activePage === "My Tasks") && (
              <button className="primary-button" onClick={() => addTask()}>
                <Plus size={18} />
                Add new task
              </button>
            )}
          </section>
          )}

          {/* DASHBOARD */}
          {activePage === "Dashboard" && (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total tasks</span>
                    <div className="stat-icon purple">
                      <CheckSquare size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {tasks.length}
                    <span className="stat-unit"> tasks</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-positive">
                      <ArrowUpRight size={14} />
                      Active list
                    </span>
                    <span>Today's workload</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Completed</span>
                    <div className="stat-icon green">
                      <CircleCheck size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {completed}
                    <span className="stat-unit"> tasks</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-positive">
                      <ArrowUpRight size={14} />
                      {progress}%
                    </span>
                    <span>Completion rate</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>In progress</span>
                    <div className="stat-icon blue">
                      <Clock3 size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {tasks.length - completed}
                    <span className="stat-unit"> tasks</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-neutral">Keep going</span>
                    <span>You've got this</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Focus streak</span>
                    <div className="stat-icon orange">
                      <Flame size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    7<span className="stat-unit"> days</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-positive">On fire!</span>
                    <span>Consistency wins</span>
                  </div>
                </div>
              </section>

              <section className="dashboard-grid">
                <div className="panel tasks-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Today's tasks</h2>
                      <p>Stay focused and get things done.</p>
                    </div>

                    <button className="more-button">
                      <MoreHorizontal />
                    </button>
                  </div>

                  <div className="task-filters">
                    {["All", "In progress", "Completed"].map(
                      (item) => (
                        <button
                          key={item}
                          onClick={() => setFilter(item)}
                          className={
                            filter === item ? "filter-active" : ""
                          }
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>

                  <div className="task-list">
                    {visibleTasks.length ? (
                      visibleTasks.map((task) => (
                        <div
                          className={`task-row ${
                            task.done ? "task-done" : ""
                          }`}
                          key={task.id}
                        >
                          <button
                            className="task-check"
                            onClick={() => toggleTask(task.id)}
                            aria-label="Toggle task"
                          >
                            {task.done ? (
                              <CircleCheck size={21} />
                            ) : (
                              <Circle size={21} />
                            )}
                          </button>

                          <div className="task-details">
                            <strong>{task.title}</strong>
                            <span>
                              {task.project}
                              <i />
                              <Clock3 size={12} />
                              {task.time}
                            </span>
                          </div>

                          <span
                            className={`priority priority-${task.priority.toLowerCase()}`}
                          >
                            {task.priority}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="empty-state">
                        No tasks found. Add a new one!
                      </div>
                    )}
                  </div>

                  <button
                    className="view-all-button"
                    onClick={() => setActivePage("My Tasks")}
                  >
                    View all tasks <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="panel progress-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Daily progress</h2>
                      <p>Your effort, visualized.</p>
                    </div>

                    <button className="more-button">
                      <MoreHorizontal />
                    </button>
                  </div>

                  <div
                    className="progress-circle"
                    style={
                      {
                        "--progress": `${progress}%`,
                      } as CSSProperties
                    }
                  >
                    <div className="progress-circle-inner">
                      <strong>{progress}%</strong>
                      <span>Completed</span>
                    </div>
                  </div>

                  <div className="progress-legend">
                    <div>
                      <span className="legend-dot purple-dot" />
                      Completed
                      <strong>{completed}</strong>
                    </div>

                    <div>
                      <span className="legend-dot gray-dot" />
                      Remaining
                      <strong>{tasks.length - completed}</strong>
                    </div>
                  </div>

                  <div className="motivation-box">
                    <Zap size={17} />
                    <span>
                      {progress === 100
                        ? "Amazing! You completed everything!"
                        : "Every small step counts. Keep it up!"}
                    </span>
                  </div>
                </div>
              </section>

              <section className="projects-section">
                <div className="panel-heading">
                  <div>
                    <h2>Recent projects</h2>
                    <p>Your active work, all in one place.</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("Projects")}
                  >
                    View all <ArrowUpRight size={15} />
                  </button>
                </div>

                <div className="projects-grid">
                  <div className="project-card">
                    <div className="project-top">
                      <div className="project-symbol violet-symbol">
                        <Zap size={19} />
                      </div>
                      <MoreHorizontal className="muted-icon" />
                    </div>

                    <span className="project-category">
                      PERSONAL DEVELOPMENT
                    </span>
                    <h3>LifeOS</h3>
                    <p>Your personal operating system.</p>

                    <div className="project-progress">
                      <div>
                        <span>Progress</span>
                        <strong>35%</strong>
                      </div>
                      <div className="bar">
                        <span style={{ width: "35%" }} />
                      </div>
                    </div>
                  </div>

                  <div className="project-card">
                    <div className="project-top">
                      <div className="project-symbol blue-symbol">
                        <CalendarDays size={19} />
                      </div>
                      <MoreHorizontal className="muted-icon" />
                    </div>

                    <span className="project-category">EDUCATION</span>
                    <h3>Study Hub</h3>
                    <p>Learn something new every day.</p>

                    <div className="project-progress">
                      <div>
                        <span>Progress</span>
                        <strong>60%</strong>
                      </div>
                      <div className="bar">
                        <span style={{ width: "60%" }} />
                      </div>
                    </div>
                  </div>

                  <div className="project-card">
                    <div className="project-top">
                      <div className="project-symbol green-symbol">
                        <FolderKanban size={19} />
                      </div>
                      <MoreHorizontal className="muted-icon" />
                    </div>

                    <span className="project-category">PERSONAL</span>
                    <h3>My Goals</h3>
                    <p>Make your ideas happen.</p>

                    <div className="project-progress">
                      <div>
                        <span>Progress</span>
                        <strong>20%</strong>
                      </div>
                      <div className="bar">
                        <span style={{ width: "20%" }} />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <footer className="footer">
                <span>LifeOS © 2026</span>
                <span>One system. Your entire life.</span>
                <span>
                  Made with <span className="heart">♥</span> for better days.
                </span>
              </footer>
            </>
          )}

          {/* TASKS */}
          {activePage === "My Tasks" && (
            <section className="workspace-page">
              <div className="page-intro">
                <h2>All your tasks</h2>
                <p>
                  Manage your daily workload and stay organized.
                </p>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Task manager</h2>
                    <p>
                      {tasks.length} total tasks · {completed} completed
                    </p>
                  </div>
                </div>

                <div className="task-filters">
                  {["All", "In progress", "Completed"].map(
                    (item) => (
                      <button
                        key={item}
                        onClick={() => setFilter(item)}
                        className={
                          filter === item ? "filter-active" : ""
                        }
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                {visibleTasks.length ? (
                  visibleTasks.map((task) => (
                    <div
                      className={`task-row ${
                        task.done ? "task-done" : ""
                      }`}
                      key={task.id}
                    >
                      <button
                        className="task-check"
                        onClick={() => toggleTask(task.id)}
                      >
                        {task.done ? (
                          <CircleCheck size={21} />
                        ) : (
                          <Circle size={21} />
                        )}
                      </button>

                      <div className="task-details">
                        <strong>{task.title}</strong>
                        <span>
                          {task.project} · {task.time}
                        </span>
                      </div>

                      <span
                        className={`priority priority-${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    No tasks found.
                  </div>
                )}
              </div>
            </section>
          )}

          {/* CALENDAR */}
          {activePage === "Calendar" && (
            <CalendarPage
              tasks={tasks}
              onToggleTask={toggleTask}
              onAddTask={(date) => addTask(date)}
            />
          )}

          {/* PROJECTS */}
          {activePage === "Projects" && <ProjectsPage />}

          {/* NOTES */}
         {activePage === "Notes" && <NotesPage />}
        

          {/* SETTINGS */}
          {activePage === "Settings" && <SettingsPage language={language} onLanguageChange={changeLanguage} />}
        </div>
      </main>

      <button
        className="floating-language-switch"
        onClick={() => changeLanguage(fa ? "en" : "fa")}
        aria-label={fa ? "Switch to English" : "تغییر زبان به فارسی"}
        title={fa ? "Switch to English" : "تغییر زبان به فارسی"}
      >
        <span className={fa ? "language-active" : ""}>Fa</span>
        <i />
        <span className={!fa ? "language-active" : ""}>En</span>
      </button>

      {profileOpen && (
        <div className="profile-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setProfileOpen(false);
        }}>
          <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
            <div className="profile-modal-heading">
              <div className="profile-modal-icon"><UserRound size={20} /></div>
              <div>
                <h2 id="profile-modal-title">{fa ? "پروفایل من" : "Your profile"}</h2>
                <p>{fa ? "اسم نمایشی خودت را انتخاب کن." : "Choose the name shown across LifeOS."}</p>
              </div>
              <button className="profile-modal-close" onClick={() => setProfileOpen(false)} aria-label="Close"><X size={18} /></button>
            </div>
            <label className="profile-name-label">{fa ? "نام نمایشی" : "Display name"}</label>
            <input
              className="profile-name-input"
              autoFocus
              maxLength={32}
              value={profileDraft}
              onChange={(event) => setProfileDraft(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") saveProfile(); }}
              placeholder={fa ? "اسم خودت را وارد کن" : "Enter your name"}
            />
            <div className="profile-modal-actions">
              <button className="profile-cancel" onClick={() => setProfileOpen(false)}>{fa ? "لغو" : "Cancel"}</button>
              <button className="profile-save" onClick={saveProfile} disabled={!profileDraft.trim()}><Save size={15} />{fa ? "ذخیره" : "Save profile"}</button>
            </div>
          </section>
        </div>
      )}

      {/* New Task Modal */}
      {isTaskModalOpen && (
        <div
          className="task-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsProjectMenuOpen(false);
              setIsTaskModalOpen(false);
            }
          }}
        >
          <section
            className="task-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >
            <div className="task-modal-glow" />

            <header className="task-modal-header">
              <div className="task-modal-heading">
                <span className="task-modal-icon"><Plus size={18} /></span>
                <div>
                  <span className="task-modal-eyebrow">PLAN SOMETHING GREAT</span>
                  <h2 id="task-modal-title">Create a task</h2>
                  <p>Small steps. Big progress.</p>
                </div>
              </div>
              <button
                type="button"
                className="task-modal-close"
                aria-label="Close"
                onClick={() => {
                  setIsProjectMenuOpen(false);
                  setIsTaskModalOpen(false);
                }}
              >
                <X size={19} />
              </button>
            </header>

            <div className="task-modal-body">
              <label className="task-modal-field">
                <span className="task-field-label">Task name</span>
                <input
                  className="task-title-input"
                  autoFocus
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                  placeholder="What do you want to get done?"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") saveTask();
                    if (event.key === "Escape") {
                      setIsProjectMenuOpen(false);
                      setIsTaskModalOpen(false);
                    }
                  }}
                />
              </label>

              <div className="task-modal-field task-project-field">
                <span className="task-field-label">Project</span>
                <div className="task-project-picker">
                  <button
                    type="button"
                    className={`task-project-trigger ${isProjectMenuOpen ? "is-open" : ""}`}
                    aria-haspopup="listbox"
                    aria-expanded={isProjectMenuOpen}
                    onClick={() => setIsProjectMenuOpen((open) => !open)}
                  >
                    {(() => {
                      const selected = availableProjects.find(
                        (project) => project.name === taskProject
                      );
                      return (
                        <>
                          <span
                            className="task-project-selected-dot"
                            style={{ backgroundColor: selected?.color || "#9b7cff" }}
                          />
                          <span className="task-project-selected-name">
                            {selected?.name || "Choose a project"}
                          </span>
                        </>
                      );
                    })()}
                    <ChevronDown
                      size={18}
                      className={`task-project-chevron ${isProjectMenuOpen ? "rotated" : ""}`}
                    />
                  </button>

                  {isProjectMenuOpen && (
                    <div className="task-project-dropdown" role="listbox" aria-label="Projects">
                      {availableProjects.length === 0 ? (
                        <div className="task-project-empty">
                          <FolderKanban size={20} />
                          <strong>No projects yet</strong>
                          <span>Create a project first, then select it here.</span>
                        </div>
                      ) : (
                        availableProjects.map((project) => (
                          <button
                            key={project.id}
                            type="button"
                            role="option"
                            aria-selected={taskProject === project.name}
                            className={`task-project-option ${
                              taskProject === project.name ? "selected" : ""
                            }`}
                            onClick={() => {
                              setTaskProject(project.name);
                              setIsProjectMenuOpen(false);
                            }}
                          >
                            <span
                              className="task-project-dot"
                              style={{ backgroundColor: project.color || "#9b7cff" }}
                            />
                            <span className="task-project-option-name">{project.name}</span>
                            {taskProject === project.name && (
                              <CircleCheck size={17} className="task-project-check" />
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <span className="task-field-hint">Choose where this task belongs.</span>
              </div>

              <label className="task-modal-field">
                <span className="task-field-label">Due date</span>
                <div className="task-time-wrap">
                  <CalendarDays size={17} />
                  <input
                    type="date"
                    value={taskDate}
                    onChange={(event) => setTaskDate(event.target.value)}
                  />
                </div>
              </label>

              <div className="task-modal-field">
                <span className="task-field-label">Priority</span>
                <div className="task-priority-options">
                  {(["Low", "Medium", "High"] as const).map((priority) => (
                    <button
                      key={priority}
                      type="button"
                      className={`task-priority-option priority-${priority.toLowerCase()} ${
                        taskPriority === priority ? "selected" : ""
                      }`}
                      onClick={() => setTaskPriority(priority)}
                    >
                      <span className="task-priority-indicator" />
                      {priority}
                    </button>
                  ))}
                </div>
              </div>

              <label className="task-modal-field">
                <span className="task-field-label">Due time <span className="task-optional">(optional)</span></span>
                <div className="task-time-wrap">
                  <Clock3 size={17} />
                  <input
                    type="time"
                    value={taskTime}
                    onChange={(event) => setTaskTime(event.target.value)}
                  />
                </div>
              </label>
            </div>

            <footer className="task-modal-footer">
              <button
                type="button"
                className="task-modal-cancel"
                onClick={() => {
                  setIsProjectMenuOpen(false);
                  setIsTaskModalOpen(false);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="task-modal-submit"
                onClick={saveTask}
                disabled={!taskTitle.trim() || availableProjects.length === 0}
              >
                <Plus size={17} />
                Create task
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
