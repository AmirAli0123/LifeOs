import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock3,
  Plus,
  Sun,
  Gift,
  Sparkles,
  X,
  Loader2,
} from "lucide-react";
import "./CalendarPage.css";

type Task = {
  id: number;
  title: string;
  project: string;
  time: string;
  date?: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
};

type CalendarPageProps = {
  tasks: Task[];
  onToggleTask: (id: number) => void;
  onEditTask: (task: Task) => void;
  onAddTask: (date: string) => void;
};

type ApiEvent = {
  slug: string;
  title_fa: string;
  title_en: string;
  category: string;
  is_holiday: boolean;
};

type ApiEventDay = {
  date_gregorian: string;
  events: ApiEvent[];
};

type PersonalEvent = {
  id: number;
  title: string;
  date: string;
  yearly: boolean;
  kind: "anniversary" | "personal";
};

const API_BASE = "https://www.persian-calendar.com/api";
const PERSONAL_EVENTS_KEY = "lifeos.calendar.events";

const pad = (value: number) => String(value).padStart(2, "0");

function dateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function latinDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

function calendarParts(date: Date, persian: boolean) {
  const formatter = new Intl.DateTimeFormat(
    persian ? "fa-IR-u-ca-persian" : "en-US",
    { year: "numeric", month: "numeric", day: "numeric" },
  );
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    latinDigits(parts.find((part) => part.type === type)?.value || "");
  return { year: Number(get("year")), month: Number(get("month")), day: Number(get("day")) };
}

function sameCalendarMonth(a: Date, b: Date, persian: boolean) {
  const first = calendarParts(a, persian);
  const second = calendarParts(b, persian);
  return first.year === second.year && first.month === second.month;
}

function monthBounds(date: Date, persian: boolean) {
  const first = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  while (
    sameCalendarMonth(
      new Date(first.getFullYear(), first.getMonth(), first.getDate() - 1, 12),
      date,
      persian,
    )
  ) {
    first.setDate(first.getDate() - 1);
  }

  const last = new Date(first);
  while (
    sameCalendarMonth(
      new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1, 12),
      date,
      persian,
    )
  ) {
    last.setDate(last.getDate() + 1);
  }
  return { first, last };
}

function displayDay(date: Date, persian: boolean) {
  return new Intl.DateTimeFormat(persian ? "fa-IR-u-ca-persian" : "en-US", {
    day: "numeric",
  }).format(date);
}

function displaySecondaryDay(date: Date, persian: boolean) {
  return new Intl.DateTimeFormat(persian ? "en-US" : "fa-IR-u-ca-persian", {
    day: "numeric",
  }).format(date);
}

function displayMonth(date: Date, persian: boolean) {
  return new Intl.DateTimeFormat(
    persian ? "fa-IR-u-ca-persian" : "en-US",
    { month: "long", year: "numeric" },
  ).format(date);
}

function displayFullDate(date: Date, persian: boolean) {
  return new Intl.DateTimeFormat(
    persian ? "fa-IR-u-ca-persian" : "en-US",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  ).format(date);
}

function displayOtherCalendarDate(date: Date, persian: boolean) {
  return new Intl.DateTimeFormat(
    persian ? "en-US" : "fa-IR-u-ca-persian",
    { day: "numeric", month: "short", year: "numeric" },
  ).format(date);
}

