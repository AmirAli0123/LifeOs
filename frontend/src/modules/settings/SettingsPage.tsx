import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Sun, Moon, Languages, CalendarDays, Bell, Database,
  Download, RotateCcw, Check, Monitor, ShieldCheck, UserRound,
} from "lucide-react";
import "./SettingsPage.css";

type Theme = "dark" | "light";
type Language = "en" | "fa";

type Preferences = {
  theme: Theme;
  language: Language;
  weekStart: "saturday" | "sunday";
  calendar: "jalali" | "gregorian";
  notifications: boolean;
  taskReminders: boolean;
  compactMode: boolean;
  reduceMotion: boolean;
};

const STORAGE_KEY = "lifeos.preferences";

const defaults: Preferences = {
  theme: "dark",
  language: "en",
  weekStart: "saturday",
  calendar: "jalali",
  notifications: true,
  taskReminders: true,
  compactMode: false,
  reduceMotion: false,
};

function readPreferences(): Preferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  } catch {
    return defaults;
  }
}

function applyPreferences(value: Preferences) {
  document.documentElement.dataset.theme = value.theme;
  document.documentElement.lang = value.language;
  document.documentElement.dir = value.language === "fa" ? "rtl" : "ltr";
  document.documentElement.dataset.compact = String(value.compactMode);
  document.documentElement.dataset.reduceMotion = String(value.reduceMotion);
  window.dispatchEvent(new Event("lifeos-language-change"));
}

function SettingRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Sun;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="setting-row">
      <div className="setting-row-icon"><Icon size={18} /></div>
      <div className="setting-row-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <div className="setting-row-control">{children}</div>
    </div>
  );
}

