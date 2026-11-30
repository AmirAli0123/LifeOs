import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  FolderKanban,
  Info,
  Sparkles,
  Target,
} from "lucide-react";
import "./AnalyticsPage.css";

type AnalyticsTask = {
  id: number;
  title: string;
  project: string;
  date?: string;
  done: boolean;
  completedAt?: string;
};

type Period = "week" | "month" | "year";

const copy = {
  en: {
    eyebrow: "YOUR PERSONAL INSIGHTS",
    title: "Life Analytics",
    subtitle: "A clearer view of your progress, habits and momentum.",
    week: "Week",
    month: "Month",
    year: "Year",
    completed: "Completed tasks",
    total: "Total tasks",
    completion: "Completion rate",
    activeDays: "Active days",
    thisPeriod: "in this period",
    completionActivity: "Completion activity",
    activityHint: "Tasks you mark as complete will appear here over time.",
    byProject: "Progress by project",
    projectHint: "Completed tasks grouped by project.",
    focusTime: "Focus time",
    notTracked: "Not tracked yet",
    focusHint: "Focus sessions can be added in a future update.",
    habits: "Habit consistency",
    habitsHint: "Habit tracking is not set up yet.",
    noCompletions: "No completion activity in this period",
    noProjects: "No completed project tasks yet",
    bestDay: "Most productive day",
    previous: "vs previous period",
    up: "up",
    down: "down",
    tasks: "tasks",
    days: "days",
    completedOf: "completed out of",
    dataNote: "Period totals use task due dates; completion activity uses recorded completion timestamps. Older completed tasks without a completion timestamp appear in period totals only when their due date falls in the selected period.",
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
    sunday: "Sun",
    jan: "Jan", feb: "Feb", mar: "Mar", apr: "Apr", may: "May", jun: "Jun",
    jul: "Jul", aug: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dec: "Dec",
    weekLabel: "W",
  },
  fa: {
    eyebrow: "نگاهی به عملکرد شخصی تو",
    title: "تحلیل عملکرد",
    subtitle: "نمایی روشن‌تر از پیشرفت، عادت‌ها و روند فعالیتت.",
    week: "هفته",
    month: "ماه",
    year: "سال",
    completed: "کارهای انجام‌شده",
    total: "مجموع کارها",
    completion: "درصد تکمیل",
    activeDays: "روزهای فعال",
    thisPeriod: "در این بازه",
    completionActivity: "روند انجام کارها",
    activityHint: "کارهایی که از این به بعد تکمیل کنی، به‌مرور در این نمودار ثبت می‌شوند.",
    byProject: "پیشرفت بر اساس پروژه",
    projectHint: "تعداد کارهای تکمیل‌شده در هر پروژه.",
    focusTime: "زمان تمرکز",
    notTracked: "هنوز ثبت نمی‌شود",
    focusHint: "ثبت جلسه‌های تمرکز در به‌روزرسانی آینده اضافه می‌شود.",
    habits: "پایداری عادت‌ها",
    habitsHint: "هنوز بخش پیگیری عادت‌ها راه‌اندازی نشده است.",
    noCompletions: "در این بازه فعالیت تکمیل‌شده‌ای ثبت نشده",
    noProjects: "هنوز کاری از پروژه‌ها تکمیل نشده",
    bestDay: "پربازده‌ترین روز",
    previous: "نسبت به بازه قبل",
    up: "بیشتر",
    down: "کمتر",
    tasks: "کار",
    days: "روز",
    completedOf: "تکمیل‌شده از",
    dataNote: "مجموع کارها بر اساس تاریخ سررسید و روند تکمیل بر اساس زمان ثبت‌شده تکمیل محاسبه می‌شود. کارهای قدیمی فاقد زمان تکمیل فقط در صورتی در آمار بازه می‌آیند که تاریخ سررسیدشان داخل همان بازه باشد.",
    monday: "دوشنبه",
    tuesday: "سه‌شنبه",
    wednesday: "چهارشنبه",
    thursday: "پنجشنبه",
    friday: "جمعه",
    saturday: "شنبه",
    sunday: "یکشنبه",
    jan: "فرو", feb: "ارد", mar: "خرد", apr: "تیر", may: "مرد", jun: "شهر",
    jul: "مهر", aug: "آبا", sep: "آذر", oct: "دی", nov: "بهم", dec: "اسف",
    weekLabel: "ه",
  },
};

