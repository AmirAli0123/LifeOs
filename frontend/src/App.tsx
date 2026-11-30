import ProjectsPage from "./modules/projects/ProjectsPage";
import NotesPage from "./modules/notes/NotesPage";
import CalendarPage from "./modules/calendar/CalendarPage";
import SettingsPage from "./modules/settings/SettingsPage";
import AnalyticsPage from "./modules/analytics/AnalyticsPage";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  FolderKanban,
  StickyNote,
  Settings,
  ChartNoAxesCombined,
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
  Trash2,
  Pencil,
  Save,
  Zap,
  Menu,
  X,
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
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ActivityItem = {
  id: number;
  taskId: number;
  title: string;
  action: "created" | "updated" | "completed" | "reopened" | "deleted";
  at: string;
};

type ProjectOption = {
  id: number;
  name: string;
  color: string;
};

const DEMO_TASK_TITLES = new Set([
  "Review mathematics lessons",
  "Finish LifeOS dashboard",
  "Read 10 pages of a book",
  "Practice English vocabulary",
]);

function getLocalDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function readStoredTasks(): Task[] {
  try {
    const raw = localStorage.getItem("lifeos.tasks");
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const todayKey = getLocalDateKey(new Date());
    return parsed
      .filter((item): item is Task =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Task).id === "number" &&
        typeof (item as Task).title === "string" &&
        typeof (item as Task).done === "boolean"
      )
      .filter((task) => !DEMO_TASK_TITLES.has(task.title))
      .map((task) => ({
        ...task,
        project: typeof task.project === "string" ? task.project : "",
        time: typeof task.time === "string" ? task.time : "Anytime",
        date: typeof task.date === "string" && task.date ? task.date : todayKey,
        priority: ["High", "Medium", "Low"].includes(task.priority) ? task.priority : "Medium",
      }));
  } catch {
    return [];
  }
}

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "My Tasks", icon: CheckSquare },
  { label: "Calendar", icon: CalendarDays },
  { label: "Projects", icon: FolderKanban },
  { label: "Notes", icon: StickyNote },
  { label: "Analytics", icon: ChartNoAxesCombined },
];

