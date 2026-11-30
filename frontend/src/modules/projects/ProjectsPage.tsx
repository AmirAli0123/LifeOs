import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  Pencil,
  Trash2,
  X,
  Save,
  CheckCircle2,
  Circle,
  ListTodo,
} from "lucide-react";
import "./ProjectsPage.css";

type Project = {
  id: number;
  name: string;
  description: string;
  color: string;
  createdAt: string;
};

type StoredTask = {
  id: number;
  title: string;
  project?: string;
  projectId?: number;
  done: boolean;
};

const PROJECTS_KEY = "lifeos.projects";
const TASKS_KEY = "lifeos.tasks";

const starterProjects: Project[] = [
  {
    id: 1,
    name: "LifeOS",
    description: "Your personal operating system.",
    color: "#9b7cff",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Study",
    description: "Learning goals and study sessions.",
    color: "#55a6ff",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Personal",
    description: "Personal goals and everyday plans.",
    color: "#42c99a",
    createdAt: new Date().toISOString(),
  },
];

const projectColors = ["#9b7cff", "#55a6ff", "#42c99a", "#f0a34a", "#ed7095"];

function readTasks(): StoredTask[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    return raw ? (JSON.parse(raw) as StoredTask[]) : [];
  } catch {
    return [];
  }
}