export default function SettingsPage({
  profileName,
  onProfileNameChange,
}: {
  profileName: string;
  onProfileNameChange: (name: string) => void;
}) {
  const [preferences, setPreferences] = useState<Preferences>(readPreferences);
  const [savedLabel, setSavedLabel] = useState(false);

  useEffect(() => {
    applyPreferences(preferences);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    setSavedLabel(true);
    const timeout = window.setTimeout(() => setSavedLabel(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [preferences]);

  const fa = preferences.language === "fa";
  const copy = fa ? {
    eyebrow: "PERSONALIZE YOUR WORKSPACE",
    title: "تنظیمات",
    subtitle: "محیط LifeOS را مطابق سلیقه‌ات تنظیم کن.",
    profile: "پروفایل",
    profileDesc: "نامی که در فضای کاری نمایش داده می‌شود.",
    displayName: "نام نمایشی",
    appearance: "ظاهر برنامه",
    appearanceDesc: "رنگ‌ها و نحوه نمایش محیط کار",
    theme: "پوسته",
    themeDesc: "بین حالت تاریک و روشن انتخاب کن.",
    dark: "تاریک",
    light: "روشن",
    language: "زبان برنامه",
    languageDesc: "زبان و جهت نمایش رابط کاربری",
    english: "English",
    persian: "فارسی",
    calendar: "تقویم",
    calendarDesc: "تنظیمات پیش‌فرض نمایش تاریخ",
    calendarType: "نوع تقویم پیش‌فرض",
    jalali: "شمسی",
    gregorian: "میلادی",
    weekStart: "شروع هفته",
    saturday: "شنبه",
    sunday: "یکشنبه",
    notifications: "اعلان‌ها",
    notificationsDesc: "مدیریت یادآوری‌ها و اعلان‌های برنامه",
    enableNotifications: "فعال بودن اعلان‌ها",
    enableNotificationsDesc: "اجازه نمایش اعلان‌های برنامه",
    reminders: "یادآوری تسک‌ها",
    remindersDesc: "یادآوری برای کارهای برنامه‌ریزی‌شده",
    workspace: "تجربه کاربری",
    workspaceDesc: "تنظیمات جزئی برای محیط کار",
    compact: "نمای فشرده",
    compactDesc: "فاصله کمتر بین کارت‌ها و ردیف‌ها",
    motion: "کاهش انیمیشن‌ها",
    motionDesc: "حرکت‌ها و جلوه‌های متحرک کمتر",
    data: "داده‌ها و حریم خصوصی",
    dataDesc: "داده‌های LifeOS فعلاً روی همین مرورگر ذخیره می‌شوند.",
    local: "ذخیره‌سازی محلی",
    localDesc: "تسک‌ها، پروژه‌ها و یادداشت‌ها روی دستگاه تو می‌مانند.",
    export: "خروجی گرفتن از داده‌ها",
    exportDesc: "یک نسخه JSON از اطلاعات ذخیره‌شده بساز.",
    exportButton: "دریافت خروجی",
    reset: "بازنشانی تنظیمات",
    resetDesc: "فقط ترجیحات برنامه به حالت پیش‌فرض برمی‌گردند؛ داده‌ها پاک نمی‌شوند.",
    resetButton: "بازنشانی",
    saved: "ذخیره شد",
    footer: "تنظیمات به‌صورت خودکار ذخیره می‌شوند.",
    confirm: "تنظیمات به حالت پیش‌فرض برگردند؟ داده‌های تسک، پروژه و یادداشت پاک نمی‌شوند.",
  } : {
    eyebrow: "PERSONALIZE YOUR WORKSPACE",
    title: "Settings",
    subtitle: "Make LifeOS feel the way you work best.",
    profile: "Profile",
    profileDesc: "The name shown across your workspace.",
    displayName: "Display name",
    appearance: "Appearance",
    appearanceDesc: "Colors and visual preferences",
    theme: "Theme",
    themeDesc: "Choose between dark and light mode.",
    dark: "Dark",
    light: "Light",
    language: "App language",
    languageDesc: "Interface language and layout direction",
    english: "English",
    persian: "فارسی",
    calendar: "Calendar",
    calendarDesc: "Default date and calendar preferences",
    calendarType: "Default calendar",
    jalali: "Persian",
    gregorian: "Gregorian",
    weekStart: "Week starts on",
    saturday: "Saturday",
    sunday: "Sunday",
    notifications: "Notifications",
    notificationsDesc: "Manage app alerts and reminders",
    enableNotifications: "Enable notifications",
    enableNotificationsDesc: "Allow LifeOS to show notifications",
    reminders: "Task reminders",
    remindersDesc: "Reminders for scheduled tasks",
    workspace: "Workspace",
    workspaceDesc: "Fine-tune your working experience",
    compact: "Compact mode",
    compactDesc: "Reduce spacing between cards and rows",
    motion: "Reduce motion",
    motionDesc: "Use fewer animations and transitions",
    data: "Data & privacy",
    dataDesc: "LifeOS currently stores data in this browser.",
    local: "Local storage",
    localDesc: "Tasks, projects and notes stay on this device.",
    export: "Export your data",
    exportDesc: "Create a JSON backup of your saved information.",
    exportButton: "Export data",
    reset: "Reset preferences",
    resetDesc: "Restore app preferences only. Your saved data will not be deleted.",
    resetButton: "Reset",
    saved: "Saved",
    footer: "Your preferences are saved automatically.",
    confirm: "Reset preferences to defaults? Your tasks, projects and notes will stay safe.",
  };

  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  function exportData() {
    const keys = [
      "lifeos.tasks",
      "lifeos.projects",
      "lifeos.notes",
      "lifeos.calendar.events",
      "lifeos.profile.name",
      STORAGE_KEY,
    ];
    const backup: Record<string, unknown> = {
      product: "LifeOS",
      exportedAt: new Date().toISOString(),
      data: {},
    };
    const data = backup.data as Record<string, unknown>;
    keys.forEach((key) => {
      const value = localStorage.getItem(key);
      if (value !== null) {
        try { data[key] = JSON.parse(value); }
        catch { data[key] = value; }
      }
    });
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `lifeos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function resetPreferences() {
    if (!window.confirm(copy.confirm)) return;
    setPreferences(defaults);
  }

  return (
    <section className={`settings-page ${fa ? "settings-rtl" : ""}`}>
      <header className="settings-intro">
        <div>
          <span className="settings-eyebrow">{copy.eyebrow}</span>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <span className="settings-save-state">
          <Check size={14} /> {savedLabel ? copy.saved : " "}
        </span>
      </header>

      <section className="settings-section">
        <div className="settings-section-heading">
          <span className="settings-section-icon"><UserRound size={17} /></span>
          <div><h2>{copy.profile}</h2><p>{copy.profileDesc}</p></div>
        </div>
        <div className="settings-card">
          <div className="setting-row">
            <div className="setting-row-icon"><UserRound size={18} /></div>
            <div className="setting-row-copy">
              <strong>{copy.displayName}</strong>
              <span>{copy.profileDesc}</span>
            </div>
            <div className="setting-row-control">
              <input
                className="settings-profile-input"
                type="text"
                value={profileName}
                maxLength={32}
                aria-label={copy.displayName}
                onChange={(event) => onProfileNameChange(event.target.value)}
                onBlur={() => onProfileNameChange(profileName.trim() || "AmirAli")}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <span className="settings-section-icon"><Sun size={17} /></span>
          <div><h2>{copy.appearance}</h2><p>{copy.appearanceDesc}</p></div>
        </div>
        <div className="settings-card">
          <SettingRow icon={Monitor} title={copy.theme} description={copy.themeDesc}>
            <div className="settings-choice">
              <button className={preferences.theme === "dark" ? "selected" : ""} onClick={() => update("theme", "dark")}><Moon size={15} />{copy.dark}</button>
              <button className={preferences.theme === "light" ? "selected" : ""} onClick={() => update("theme", "light")}><Sun size={15} />{copy.light}</button>
            </div>
          </SettingRow>
          <div className="settings-divider" />
          <SettingRow icon={Languages} title={copy.language} description={copy.languageDesc}>
            <div className="settings-choice">
              <button className={preferences.language === "en" ? "selected" : ""} onClick={() => update("language", "en")}>{copy.english}</button>
              <button className={preferences.language === "fa" ? "selected" : ""} onClick={() => update("language", "fa")}>{copy.persian}</button>
            </div>
          </SettingRow>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <span className="settings-section-icon"><CalendarDays size={17} /></span>
          <div><h2>{copy.calendar}</h2><p>{copy.calendarDesc}</p></div>
        </div>
        <div className="settings-card">
          <SettingRow icon={CalendarDays} title={copy.calendarType} description={copy.calendarDesc}>
            <div className="settings-choice">
              <button className={preferences.calendar === "jalali" ? "selected" : ""} onClick={() => update("calendar", "jalali")}>{copy.jalali}</button>
              <button className={preferences.calendar === "gregorian" ? "selected" : ""} onClick={() => update("calendar", "gregorian")}>{copy.gregorian}</button>
            </div>
          </SettingRow>
          <div className="settings-divider" />
          <SettingRow icon={CalendarDays} title={copy.weekStart} description={fa ? "اولین روز هفته در نمای تقویم" : "First day shown in calendar views"}>
            <div className="settings-choice">
              <button className={preferences.weekStart === "saturday" ? "selected" : ""} onClick={() => update("weekStart", "saturday")}>{copy.saturday}</button>
              <button className={preferences.weekStart === "sunday" ? "selected" : ""} onClick={() => update("weekStart", "sunday")}>{copy.sunday}</button>
            </div>
          </SettingRow>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <span className="settings-section-icon"><Bell size={17} /></span>
          <div><h2>{copy.notifications}</h2><p>{copy.notificationsDesc}</p></div>
        </div>
        <div className="settings-card">
          <SettingRow icon={Bell} title={copy.enableNotifications} description={copy.enableNotificationsDesc}>
            <button className={`settings-toggle ${preferences.notifications ? "on" : ""}`} role="switch" aria-checked={preferences.notifications} onClick={() => update("notifications", !preferences.notifications)}><span /></button>
          </SettingRow>
          <div className="settings-divider" />
          <SettingRow icon={CalendarDays} title={copy.reminders} description={copy.remindersDesc}>
            <button className={`settings-toggle ${preferences.taskReminders ? "on" : ""}`} role="switch" aria-checked={preferences.taskReminders} onClick={() => update("taskReminders", !preferences.taskReminders)}><span /></button>
          </SettingRow>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <span className="settings-section-icon"><Monitor size={17} /></span>
          <div><h2>{copy.workspace}</h2><p>{copy.workspaceDesc}</p></div>
        </div>
        <div className="settings-card">
          <SettingRow icon={Monitor} title={copy.compact} description={copy.compactDesc}>
            <button className={`settings-toggle ${preferences.compactMode ? "on" : ""}`} role="switch" aria-checked={preferences.compactMode} onClick={() => update("compactMode", !preferences.compactMode)}><span /></button>
          </SettingRow>
          <div className="settings-divider" />
          <SettingRow icon={ShieldCheck} title={copy.motion} description={copy.motionDesc}>
            <button className={`settings-toggle ${preferences.reduceMotion ? "on" : ""}`} role="switch" aria-checked={preferences.reduceMotion} onClick={() => update("reduceMotion", !preferences.reduceMotion)}><span /></button>
          </SettingRow>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <span className="settings-section-icon"><Database size={17} /></span>
          <div><h2>{copy.data}</h2><p>{copy.dataDesc}</p></div>
        </div>
        <div className="settings-card">
          <SettingRow icon={Database} title={copy.local} description={copy.localDesc}>
            <span className="settings-local-badge"><ShieldCheck size={14} /> Local-first</span>
          </SettingRow>
          <div className="settings-divider" />
          <SettingRow icon={Download} title={copy.export} description={copy.exportDesc}>
            <button className="settings-action-button" onClick={exportData}><Download size={15} />{copy.exportButton}</button>
          </SettingRow>
          <div className="settings-divider" />
          <SettingRow icon={RotateCcw} title={copy.reset} description={copy.resetDesc}>
            <button className="settings-action-button danger" onClick={resetPreferences}><RotateCcw size={15} />{copy.resetButton}</button>
          </SettingRow>
        </div>
      </section>

      <footer className="settings-footer">{copy.footer}</footer>
    </section>
  );
}