function getCompletionStreak(tasks: Task[], referenceDate: Date) {
  const completedDays = new Set(
    tasks
      .filter((task) => task.done && task.completedAt)
      .map((task) => {
        const date = new Date(task.completedAt!);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      })
  );

  const cursor = new Date(referenceDate);
  cursor.setHours(0, 0, 0, 0);
  const todayKey = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;

  // A streak remains current through yesterday if nothing has been completed today.
  if (!completedDays.has(todayKey)) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (true) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
    if (!completedDays.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [currentTime, setCurrentTime] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const [language, setLanguage] = useState<"en" | "fa">(() =>
    localStorage.getItem("lifeos.preferences")
      ? (JSON.parse(localStorage.getItem("lifeos.preferences") || "{}").language === "fa" ? "fa" : "en")
      : "en"
  );
  const [profileName, setProfileName] = useState(() => {
    try {
      return localStorage.getItem("lifeos.profile.name")?.trim() || "AmirAli";
    } catch {
      return "AmirAli";
    }
  });

  useEffect(() => {
    localStorage.setItem("lifeos.profile.name", profileName);
  }, [profileName]);

  const translations: Record<string, string> = {
    "Dashboard": "داشبورد", "My Tasks": "کارهای من", "Calendar": "تقویم", "Projects": "پروژه‌ها", "Notes": "یادداشت‌ها", "Analytics": "تحلیل عملکرد", "Settings": "تنظیمات",
    "Good morning": "صبح بخیر", "Good afternoon": "ظهر بخیر", "Good evening": "عصر بخیر",
    "Here's what's happening with your life today.": "این هم نمای کلی کارها و برنامه‌های امروزت.",
    "Your Dashboard overview.": "نمای کلی فضای شخصی تو.", "Your My Tasks overview.": "مدیریت و پیگیری کارهایت.", "Your Projects overview.": "پروژه‌ها و مسیر پیشرفتت.", "Your Notes overview.": "یادداشت‌ها و ایده‌هایت.", "Your Analytics overview.": "آمار و روند پیشرفتت را بررسی کن.", "Your Settings overview.": "تنظیمات فضای شخصی‌ات.",
    "WORKSPACE": "فضای کاری", "PREFERENCES": "ترجیحات", "My Workspace": "فضای کار من", "Personal space": "فضای شخصی", "Personal account": "حساب شخصی",
    "Your productivity journey": "مسیر بهره‌وری تو", "Small steps make big things happen.": "قدم‌های کوچک، تغییرهای بزرگ می‌سازند.", "of today's tasks completed": "از کارهای امروز انجام شده",
    "Search anything...": "جست‌وجو...", "Total tasks": "مجموع کارها", "tasks": "کار", "Active list": "فهرست فعال", "Today's workload": "برنامه امروز",
    "Completed": "انجام‌شده", "Completion rate": "درصد تکمیل", "In progress": "در حال انجام", "Keep going": "ادامه بده", "You've got this": "از پسش برمیای",
    "Completion streak": "زنجیره تکمیل کار", "days": "روز", "On fire!": "عالی پیش می‌ری!", "Consistency wins": "تداوم نتیجه می‌ده", "Start today": "از امروز شروع کن", "Complete a task to begin": "برای شروع یک کار را تکمیل کن",
    "Today's tasks": "کارهای امروز", "Stay focused and get things done.": "متمرکز بمون و کارهات رو به انجام برسون.", "All": "همه", "High": "زیاد", "Medium": "متوسط", "Low": "کم",
    "No tasks found. Add a new one!": "کاری پیدا نشد. یک کار جدید اضافه کن!", "View all tasks": "مشاهده همه کارها", "Daily progress": "پیشرفت روزانه", "Your effort, visualized.": "نمایی از تلاش امروزت.",
    "Remaining": "باقی‌مانده", "Every small step counts. Keep it up!": "هر قدم کوچکی ارزشمنده؛ ادامه بده!", "Amazing! You completed everything!": "فوق‌العاده‌ست! همه کارها رو انجام دادی!",
    "Recent projects": "پروژه‌های اخیر", "Your active work, all in one place.": "همه کارهای فعالت، یک‌جا.", "View all": "مشاهده همه", "PERSONAL DEVELOPMENT": "رشد فردی", "EDUCATION": "آموزش", "PERSONAL": "شخصی",
    "Your personal operating system.": "سیستم‌عامل شخصی تو.", "Learn something new every day.": "هر روز چیز تازه‌ای یاد بگیر.", "Make your ideas happen.": "ایده‌هات رو به واقعیت تبدیل کن.", "Progress": "پیشرفت", "One system. Your entire life.": "یک سیستم؛ تمام زندگی تو.", "Made with": "ساخته‌شده با",
    "Add new task": "افزودن کار جدید", "All your tasks": "تمام کارهای تو", "Manage your daily workload and stay organized.": "برنامه روزانه‌ات رو مدیریت و منظم نگه دار.", "Task manager": "مدیریت کارها", "total tasks": "مجموع کارها", "completed": "انجام‌شده", "No tasks found.": "کاری پیدا نشد.",
    "PLAN SOMETHING GREAT": "برای اتفاق‌های خوب برنامه‌ریزی کن", "Create a task": "ساخت کار جدید", "Small steps. Big progress.": "قدم‌های کوچک؛ پیشرفت بزرگ.", "Task name": "عنوان کار", "What do you want to get done?": "چه کاری می‌خوای انجام بدی؟", "Project": "پروژه", "Choose a project": "انتخاب پروژه", "No projects yet": "هنوز پروژه‌ای نیست", "Create a project first, then select it here.": "اول یک پروژه بساز و بعد اینجا انتخابش کن.", "Choose where this task belongs.": "مشخص کن این کار مربوط به کدام پروژه است.", "Due date": "تاریخ انجام", "Priority": "اولویت", "Due time": "زمان انجام", "(optional)": "(اختیاری)", "Cancel": "لغو", "Create task": "ساخت کار",
    "Workspace": "فضای کاری", "Notifications": "اعلان‌ها", "for better days.": "برای روزهای بهتر.", "tasks total": "کار در مجموع", "total tasks ·": "کار در مجموع ·", "No linked tasks yet": "هنوز کاری به این پروژه وصل نشده", "Create your first project": "اولین پروژه‌ات را بساز", "Create your first note": "اولین یادداشتت را بساز", "New project": "پروژه جدید", "New note": "یادداشت جدید", "Recent activity": "فعالیت‌های اخیر", "Your latest task changes.": "آخرین تغییرات کارهایت اینجا نمایش داده می‌شوند.", "Task created": "کار ساخته شد", "Task updated": "کار ویرایش شد", "Task completed": "کار تکمیل شد", "Task reopened": "کار دوباره باز شد", "Task deleted": "کار حذف شد", "Edit task": "ویرایش کار", "Save task": "ذخیره کار", "No recent activity yet": "هنوز فعالیتی ثبت نشده است"
  };
  const tr = (value: string) => language === "fa" ? (translations[value] || value) : value;

  useEffect(() => {
    const syncLanguage = () => {
      const prefs = JSON.parse(localStorage.getItem("lifeos.preferences") || "{}");
      setLanguage(prefs.language === "fa" ? "fa" : "en");
    };
    window.addEventListener("lifeos-language-change", syncLanguage);
    return () => window.removeEventListener("lifeos-language-change", syncLanguage);
  }, []);

  function toggleLanguage() {
    const next = language === "fa" ? "en" : "fa";
    setLanguage(next);
    const current = JSON.parse(localStorage.getItem("lifeos.preferences") || "{}");
    const updated = { theme: "dark", weekStart: "saturday", calendar: "jalali", notifications: true, taskReminders: true, compactMode: false, reduceMotion: false, ...current, language: next };
    localStorage.setItem("lifeos.preferences", JSON.stringify(updated));
    document.documentElement.lang = next;
    document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
    window.dispatchEvent(new Event("lifeos-language-change"));
  }

  const now = currentTime;
  const savedPreferences = JSON.parse(localStorage.getItem("lifeos.preferences") || "{}");
  const dateLocale = language === "fa"
    ? (savedPreferences.calendar === "gregorian" ? "fa-IR-u-ca-gregory" : "fa-IR-u-ca-persian")
    : "en-US";
  const dateLabel = new Intl.DateTimeFormat(dateLocale, {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  }).format(now);
  const greeting = now.getHours() < 12 ? tr("Good morning") : now.getHours() < 17 ? tr("Good afternoon") : tr("Good evening");

  const [tasks, setTasks] = useState<Task[]>(readStoredTasks);
  const [activity, setActivity] = useState<ActivityItem[]>(() => {
    try {
      const raw = localStorage.getItem("lifeos.activity");
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is ActivityItem => Boolean(item) && typeof item === "object" && typeof (item as ActivityItem).id === "number" && typeof (item as ActivityItem).title === "string" && typeof (item as ActivityItem).at === "string") : [];
    } catch { return []; }
  });

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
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
    try {
      localStorage.setItem("lifeos.tasks", JSON.stringify(tasks));
    } catch (error) {
      console.error("LifeOS could not save tasks to local storage.", error);
    }
  }, [tasks]);

  useEffect(() => {
    try { localStorage.setItem("lifeos.activity", JSON.stringify(activity.slice(0, 100))); }
    catch (error) { console.error("LifeOS could not save activity history.", error); }
  }, [activity]);

  function recordActivity(task: Task, action: ActivityItem["action"]) {
    setActivity((current) => [{ id: Date.now() + Math.floor(Math.random() * 1000), taskId: task.id, title: task.title, action, at: new Date().toISOString() }, ...current].slice(0, 100));
  }

  // Restore the user's appearance and language preferences on every app launch.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lifeos.preferences");
      if (!saved) return;
      const preferences = JSON.parse(saved);
      document.documentElement.dataset.theme = preferences.theme === "light" ? "light" : "dark";
      document.documentElement.lang = preferences.language === "fa" ? "fa" : "en";
      document.documentElement.dir = preferences.language === "fa" ? "rtl" : "ltr";
      document.documentElement.dataset.compact = String(Boolean(preferences.compactMode));
      document.documentElement.dataset.reduceMotion = String(Boolean(preferences.reduceMotion));
    } catch {
      document.documentElement.dataset.theme = "dark";
    }
  }, []);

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

  const todayKey = getLocalDateKey(now);
  const todayVisibleTasks = visibleTasks.filter((task) => task.date === todayKey);
  const completed = tasks.filter((task) => task.done).length;
  const completionStreak = getCompletionStreak(tasks, now);
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  function toggleTask(id: number) {
    const target = tasks.find((task) => task.id === id);
    if (!target) return;
    const nextDone = !target.done;
    const updated = { ...target, done: nextDone, completedAt: nextDone ? new Date().toISOString() : undefined, updatedAt: new Date().toISOString() };
    setTasks((current) => current.map((task) => task.id === id ? updated : task));
    recordActivity(updated, nextDone ? "completed" : "reopened");
  }

  function openEditTask(task: Task) {
    try {
      const saved = localStorage.getItem("lifeos.projects");
      const projects: ProjectOption[] = saved ? JSON.parse(saved) : [];
      setAvailableProjects(Array.isArray(projects) ? projects : []);
    } catch { setAvailableProjects([]); }
    setEditingTaskId(task.id);
    setTaskTitle(task.title);
    setTaskProject(task.project || "");
    setTaskDate(task.date || getLocalDateKey(new Date()));
    setTaskPriority(task.priority || "Medium");
    const match = task.time?.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (match) {
      let hours = Number(match[1]) % 12;
      if (match[3].toUpperCase() === "PM") hours += 12;
      setTaskTime(`${String(hours).padStart(2, "0")}:${match[2]}`);
    } else setTaskTime("");
    setIsProjectMenuOpen(false);
    setIsTaskModalOpen(true);
  }

  function deleteTask(id: number) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const message = language === "fa"
      ? `کار «${task.title}» حذف شود؟`
      : `Delete “${task.title}”?`;
    if (!window.confirm(message)) return;
    recordActivity(task, "deleted");
    setTasks((current) => current.filter((item) => item.id !== id));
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

  setEditingTaskId(null);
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

  const existing = editingTaskId === null ? undefined : tasks.find((task) => task.id === editingTaskId);
  if (existing) {
    const updated: Task = {
      ...existing,
      title: taskTitle.trim(),
      project: selectedProject?.name || taskProject || "Personal",
      projectId: selectedProject?.id,
      time: formattedTime,
      date: taskDate,
      priority: taskPriority,
      updatedAt: new Date().toISOString(),
    };
    setTasks((current) => current.map((task) => task.id === editingTaskId ? updated : task));
    recordActivity(updated, "updated");
  } else {
    const created: Task = {
      id: Date.now(),
      title: taskTitle.trim(),
      project: selectedProject?.name || taskProject || "Personal",
      projectId: selectedProject?.id,
      time: formattedTime,
      date: taskDate,
      priority: taskPriority,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((current) => [...current, created]);
    recordActivity(created, "created");
  }

  setIsTaskModalOpen(false);
  setEditingTaskId(null);
}

  const pageTitle = activePage === "Dashboard"
      ? `${greeting}, ${profileName}`
      : tr(activePage);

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
            <strong>{tr("My Workspace")}</strong>
            <span>{tr("Personal space")}</span>
          </div>

          <ChevronDown size={16} className="muted-icon" />
        </div>

        <div className="nav-label">{tr("WORKSPACE")}</div>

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
              <span>{tr(label)}</span>

              {label === "My Tasks" && (
                <span className="nav-count">
                  {tasks.filter((task) => !task.done).length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="nav-label tools-label">{tr("PREFERENCES")}</div>

        <button
          className={`nav-item ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>{tr("Settings")}</span>
        </button>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Flame size={18} />
            </div>

            <strong>{tr("Your productivity journey")}</strong>

            <p>{tr("Small steps make big things happen.")}</p>

            <div className="upgrade-progress">
              <span style={{ width: `${progress}%` }} />
            </div>

            <small>
              {progress}% {tr("of today's tasks completed")}
            </small>
          </div>

          <div className="profile">
            <div className="profile-avatar">{profileName.charAt(0).toUpperCase()}</div>

            <div className="profile-info">
              <strong>{profileName}</strong>
              <span>{tr("Personal account")}</span>
            </div>

            <MoreHorizontal size={20} className="muted-icon" />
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
            {tr("Workspace")} <span>/</span> <strong>{tr(activePage)}</strong>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={tr("Search anything...")}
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

            <div className="top-avatar">{profileName.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          {activePage !== "Calendar" && (
          <section className="welcome-row">
            <div>
              <div className="date-label">{dateLabel}</div>

              <h1>{pageTitle}</h1>

              <p className="subtitle">
                {activePage === "Dashboard"
                  ? tr("Here's what's happening with your life today.")
                  : tr(`Your ${activePage} overview.`)}
              </p>
            </div>

            {(activePage === "Dashboard" ||
              activePage === "My Tasks") && (
              <button className="primary-button" onClick={() => addTask()}>
                <Plus size={18} />
                {tr("Add new task")}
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
                    <span>{tr("Total tasks")}</span>
                    <div className="stat-icon purple">
                      <CheckSquare size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {tasks.length}
                    <span className="stat-unit"> {tr("tasks")}</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-positive">
                      <ArrowUpRight size={14} />
                      Active list
                    </span>
                    <span>{tr("Today's workload")}</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>{tr("Completed")}</span>
                    <div className="stat-icon green">
                      <CircleCheck size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {completed}
                    <span className="stat-unit"> {tr("tasks")}</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-positive">
                      <ArrowUpRight size={14} />
                      {progress}%
                    </span>
                    <span>{tr("Completion rate")}</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>{tr("In progress")}</span>
                    <div className="stat-icon blue">
                      <Clock3 size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {tasks.length - completed}
                    <span className="stat-unit"> {tr("tasks")}</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-neutral">{tr("Keep going")}</span>
                    <span>{tr("You've got this")}</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>{tr("Completion streak")}</span>
                    <div className="stat-icon orange">
                      <Flame size={19} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {completionStreak}<span className="stat-unit"> {tr("days")}</span>
                  </div>

                  <div className="stat-foot">
                    <span className="stat-positive">{tr("On fire!")}</span>
                    <span>{tr("Consistency wins")}</span>
                  </div>
                </div>
              </section>

              <section className="dashboard-grid">
                <div className="panel tasks-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>{tr("Today's tasks")}</h2>
                      <p>{tr("Stay focused and get things done.")}</p>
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
                          {tr(item)}
                        </button>
                      )
                    )}
                  </div>

                  <div className="task-list">
                    {todayVisibleTasks.length ? (
                      todayVisibleTasks.map((task) => (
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
                            {tr(task.priority)}
                          </span>
                          <button className="task-edit-action" onClick={() => openEditTask(task)} aria-label={language === "fa" ? "ویرایش کار" : "Edit task"} title={language === "fa" ? "ویرایش کار" : "Edit task"}>
                            <Pencil size={15} />
                          </button>
                          <button className="task-delete-action" onClick={() => deleteTask(task.id)} aria-label={language === "fa" ? "حذف کار" : "Delete task"} title={language === "fa" ? "حذف کار" : "Delete task"}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="empty-state">
                        {tr("No tasks found. Add a new one!")}
                      </div>
                    )}
                  </div>

                  <button
                    className="view-all-button"
                    onClick={() => setActivePage("My Tasks")}
                  >
                    {tr("View all tasks")} <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="panel progress-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>{tr("Daily progress")}</h2>
                      <p>{tr("Your effort, visualized.")}</p>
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
                      <span>{tr("Completed")}</span>
                    </div>
                  </div>

                  <div className="progress-legend">
                    <div>
                      <span className="legend-dot purple-dot" />
                      {tr("Completed")}
                      <strong>{completed}</strong>
                    </div>

                    <div>
                      <span className="legend-dot gray-dot" />
                      {tr("Remaining")}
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
                    <h2>{tr("Recent projects")}</h2>
                    <p>{tr("Your active work, all in one place.")}</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("Projects")}
                  >
                    {tr("View all")} <ArrowUpRight size={15} />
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
                        <span>{tr("Progress")}</span>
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
                        <span>{tr("Progress")}</span>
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
                        <span>{tr("Progress")}</span>
                        <strong>20%</strong>
                      </div>
                      <div className="bar">
                        <span style={{ width: "20%" }} />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="panel activity-panel">
                <div className="panel-heading"><div><h2>{tr("Recent activity")}</h2><p>{tr("Your latest task changes.")}</p></div></div>
                <div className="activity-list">
                  {activity.slice(0, 6).length ? activity.slice(0, 6).map((item) => {
                    const labels: Record<ActivityItem["action"], string> = { created: "Task created", updated: "Task updated", completed: "Task completed", reopened: "Task reopened", deleted: "Task deleted" };
                    return <div className="activity-row" key={item.id}><span className={`activity-dot activity-${item.action}`} /><div className="activity-copy"><strong>{tr(labels[item.action])}</strong><span>{item.title}</span></div><time>{new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" }).format(new Date(item.at))}</time></div>;
                  }) : <div className="empty-state">{tr("No recent activity yet")}</div>}
                </div>
              </section>

              <footer className="footer">
                <span>LifeOS © {now.getFullYear()}</span>
                <span>{tr("One system. Your entire life.")}</span>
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
                <h2>{tr("All your tasks")}</h2>
                <p>
                  {tr("Manage your daily workload and stay organized.")}
                </p>
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>{tr("Task manager")}</h2>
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
                        {tr(item)}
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
                        {tr(task.priority)}
                      </span>
                      <button className="task-edit-action" onClick={() => openEditTask(task)} aria-label={language === "fa" ? "ویرایش کار" : "Edit task"} title={language === "fa" ? "ویرایش کار" : "Edit task"}>
                        <Pencil size={15} />
                      </button>
                      <button className="task-delete-action" onClick={() => deleteTask(task.id)} aria-label={language === "fa" ? "حذف کار" : "Delete task"} title={language === "fa" ? "حذف کار" : "Delete task"}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    {tr("No tasks found.")}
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
              onEditTask={openEditTask}
              onAddTask={(date) => addTask(date)}
            />
          )}

          {/* ANALYTICS */}
          {activePage === "Analytics" && (
            <AnalyticsPage tasks={tasks} language={language} />
          )}

          {/* PROJECTS */}
          {activePage === "Projects" && <ProjectsPage tasks={tasks} />}

          {/* NOTES */}
         {activePage === "Notes" && <NotesPage />}
        

          {/* SETTINGS */}
          {activePage === "Settings" && (
            <SettingsPage profileName={profileName} onProfileNameChange={setProfileName} />
          )}
        </div>
      </main>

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
                  <span className="task-modal-eyebrow">{tr("PLAN SOMETHING GREAT")}</span>
                  <h2 id="task-modal-title">{editingTaskId !== null ? tr("Edit task") : tr("Create a task")}</h2>
                  <p>{tr("Small steps. Big progress.")}</p>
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
                <span className="task-field-label">{tr("Task name")}</span>
                <input
                  className="task-title-input"
                  autoFocus
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                  placeholder={tr("What do you want to get done?")}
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
                <span className="task-field-label">{tr("Project")}</span>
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
                            {selected?.name || tr("Choose a project")}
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
                          <strong>{tr("No projects yet")}</strong>
                          <span>{tr("Create a project first, then select it here.")}</span>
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
                <span className="task-field-hint">{tr("Choose where this task belongs.")}</span>
              </div>

              <label className="task-modal-field">
                <span className="task-field-label">{tr("Due date")}</span>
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
                <span className="task-field-label">{tr("Priority")}</span>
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
                <span className="task-field-label">{tr("Due time")} <span className="task-optional">{tr("(optional)")}</span></span>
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
                {tr("Cancel")}
              </button>
              <button
                type="button"
                className="task-modal-submit"
                onClick={saveTask}
                disabled={!taskTitle.trim() || availableProjects.length === 0}
              >
                {editingTaskId !== null ? <Save size={17} /> : <Plus size={17} />}
                {editingTaskId !== null ? tr("Save task") : tr("Create task")}
              </button>
            </footer>
          </section>
        </div>
      )}
      <button
        type="button"
        className="lifeos-language-fab"
        onClick={toggleLanguage}
        aria-label={language === "fa" ? "Switch to English" : "تغییر زبان به فارسی"}
        title={language === "fa" ? "English" : "فارسی"}
      >
        <span className={language === "fa" ? "language-active" : ""}>Fa</span>
        <i />
        <span className={language === "en" ? "language-active" : ""}>En</span>
      </button>
    </div>
  );
}

export default App;