const weekdayNames = {
  persian: ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"],
  gregorian: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

function getPersonalEvents(): PersonalEvent[] {
  try {
    const saved = localStorage.getItem(PERSONAL_EVENTS_KEY);
    return saved ? (JSON.parse(saved) as PersonalEvent[]) : [];
  } catch {
    return [];
  }
}

function eventMatchesDate(event: PersonalEvent, key: string) {
  if (event.date === key) return true;
  return event.yearly && event.date.slice(5) === key.slice(5);
}

export default function CalendarPage({
  tasks,
  onToggleTask,
  onEditTask,
  onAddTask,
}: CalendarPageProps) {
  const today = new Date();
  const [persian, setPersian] = useState(() => {
    try {
      const preferences = JSON.parse(localStorage.getItem("lifeos.preferences") || "{}");
      return preferences.calendar !== "gregorian";
    } catch {
      return true;
    }
  });
  const [viewDate, setViewDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(dateKey(today));
  const [apiEvents, setApiEvents] = useState<Record<string, ApiEvent[]>>({});
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState(false);
  const [personalEvents, setPersonalEvents] = useState<PersonalEvent[]>(getPersonalEvents);
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(dateKey(today));
  const [eventYearly, setEventYearly] = useState(false);
  const [eventKind, setEventKind] = useState<"anniversary" | "personal">("anniversary");

  const { first, last } = useMemo(
    () => monthBounds(viewDate, persian),
    [viewDate, persian],
  );

  const viewParts = calendarParts(viewDate, true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadEvents() {
      setEventsLoading(true);
      setEventsError(false);
      try {
        const url = `${API_BASE}/events?year=${viewParts.year}&month_sh=${viewParts.month}`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`Calendar API returned ${response.status}`);
        const result = await response.json();
        const grouped: Record<string, ApiEvent[]> = {};
        (result.data || []).forEach((day: ApiEventDay & { events?: ApiEvent[] }) => {
          if (!day.date_gregorian) return;
          grouped[day.date_gregorian] = day.events || [];
        });
        if (active) setApiEvents(grouped);
      } catch (error) {
        if (active && !(error instanceof DOMException && error.name === "AbortError")) {
          setEventsError(true);
          setApiEvents({});
        }
      } finally {
        if (active) setEventsLoading(false);
      }
    }

    loadEvents();
    return () => {
      active = false;
      controller.abort();
    };
  }, [viewParts.year, viewParts.month]);

  useEffect(() => {
    localStorage.setItem(PERSONAL_EVENTS_KEY, JSON.stringify(personalEvents));
  }, [personalEvents]);

  const cells = useMemo(() => {
    const offset = persian ? (first.getDay() + 1) % 7 : first.getDay();
    const start = new Date(first);
    start.setDate(start.getDate() - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [first, persian]);

  const tasksByDate = useMemo(() => {
    const grouped = new Map<string, Task[]>();
    tasks.forEach((task) => {
      if (!task.date) return;
      const list = grouped.get(task.date) || [];
      list.push(task);
      grouped.set(task.date, list);
    });
    return grouped;
  }, [tasks]);

  const selectedTasks = tasksByDate.get(selectedDate) || [];
  const selectedDateObject = fromDateKey(selectedDate);
  const todayKey = dateKey(today);
  const completedCount = selectedTasks.filter((task) => task.done).length;
  const selectedApiEvents = apiEvents[selectedDate] || [];
  const selectedPersonalEvents = personalEvents.filter((event) =>
    eventMatchesDate(event, selectedDate),
  );

  function moveMonth(direction: -1 | 1) {
    const target = new Date(direction === -1 ? first : last);
    target.setDate(target.getDate() + (direction === -1 ? -1 : 1));
    setViewDate(target);
    setSelectedDate(dateKey(target));
  }

  function chooseDate(date: Date) {
    setSelectedDate(dateKey(date));
    setViewDate(date);
  }

  function savePersonalEvent() {
    if (!eventTitle.trim()) return;
    setPersonalEvents((current) => [
      ...current,
      {
        id: Date.now(),
        title: eventTitle.trim(),
        date: eventDate,
        yearly: eventYearly,
        kind: eventKind,
      },
    ]);
    setEventTitle("");
    setEventYearly(false);
    setShowEventForm(false);
    setSelectedDate(eventDate);
    setViewDate(fromDateKey(eventDate));
  }

  function removePersonalEvent(id: number) {
    setPersonalEvents((current) => current.filter((event) => event.id !== id));
  }

  const isPersianFriday = (date: Date) => date.getDay() === 5;

  return (
    <section className={`calendar-page ${persian ? "calendar-persian-view" : "calendar-english-view"}`}>
      <div className="calendar-intro">
        <div>
          <div className="calendar-eyebrow">{persian ? "زمانت، تحت کنترل تو" : "YOUR TIME, IN CONTROL"}</div>
          <h2>{persian ? "تقویم من" : "My Calendar"}</h2>
          <p>{persian ? "برنامه‌ها، تسک‌ها و مناسبت‌ها؛ همه در یک نگاه." : "Your tasks, events and important dates in one place."}</p>
          <div className="calendar-today-caption">
            <Sun size={13} />
            <span>{displayFullDate(today, persian)}</span>
            <span className="calendar-date-separator">·</span>
            <span>{displayOtherCalendarDate(today, persian)}</span>
          </div>
        </div>
        <div className="calendar-intro-actions">
          <button className="calendar-add-event-button" onClick={() => {
            setEventDate(selectedDate);
            setShowEventForm((open) => !open);
          }}>
            <Gift size={16} />
            {persian ? "افزودن مناسبت" : "Add event"}
          </button>
          <button className="calendar-add-button" onClick={() => onAddTask(selectedDate)}>
            <Plus size={17} />
            {persian ? "تسک جدید" : "Add task"}
          </button>
        </div>
      </div>

      {showEventForm && (
        <form className="calendar-event-form" onSubmit={(event) => {
          event.preventDefault();
          savePersonalEvent();
        }}>
          <div className="calendar-event-form-heading">
            <div>
              <strong>{persian ? "رویداد جدید" : "New event"}</strong>
              <span>{persian ? "سالگرد یا یک مناسبت شخصی ثبت کن." : "Save an anniversary or a personal date."}</span>
            </div>
            <button type="button" className="calendar-close-button" onClick={() => setShowEventForm(false)} aria-label="Close">
              <X size={17} />
            </button>
          </div>
          <div className="calendar-event-form-fields">
            <input value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} placeholder={persian ? "عنوان مناسبت، مثلاً تولد..." : "Event title, e.g. Birthday..."} required />
            <input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} required />
            <select value={eventKind} onChange={(event) => setEventKind(event.target.value as "anniversary" | "personal")}>
              <option value="anniversary">{persian ? "سالگرد" : "Anniversary"}</option>
              <option value="personal">{persian ? "رویداد شخصی" : "Personal event"}</option>
            </select>
            <label className="calendar-repeat-option">
              <input type="checkbox" checked={eventYearly} onChange={(event) => setEventYearly(event.target.checked)} />
              {persian ? "هر سال تکرار شود" : "Repeat every year"}
            </label>
            <button type="submit" className="calendar-save-event" disabled={!eventTitle.trim()}>
              <Plus size={15} /> {persian ? "ذخیره رویداد" : "Save event"}
            </button>
          </div>
        </form>
      )}

      <div className="calendar-layout">
        <div className="calendar-main panel">
          <div className="calendar-toolbar">
            <div className="calendar-month-navigation">
              <button className="calendar-icon-button" onClick={() => moveMonth(-1)} aria-label="Previous month">
                <ChevronLeft size={19} />
              </button>
              <div className="calendar-month-title">{displayMonth(viewDate, persian)}</div>
              <button className="calendar-icon-button" onClick={() => moveMonth(1)} aria-label="Next month">
                <ChevronRight size={19} />
              </button>
            </div>
            <div className="calendar-toolbar-actions">
              <button className="calendar-today-button" onClick={() => chooseDate(today)}>
                <Sun size={14} />
                {persian ? "امروز" : "Today"}
              </button>
              <div className="calendar-mode-switch" aria-label="Calendar type">
                <button className={persian ? "active" : ""} onClick={() => setPersian(true)}>شمسی</button>
                <button className={!persian ? "active" : ""} onClick={() => setPersian(false)}>Gregorian</button>
              </div>
            </div>
          </div>

          <div className={`calendar-grid ${persian ? "calendar-grid-persian" : ""}`}>
            {(persian ? weekdayNames.persian : weekdayNames.gregorian).map((day) => (
              <div className="calendar-weekday" key={day}>{day}</div>
            ))}
            {cells.map((date) => {
              const key = dateKey(date);
              const dayTasks = tasksByDate.get(key) || [];
              const dayApiEvents = apiEvents[key] || [];
              const dayPersonalEvents = personalEvents.filter((event) => eventMatchesDate(event, key));
              const inMonth = sameCalendarMonth(date, viewDate, persian);
              const selected = key === selectedDate;
              const isToday = key === todayKey;
              const holiday = dayApiEvents.some((event) => event.is_holiday);
              const hasEvents = dayApiEvents.length > 0 || dayPersonalEvents.length > 0;
              return (
                <button
                  type="button"
                  key={key}
                  className={[
                    "calendar-day",
                    !inMonth ? "outside-month" : "",
                    selected ? "selected" : "",
                    isToday ? "is-today" : "",
                    holiday ? "is-holiday" : "",
                    isPersianFriday(date) && persian ? "is-weekend" : "",
                  ].filter(Boolean).join(" ")}
                  onClick={() => chooseDate(date)}
                >
                  <span className="calendar-day-topline">
                    <span className="calendar-day-number">{displayDay(date, persian)}</span>
                    <span className="calendar-secondary-number">{displaySecondaryDay(date, persian)}</span>
                  </span>
                  {hasEvents && (
                    <span className="calendar-event-label">
                      {dayApiEvents[0]?.title_fa || dayPersonalEvents[0]?.title}
                    </span>
                  )}
                  <span className="calendar-day-meta">
                    <span className="calendar-indicators">
                      {dayTasks.length > 0 && <i className="calendar-indicator task-indicator" />}
                      {hasEvents && <i className={`calendar-indicator event-indicator ${holiday ? "holiday-indicator" : ""}`} />}
                    </span>
                    {dayTasks.length > 0 && <span className="calendar-task-count">{dayTasks.length}</span>}
                  </span>
                  {isToday && <span className="calendar-today-marker" />}
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span><i className="calendar-indicator task-indicator" /> {persian ? "تسک" : "Tasks"}</span>
            <span><i className="calendar-indicator event-indicator" /> {persian ? "مناسبت" : "Event"}</span>
            <span><i className="calendar-indicator holiday-indicator" /> {persian ? "تعطیل رسمی" : "Public holiday"}</span>
            <span className="calendar-api-status">
              {eventsLoading ? <><Loader2 size={12} className="calendar-spin" /> {persian ? "دریافت مناسبت‌ها..." : "Loading events..."}</> :
                eventsError ? (persian ? "مناسبت‌های آنلاین در دسترس نیستند" : "Online events unavailable") :
                  (persian ? "مناسبت‌ها به‌روز هستند" : "Events are up to date")}
            </span>
          </div>
          <div className="calendar-attribution">
            <a href="https://www.persian-calendar.com/" target="_blank" rel="noreferrer">Persian-Calendar.com</a>
            <span>{persian ? "منبع مناسبت‌ها و تعطیلات" : "Events and holidays source"}</span>
          </div>
        </div>

        <aside className="calendar-agenda panel">
          <div className="agenda-heading">
            <div>
              <span className="agenda-kicker">{persian ? "برنامه روزانه" : "YOUR AGENDA"}</span>
              <h3>{displayFullDate(selectedDateObject, persian)}</h3>
              <p className="agenda-secondary-date">{displayOtherCalendarDate(selectedDateObject, persian)}</p>
            </div>
            <span className="agenda-date-icon"><CalendarDays size={18} /></span>
          </div>

          <div className="agenda-summary">
            <div><strong>{selectedTasks.length}</strong><span>{persian ? "تسک" : "Tasks"}</span></div>
            <div><strong>{completedCount}</strong><span>{persian ? "انجام‌شده" : "Done"}</span></div>
            <div><strong>{selectedTasks.length - completedCount}</strong><span>{persian ? "باقی‌مانده" : "Left"}</span></div>
          </div>

          {(selectedApiEvents.length > 0 || selectedPersonalEvents.length > 0) && (
            <div className="agenda-events">
              <div className="agenda-section-title"><Sparkles size={14} /> {persian ? "مناسبت‌ها" : "Events"}</div>
              {selectedApiEvents.map((event, index) => (
                <div className={`agenda-event ${event.is_holiday ? "official-holiday" : ""}`} key={`${event.slug}-${index}`}>
                  <span className="agenda-event-icon"><Gift size={14} /></span>
                  <span className="agenda-event-title">{persian ? event.title_fa : event.title_en}</span>
                  {event.is_holiday && <span className="agenda-holiday-tag">{persian ? "تعطیل" : "Holiday"}</span>}
                </div>
              ))}
              {selectedPersonalEvents.map((event) => (
                <div className="agenda-event personal-event" key={event.id}>
                  <span className="agenda-event-icon"><Gift size={14} /></span>
                  <span className="agenda-event-title">{event.title}{event.yearly ? <small>{persian ? "سالانه" : "Yearly"}</small> : null}</span>
                  <button className="agenda-remove-event" onClick={() => removePersonalEvent(event.id)} aria-label={persian ? "حذف رویداد" : "Delete event"}><X size={13} /></button>
                </div>
              ))}
            </div>
          )}

          <div className="agenda-section-title agenda-tasks-title"><CircleCheck size={14} /> {persian ? "تسک‌های این روز" : "Tasks for this day"}</div>
          <div className="agenda-task-list">
            {selectedTasks.length ? selectedTasks
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((task) => (
                <div className={`agenda-task ${task.done ? "is-done" : ""}`} key={task.id}>
                  <button
                    className="agenda-task-check"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.done ? "Mark task incomplete" : "Complete task"}
                  >
                    {task.done ? <CircleCheck size={20} /> : <Circle size={20} />}
                  </button>
                  <div className="agenda-task-content">
                    <strong>{task.title}</strong>
                    <span>{task.project}</span>
                    <small><Clock3 size={12} /> {task.time}</small>
                  </div>
                  <span className={`agenda-priority priority-${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>
                  <button className="agenda-edit-task" onClick={() => onEditTask(task)} aria-label={persian ? "ویرایش تسک" : "Edit task"} title={persian ? "ویرایش تسک" : "Edit task"}>✎</button>
                </div>
              )) : (
              <div className="agenda-empty">
                <div className="agenda-empty-icon"><CalendarDays size={23} /></div>
                <strong>{persian ? "تسکی برای این روز نیست" : "No tasks planned"}</strong>
                <span>{persian ? "این روز هنوز خالی است. می‌توانی برنامه‌ای به آن اضافه کنی." : "This day is still open. Add something to your schedule."}</span>
                <button onClick={() => onAddTask(selectedDate)}><Plus size={15} /> {persian ? "افزودن تسک" : "Add a task"}</button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