const dayKeys = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;
const monthKeys = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function AnalyticsPage({ tasks, language }: { tasks: AnalyticsTask[]; language: "en" | "fa" }) {
  const [period, setPeriod] = useState<Period>("week");
  const fa = language === "fa";
  const t = copy[language];
  const now = new Date();

  const range = useMemo(() => {
    const start = new Date(now);
    const end = new Date(now);
    if (period === "week") {
      start.setDate(start.getDate() - 6);
    } else if (period === "month") {
      start.setDate(1);
    } else {
      start.setMonth(0, 1);
    }
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }, [period, dateKey(now)]);

  const completedTasks = tasks.filter((task) => task.done);
  const periodCompletions = completedTasks.filter((task) => {
    if (!task.completedAt) return false;
    const completedDate = new Date(task.completedAt);
    return completedDate >= range.start && completedDate <= range.end;
  });

  const previousRange = useMemo(() => {
    const start = new Date(range.start);
    const end = new Date(range.end);
    if (period === "week") {
      start.setDate(start.getDate() - 7);
      end.setDate(end.getDate() - 7);
    } else if (period === "month") {
      const previousMonthStart = new Date(range.start.getFullYear(), range.start.getMonth() - 1, 1);
      const previousMonthLastDay = new Date(previousMonthStart.getFullYear(), previousMonthStart.getMonth() + 1, 0).getDate();
      start.setTime(previousMonthStart.getTime());
      end.setTime(new Date(
        previousMonthStart.getFullYear(),
        previousMonthStart.getMonth(),
        Math.min(now.getDate(), previousMonthLastDay),
        23, 59, 59, 999
      ).getTime());
    } else {
      start.setFullYear(start.getFullYear() - 1);
      end.setFullYear(end.getFullYear() - 1);
    }
    return { start, end };
  }, [range, period, now.getDate()]);

  const previousCompletions = completedTasks.filter((task) => {
    if (!task.completedAt) return false;
    const date = new Date(task.completedAt);
    return date >= previousRange.start && date <= previousRange.end;
  }).length;

  const delta = periodCompletions.length - previousCompletions;
  const rangeStartKey = dateKey(range.start);
  const rangeEndKey = dateKey(range.end);
  const periodTasks = tasks.filter((task) => {
    if (!task.date) return false;
    return task.date >= rangeStartKey && task.date <= rangeEndKey;
  });
  const periodCompletedTasks = periodTasks.filter((task) => task.done);
  const completionRate = periodTasks.length
    ? Math.round((periodCompletedTasks.length / periodTasks.length) * 100)
    : 0;
  const activeDayKeys = new Set(periodCompletions.map((task) => dateKey(new Date(task.completedAt!))));
  const projectCounts = Object.entries(
    periodCompletions.reduce<Record<string, number>>((result, task) => {
      result[task.project || (fa ? "بدون پروژه" : "Unassigned")] =
        (result[task.project || (fa ? "بدون پروژه" : "Unassigned")] || 0) + 1;
      return result;
    }, {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const buckets = useMemo(() => {
    if (period === "week") {
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(range.start);
        date.setDate(date.getDate() + index);
        const count = periodCompletions.filter((task) => dateKey(new Date(task.completedAt!)) === dateKey(date)).length;
        const key = dayKeys[date.getDay()];
        return { label: fa ? ["ی","د","س","چ","پ","ج","ش"][date.getDay()] : t[key], count, fullDate: date };
      });
    }
    if (period === "month") {
      const totalWeeks = Math.ceil(now.getDate() / 7);
      return Array.from({ length: totalWeeks }, (_, index) => {
        const weekStart = new Date(range.start);
        weekStart.setDate(index * 7 + 1);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const count = periodCompletions.filter((task) => {
          const date = new Date(task.completedAt!);
          return date >= weekStart && date <= weekEnd;
        }).length;
        return { label: `${t.weekLabel}${index + 1}`, count, fullDate: weekStart };
      });
    }
    return Array.from({ length: 12 }, (_, month) => ({
      label: fa ? new Intl.DateTimeFormat("fa-IR", { month: "short" }).format(new Date(now.getFullYear(), month, 1)) : t[monthKeys[month]],
      count: periodCompletions.filter((task) => new Date(task.completedAt!).getMonth() === month).length,
      fullDate: new Date(now.getFullYear(), month, 1),
    }));
  }, [period, range, periodCompletions, fa, t, now.getFullYear(), now.getDate()]);

  const maxCount = Math.max(1, ...buckets.map((bucket) => bucket.count));
  const bestBucket = buckets.reduce((best, bucket) => bucket.count > best.count ? bucket : best, buckets[0]);
  const number = (value: number) => new Intl.NumberFormat(fa ? "fa-IR" : "en-US").format(value);

  return (
    <section className="analytics-page" dir={fa ? "rtl" : "ltr"}>
      <div className="analytics-intro">
        <div>
          <span className="analytics-eyebrow"><Sparkles size={13} /> {t.eyebrow}</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>
        <div className="analytics-period" role="group" aria-label="Analytics period">
          {(["week", "month", "year"] as Period[]).map((item) => (
            <button key={item} className={period === item ? "selected" : ""} onClick={() => setPeriod(item)}>
              {t[item]}
            </button>
          ))}
        </div>
      </div>

      <div className="analytics-stat-grid">
        <article className="analytics-stat-card accent-violet">
          <div className="analytics-stat-icon"><CheckCircle2 size={19} /></div>
          <span>{t.completed}</span>
          <strong>{number(periodCompletions.length)}</strong>
          <small>{number(periodTasks.length)} {t.completedOf} {t.total.toLowerCase()}</small>
        </article>
        <article className="analytics-stat-card accent-blue">
          <div className="analytics-stat-icon"><Target size={19} /></div>
          <span>{t.completion}</span>
          <strong>{number(completionRate)}%</strong>
          <small>{t.thisPeriod}</small>
        </article>
        <article className="analytics-stat-card accent-green">
          <div className="analytics-stat-icon"><CalendarDays size={19} /></div>
          <span>{t.activeDays}</span>
          <strong>{number(activeDayKeys.size)}</strong>
          <small>{t.days} · {t.thisPeriod}</small>
        </article>
        <article className="analytics-stat-card accent-orange">
          <div className="analytics-stat-icon"><Flame size={19} /></div>
          <span>{t.bestDay}</span>
          <strong className="analytics-best-value">{bestBucket?.count ? bestBucket.label : "—"}</strong>
          <small>{bestBucket?.count ? `${number(bestBucket.count)} ${t.tasks}` : t.noCompletions}</small>
        </article>
      </div>

      <div className="analytics-main-grid">
        <article className="analytics-panel analytics-activity-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3><Activity size={17} /> {t.completionActivity}</h3>
              <p>{t.activityHint}</p>
            </div>
            <div className={`analytics-change ${delta >= 0 ? "positive" : "negative"}`}>
              {delta >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
              {delta > 0 ? "+" : ""}{number(delta)} <span>{t.previous}</span>
            </div>
          </div>
          <div className="analytics-chart" aria-label={t.completionActivity}>
            {buckets.map((bucket, index) => (
              <div className="analytics-bar-column" key={`${bucket.label}-${index}`}>
                <span className="analytics-bar-value">{bucket.count ? number(bucket.count) : ""}</span>
                <div className="analytics-bar-track">
                  <div className="analytics-bar-fill" style={{ height: `${bucket.count ? Math.max(8, (bucket.count / maxCount) * 100) : 0}%` }} />
                </div>
                <span className="analytics-bar-label">{bucket.label}</span>
              </div>
            ))}
          </div>
          {!periodCompletions.length && <div className="analytics-empty"><Info size={15} /> {t.noCompletions}</div>}
        </article>

        <article className="analytics-panel analytics-project-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3><FolderKanban size={17} /> {t.byProject}</h3>
              <p>{t.projectHint}</p>
            </div>
          </div>
          {projectCounts.length ? (
            <div className="analytics-project-list">
              {projectCounts.map(([name, count], index) => (
                <div className="analytics-project-row" key={name}>
                  <div className={`analytics-project-dot dot-${index}`} />
                  <div className="analytics-project-name">{name}</div>
                  <div className="analytics-project-meter"><span style={{ width: `${(count / projectCounts[0][1]) * 100}%` }} /></div>
                  <strong>{number(count)}</strong>
                </div>
              ))}
            </div>
          ) : <div className="analytics-empty"><Info size={15} /> {t.noProjects}</div>}
        </article>
      </div>

      <div className="analytics-secondary-grid">
        <article className="analytics-feature-card">
          <div className="analytics-feature-icon focus"><Clock3 size={20} /></div>
          <div>
            <span>{t.focusTime}</span>
            <strong>{t.notTracked}</strong>
            <p>{t.focusHint}</p>
          </div>
        </article>
        <article className="analytics-feature-card">
          <div className="analytics-feature-icon habits"><Flame size={20} /></div>
          <div>
            <span>{t.habits}</span>
            <strong>{t.notTracked}</strong>
            <p>{t.habitsHint}</p>
          </div>
        </article>
      </div>

      <div className="analytics-data-note"><Info size={15} /> {t.dataNote}</div>
    </section>
  );
}

export default AnalyticsPage;