function ProjectsPage() {
  const fa = document.documentElement.lang === "fa";
  const tr = (value: string) => fa ? ({
    'Bring your work together': 'پروژه\u200cهایت را یک\u200cجا جمع کن',
    'Organize related tasks and track progress across your projects.': 'کارهای مرتبط را سازمان\u200cدهی کن و پیشرفت پروژه\u200cهایت را ببین.',
    'Create project': 'ساخت پروژه',
    'projects': 'پروژه',
    'No linked tasks yet': 'هنوز کاری به این پروژه وصل نشده',
    'Create your first project': 'اولین پروژه‌ات را بساز',
    'Search projects...': 'جست\u200cوجوی پروژه\u200cها...',
    'No projects found': 'پروژه\u200cای پیدا نشد',
    'Try a different search or create a new project.': 'عبارت دیگری جست\u200cوجو کن یا پروژه جدیدی بساز.',
    'Edit project': 'ویرایش پروژه',
    'Create a project': 'ساخت پروژه',
    'Give this project a name and a little context.': 'برای پروژه\u200cات یک نام و توضیح کوتاه انتخاب کن.',
    'Project name': 'نام پروژه',
    'Description': 'توضیحات',
    'Project color': 'رنگ پروژه',
    'Cancel': 'لغو',
    'Save changes': 'ذخیره تغییرات',
    'Create': 'ساختن',
    'e.g. Website redesign': 'مثلاً طراحی دوباره وب\u200cسایت',
    'What is this project about?': 'این پروژه درباره چیست؟'
  } as Record<string, string>)[value] || value : value;

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_KEY);
      return saved ? (JSON.parse(saved) as Project[]) : starterProjects;
    } catch {
      return starterProjects;
    }
  });

  const [tasks] = useState<StoredTask[]>(readTasks);
  const [search, setSearch] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(projectColors[0]);

  useEffect(() => {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query)
    );
  }, [projects, search]);

  function openCreate() {
    setEditingProject(null);
    setName("");
    setDescription("");
    setColor(projectColors[0]);
    setIsEditorOpen(true);
  }

  function openEdit(project: Project) {
    setEditingProject(project);
    setName(project.name);
    setDescription(project.description);
    setColor(project.color);
    setIsEditorOpen(true);
  }

  function closeEditor() {
    setIsEditorOpen(false);
    setEditingProject(null);
  }

  function saveProject() {
    const cleanName = name.trim();
    if (!cleanName) {
      window.alert("Please enter a project name.");
      return;
    }

    const duplicate = projects.some(
      (project) =>
        project.name.toLowerCase() === cleanName.toLowerCase() &&
        project.id !== editingProject?.id
    );

    if (duplicate) {
      window.alert("A project with this name already exists.");
      return;
    }

    if (editingProject) {
      setProjects((current) =>
        current.map((project) =>
          project.id === editingProject.id
            ? { ...project, name: cleanName, description: description.trim(), color }
            : project
        )
      );
    } else {
      const newProject: Project = {
        id: Date.now(),
        name: cleanName,
        description: description.trim(),
        color,
        createdAt: new Date().toISOString(),
      };
      setProjects((current) => [newProject, ...current]);
    }

    closeEditor();
  }

  function deleteProject(project: Project) {
    const relatedTasks = tasks.filter(
      (task) => task.project?.toLowerCase() === project.name.toLowerCase()
    ).length;

    const message =
      relatedTasks > 0
        ? `Delete "${project.name}"? Its ${relatedTasks} task(s) will remain in your task list, but won't be counted under a project.`
        : `Are you sure you want to delete "${project.name}"?`;

    if (!window.confirm(message)) return;
    setProjects((current) => current.filter((item) => item.id !== project.id));
  }

  function getProjectTasks(project: Project) {
  return tasks.filter(
    (task) =>
      task.projectId === project.id ||
      (!task.projectId &&
        task.project?.toLowerCase() === project.name.toLowerCase())
  );
}

  return (
    <section className="projects-page">
      <div className="projects-toolbar">
        <div>
          <h2>{tr('Bring your work together')}</h2>
          <p>{tr('Organize related tasks and track progress across your projects.')}</p>
        </div>
        <button className="projects-create-button" onClick={openCreate}>
          <Plus size={18} />
          {tr("Create project")}
        </button>
      </div>

      <div className="projects-search">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={tr('Search projects...')}
        />
        <span>{filteredProjects.length} {tr("projects")}</span>
      </div>

      {filteredProjects.length > 0 ? (
        <div className="projects-grid">
          {filteredProjects.map((project) => {
            const projectTasks = getProjectTasks(project);
            const completed = projectTasks.filter((task) => task.done).length;
            const progress = projectTasks.length
              ? Math.round((completed / projectTasks.length) * 100)
              : 0;

            return (
              <article className="project-card" key={project.id}>
                <div className="project-card-top">
                  <div
                    className="project-icon"
                    style={{ backgroundColor: `${project.color}22`, color: project.color }}
                  >
                    <FolderKanban size={21} />
                  </div>
                  <div className="project-card-actions">
                    <button onClick={() => openEdit(project)} aria-label={`Edit ${project.name}`} title={tr('Edit project')}>
                      <Pencil size={15} />
                    </button>
                    <button
                      className="project-delete"
                      onClick={() => deleteProject(project)}
                      aria-label={`Delete ${project.name}`}
                      title="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3>{project.name}</h3>
                <p className="project-description">
                  {project.description || "No description added yet."}
                </p>

                <div className="project-task-summary">
                  <span><ListTodo size={15} /> {projectTasks.length} tasks</span>
                  <span><CheckCircle2 size={15} /> {completed} completed</span>
                </div>

                <div className="project-progress-heading">
                  <span>Progress</span>
                  <strong>{progress}%</strong>
                </div>
                <div className="project-progress-track">
                  <span
                    style={{
                      width: `${progress}%`,
                      backgroundColor: project.color,
                    }}
                  />
                </div>

                {projectTasks.length === 0 && (
                  <div className="project-no-tasks">
                    <Circle size={13} />
                    {tr("No linked tasks yet")}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="projects-empty">
          <div className="projects-empty-icon"><FolderKanban size={28} /></div>
          <h3>{tr('No projects found')}</h3>
          <p>{tr('Try a different search or create a new project.')}</p>
          <button className="projects-create-button" onClick={openCreate}>
            <Plus size={17} /> {tr("Create your first project")}
          </button>
        </div>
      )}

      {isEditorOpen && (
        <div className="project-modal-overlay" onClick={closeEditor}>
          <div className="project-modal" onClick={(event) => event.stopPropagation()}>
            <div className="project-modal-header">
              <div>
                <h2>{editingProject ? tr("Edit project") : tr("Create a project") }</h2>
                <p>{tr('Give this project a name and a little context.')}</p>
              </div>
              <button onClick={closeEditor} aria-label="Close editor"><X size={20} /></button>
            </div>

            <label className="project-field">
              <span>{tr('Project name')}</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={tr('e.g. Website redesign')}
                autoFocus
              />
            </label>

            <label className="project-field">
              <span>{tr('Description')}</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={tr('What is this project about?')}
                rows={4}
              />
            </label>

            <div className="project-field">
              <span>{tr('Project color')}</span>
              <div className="project-color-options">
                {projectColors.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={color === option ? "selected" : ""}
                    style={{ backgroundColor: option }}
                    onClick={() => setColor(option)}
                    aria-label={`Choose ${option}`}
                  />
                ))}
              </div>
            </div>

            <div className="project-modal-footer">
              <button className="project-cancel-button" onClick={closeEditor}>{tr('Cancel')}</button>
              <button className="projects-create-button" onClick={saveProject}>
                <Save size={16} />
                Save project
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProjectsPage;
