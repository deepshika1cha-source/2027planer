import React, { useEffect, useMemo, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

import heroVelvetUrl from './src/assets/images/hero_wine_velvet_1797827839551.jpg';
import slokaLotusUrl from './src/assets/images/sloka_lotus_gold_1797827840019.jpg';

import {
  ArrowDownLeft, ArrowUpRight, BookOpen, BriefcaseBusiness, CalendarClock,
  Check, ChevronLeft, ChevronRight, Cloud, Database, Dumbbell, ExternalLink,
  FileText, FileUp, GripVertical, Heart, Home, Link2, LoaderCircle,
  MoreHorizontal, Palette, Pencil, Plus, RefreshCw, RotateCcw, Search, Send, Settings,
  ShieldCheck, Sparkles, Sprout, Stars, Target, Trash2, Upload, Wallet, X, Zap
} from 'lucide-react';

import {
  DEFAULT_RHYTHM,
  THEMES,
  ZODIAC_SIGNS,
  generateGoalIdeas,
  getDailyHoroscope,
  getDailyMotivation,
  getSlokaForDate,
  getSunSignFromDate,
  shiftISO
} from './dailyContent.js';

import { NotesWorkspace } from './NotesWorkspace.jsx';

import {
  AcademicSummaryPanel,
  DailyRhythmPanel,
  GlassBar,
  GlassBeads,
  GlassRing,
  MindHearts
} from './components.jsx';

const localISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayISO = () => localISO(new Date());
const uid = () => Date.now() + Math.floor(Math.random() * 1000);
const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(n) || 0);

const daysUntil = (isoDate) => {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
};

const AREAS = ['Academics', 'Career', 'Money', 'Fitness', 'Personal', 'Spirituality'];

const starter = {
  tasks: [
    { id: 1, title: 'Review lecture notes', area: 'Academics', date: todayISO(), done: false, priority: 'High' },
    { id: 2, title: 'Apply to product internships', area: 'Career', date: todayISO(), done: false, priority: 'Medium' },
    { id: 3, title: 'Strength training', area: 'Fitness', date: todayISO(), done: true, priority: 'Medium' },
    { id: 4, title: 'Read 10 pages', area: 'Personal', date: todayISO(), done: false, priority: 'Low' }
  ],
  events: [{ id: 1, title: 'Deep work', date: todayISO(), time: '09:00', duration: 90, kind: 'Focus' }],
  notes: [{ id: 1, title: '2027 intentions', body: 'Build consistency. Stay curious. Make room for a life I love.', date: todayISO() }],
  courses: [],
  applications: [],
  transactions: [],
  budget: { monthly: 1200, wants: 200, savings: 200 },
  habits: [
    { id: 1, name: 'Drink water', done: false },
    { id: 2, name: 'Move my body', done: false },
    { id: 3, name: 'Read', done: false },
    { id: 4, name: 'Journal', done: false }
  ],
  workouts: [],
  moods: [],
  goals: [
    {
      id: 1,
      name: 'Build my 2027 routine',
      area: 'Personal',
      progress: 25,
      why: 'Consistency creates calm, confidence, and space for everything I dream of.',
      targetDate: '2027-03-31',
      nextAction: 'Protect one quiet 45-minute morning block tomorrow',
      milestones: [
        { id: 101, title: 'Design morning & evening rhythm', done: true },
        { id: 102, title: 'Complete 7 consecutive daily check-ins', done: false },
        { id: 103, title: 'Track classes & deadlines every Sunday', done: false },
        { id: 104, title: 'Keep evening screen-free wind-down', done: false }
      ]
    }
  ],
  coachMessages: [],
  birthChart: { sun: 'Gemini', moon: 'Aries', rising: '', birthDate: '', birthTime: '', birthPlace: '', intention: '' },
  integrations: { google: false, plaid: false, supabase: false },
  syllabusImports: [],
  mindHeartsByDate: {},
  waterByDate: {},
  rhythm: DEFAULT_RHYTHM,
  japaCount: 0,
  topThree: ['', '', ''],
  theme: 'wine'
};

const readStore = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('aura-data') || '{}');
    return {
      ...starter,
      ...parsed,
      budget: { ...starter.budget, ...(parsed.budget || {}) },
      birthChart: { ...starter.birthChart, ...(parsed.birthChart || {}) },
      mindHeartsByDate: parsed.mindHeartsByDate || {},
      waterByDate: parsed.waterByDate || {},
      rhythm: Array.isArray(parsed.rhythm) && parsed.rhythm.length ? parsed.rhythm : DEFAULT_RHYTHM,
      topThree: Array.isArray(parsed.topThree) && parsed.topThree.length === 3 ? parsed.topThree : ['', '', ''],
      theme: parsed.theme || 'wine'
    };
  } catch {
    return starter;
  }
};

function Modal({ title, onClose, children }) {
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function App() {
  const [data, setData] = useState(readStore);
  const [tab, setTab] = useState('Home');
  const [modal, setModal] = useState('');
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({});
  const [coachBusy, setCoachBusy] = useState(false);
  const [syllabusBusy, setSyllabusBusy] = useState(false);
  const [syllabusPreview, setSyllabusPreview] = useState(null);
  const [coachText, setCoachText] = useState('');
  const [slokaOffset, setSlokaOffset] = useState(0);
  const [goalFilter, setGoalFilter] = useState('All');
  const [milestoneInputs, setMilestoneInputs] = useState({});
  const [ideaSeeds, setIdeaSeeds] = useState({});
  const [previewSign, setPreviewSign] = useState('');

  useEffect(() => {
    localStorage.setItem('aura-data', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.theme || 'wine');
  }, [data.theme]);

  const today = todayISO();
  const update = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Derived daily metrics
  const completed = data.tasks.filter((t) => t.done).length;
  const taskPct = data.tasks.length ? Math.round((completed / data.tasks.length) * 100) : 0;
  const spent = data.transactions
    .filter((t) => t.type === 'Expense' && t.date?.slice(0, 7) === today.slice(0, 7))
    .reduce((s, t) => s + Number(t.amount), 0);
  const income = data.transactions
    .filter((t) => t.type === 'Income' && t.date?.slice(0, 7) === today.slice(0, 7))
    .reduce((s, t) => s + Number(t.amount), 0);
  const left = (Number(data.budget.monthly) || 0) - spent;

  // Mind hearts for today + 7-day history
  const todayMind = data.mindHeartsByDate?.[today] || { hearts: 0, note: '' };
  const setMindHearts = (hearts) => {
    update('mindHeartsByDate', {
      ...(data.mindHeartsByDate || {}),
      [today]: { ...todayMind, hearts }
    });
    if (hearts > 0) notify(`Mind meter set to ${hearts}/5 hearts`);
  };
  const setMindNote = (note) => {
    update('mindHeartsByDate', {
      ...(data.mindHeartsByDate || {}),
      [today]: { ...todayMind, note }
    });
  };
  const heartHistory = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = shiftISO(today, -(6 - i));
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const entry = data.mindHeartsByDate?.[iso];
      return {
        iso,
        short: dt.toLocaleDateString('en-US', { weekday: 'narrow' }),
        label: dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        hearts: entry?.hearts || 0
      };
    });
  }, [data.mindHeartsByDate, today]);

  // Hydration for today
  const todayWater = data.waterByDate?.[today] || 0;
  const setTodayWater = (val) => {
    update('waterByDate', { ...(data.waterByDate || {}), [today]: val });
  };

  // Daily Sloka & Horoscope & Motivation
  const slokaDate = shiftISO(today, slokaOffset);
  const activeSloka = useMemo(() => getSlokaForDate(slokaDate), [slokaDate]);
  const todaySloka = useMemo(() => getSlokaForDate(today), [today]);
  const activeSunSign = previewSign || data.birthChart?.sun || getSunSignFromDate(data.birthChart?.birthDate) || 'Gemini';
  const dailyHoroscope = useMemo(
    () => getDailyHoroscope(today, data.birthChart || {}, previewSign),
    [today, data.birthChart, previewSign]
  );
  const dailyMotivation = useMemo(() => getDailyMotivation(today), [today]);

  // Courses & grades
  const courseGrade = (c) => {
    const graded = c.assignments.filter((a) => a.score !== null && a.score !== undefined && !Number.isNaN(a.score));
    if (!graded.length) return null;
    const total = graded.reduce((s, a) => s + (a.score / a.outOf) * a.weight, 0);
    const weights = graded.reduce((s, a) => s + a.weight, 0);
    return weights ? Math.round((total / weights) * 1000) / 10 : null;
  };
  const academicTasks = data.tasks.filter((t) => t.area === 'Academics');

  // Navigation
  const nav = [
    ['Home', Home],
    ['Academics', BookOpen],
    ['Career & Work', BriefcaseBusiness],
    ['Fitness', Dumbbell],
    ['Mind', Heart],
    ['Money', Wallet],
    ['Spirituality', Sprout],
    ['Horoscope', Stars],
    ['Goals', Target],
    ['Notes', FileText],
    ['AI Coach', Sparkles],
    ['Settings', Settings]
  ];

  // CRUD handlers
  const open = (name, preset = {}) => {
    setForm(preset);
    setModal(name);
  };

  const addTask = () => {
    if (!form.title?.trim()) return;
    update('tasks', [
      { id: uid(), title: form.title, area: form.area || 'Personal', date: form.date || selectedDate, done: false, priority: form.priority || 'Medium' },
      ...data.tasks
    ]);
    setForm({});
    setModal('');
    notify('Task added to your plan');
  };

  const addTaskFromGoal = (title, area = 'Personal') => {
    if (!title?.trim()) return;
    update('tasks', [
      { id: uid(), title: title.trim(), area, date: today, done: false, priority: 'High' },
      ...data.tasks
    ]);
    notify('Added to today’s priorities');
  };

  const addEvent = () => {
    if (!form.title?.trim()) return;
    update('events', [
      { id: uid(), title: form.title, date: form.date || selectedDate, time: form.time || '12:00', duration: Number(form.duration) || 60, kind: form.kind || 'Personal' },
      ...data.events
    ]);
    setForm({});
    setModal('');
    notify('Event added');
  };

  const addCourse = () => {
    if (!form.name?.trim()) return;
    update('courses', [{ id: uid(), name: form.name, code: form.code || '', weight: Number(form.weight) || 100, assignments: [] }, ...data.courses]);
    setForm({});
    setModal('');
    notify('Course created');
  };

  const addApplication = () => {
    if (!form.company?.trim()) return;
    update('applications', [
      { id: uid(), company: form.company, role: form.role || '', status: form.status || 'Interested', deadline: form.deadline || '', url: form.url || '', notes: form.notes || '' },
      ...data.applications
    ]);
    setForm({});
    setModal('');
    notify('Opportunity saved');
  };

  const addTransaction = () => {
    if (!form.amount || !form.label?.trim()) return;
    update('transactions', [
      { id: uid(), label: form.label, amount: Number(form.amount), type: form.type || 'Expense', category: form.category || 'Other', date: form.date || today },
      ...data.transactions
    ]);
    setForm({});
    setModal('');
    notify('Transaction recorded');
  };

  const addNote = () => {
    if (!form.title?.trim()) return;
    update('notes', [{ id: uid(), title: form.title, body: form.body || '', date: today }, ...data.notes]);
    setForm({});
    setModal('');
    notify('Note saved');
  };

  const addAssignment = (courseId) => {
    if (!form.assignment?.trim()) return;
    update(
      'courses',
      data.courses.map((c) =>
        c.id === courseId
          ? {
              ...c,
              assignments: [
                ...c.assignments,
                {
                  id: uid(),
                  name: form.assignment,
                  weight: Number(form.award) || 0,
                  score: form.score === '' || form.score === undefined ? null : Number(form.score),
                  outOf: Number(form.outOf) || 100,
                  due: form.due || ''
                }
              ]
            }
          : c
      )
    );
    setForm({});
    setModal('');
    notify('Assignment added');
  };

  // Goals CRUD with milestones & motivation
  const saveGoal = () => {
    if (!form.name?.trim()) return;
    if (form.id) {
      update(
        'goals',
        data.goals.map((g) =>
          g.id === form.id
            ? {
                ...g,
                name: form.name.trim(),
                area: form.area || 'Personal',
                why: form.why || '',
                targetDate: form.targetDate || '',
                nextAction: form.nextAction || ''
              }
            : g
        )
      );
      notify('Goal updated');
    } else {
      update('goals', [
        {
          id: uid(),
          name: form.name.trim(),
          area: form.area || 'Personal',
          progress: 0,
          why: form.why || '',
          targetDate: form.targetDate || '',
          nextAction: form.nextAction || '',
          milestones: []
        },
        ...data.goals
      ]);
      notify('Goal created');
    }
    setForm({});
    setModal('');
  };

  const addMilestone = (goalId) => {
    const title = (milestoneInputs[goalId] || '').trim();
    if (!title) return;
    update(
      'goals',
      data.goals.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = [...(g.milestones || []), { id: uid(), title, done: false }];
        const doneCount = milestones.filter((m) => m.done).length;
        return { ...g, milestones, progress: Math.round((doneCount / milestones.length) * 100) };
      })
    );
    setMilestoneInputs((prev) => ({ ...prev, [goalId]: '' }));
    notify('Milestone added');
  };

  const toggleMilestone = (goalId, milestoneId) => {
    update(
      'goals',
      data.goals.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = (g.milestones || []).map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = milestones.length ? Math.round((doneCount / milestones.length) * 100) : g.progress;
        if (progress === 100 && g.progress < 100) {
          notify(`Goal completed: ${g.name}`);
        }
        return { ...g, milestones, progress };
      })
    );
  };

  const deleteMilestone = (goalId, milestoneId) => {
    update(
      'goals',
      data.goals.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = (g.milestones || []).filter((m) => m.id !== milestoneId);
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = milestones.length ? Math.round((doneCount / milestones.length) * 100) : g.progress;
        return { ...g, milestones, progress };
      })
    );
  };

  // Daily Rhythm handlers
  const toggleRhythm = (id) =>
    update('rhythm', data.rhythm.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  const addRhythm = (period, title) => {
    update('rhythm', [...data.rhythm, { id: `r-${uid()}`, period, title, done: false }]);
    notify('Added to daily rhythm');
  };
  const deleteRhythm = (id) =>
    update('rhythm', data.rhythm.filter((r) => r.id !== id));

  // AI Coach & Syllabus
  const askCoach = async () => {
    const message = coachText.trim();
    if (!message || coachBusy) return;
    const history = [...(data.coachMessages || []), { role: 'user', content: message }];
    update('coachMessages', history);
    setCoachText('');
    setCoachBusy(true);
    try {
      const context = {
        today,
        tasks: data.tasks,
        courses: data.courses,
        applications: data.applications,
        goals: data.goals,
        budget: data.budget,
        transactions: data.transactions.slice(0, 30),
        events: data.events,
        habits: data.habits,
        workouts: data.workouts,
        moods: data.moods,
        mindHeartsToday: todayMind
      };
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: history.slice(-12), context })
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Coach request failed');
      update('coachMessages', [...history, { role: 'assistant', content: body.reply }]);
    } catch (e) {
      update('coachMessages', [
        ...history,
        { role: 'assistant', content: `I couldn't reach the AI service: ${e.message}. Add OPENAI_API_KEY to the server .env file and restart the app.` }
      ]);
    } finally {
      setCoachBusy(false);
    }
  };

  const importSyllabus = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      notify('Please upload a PDF syllabus');
      return;
    }
    setSyllabusBusy(true);
    setSyllabusPreview(null);
    try {
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      let text = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((x) => x.str).join(' ') + '\n';
      }
      if (text.trim().length < 80) {
        throw new Error('I could not extract readable text. Try a text-based PDF rather than a scanned image.');
      }
      const res = await fetch('/api/syllabus/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename: file.name })
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Extraction failed');
      setSyllabusPreview({ ...body, filename: file.name });
      notify('Syllabus analyzed — review before importing');
    } catch (e) {
      notify(e.message);
    } finally {
      setSyllabusBusy(false);
    }
  };

  const applySyllabus = () => {
    if (!syllabusPreview) return;
    const courseName = syllabusPreview.course?.name || syllabusPreview.filename.replace(/\.pdf$/i, '');
    const assignments = (syllabusPreview.assignments || []).map((a) => ({
      id: uid(),
      name: a.name || 'Assignment',
      weight: Number(a.weight) || 0,
      score: null,
      outOf: 100,
      due: a.due || ''
    }));
    const course = {
      id: uid(),
      name: courseName,
      code: syllabusPreview.course?.code || '',
      weight: 100,
      assignments,
      grading: syllabusPreview.grading || {},
      source: syllabusPreview.filename
    };
    update('courses', [course, ...data.courses]);
    const newTasks = assignments
      .filter((a) => a.due)
      .map((a) => ({ id: uid(), title: `${courseName}: ${a.name}`, area: 'Academics', date: a.due, done: false, priority: 'High' }));
    update('tasks', [...newTasks, ...data.tasks]);
    update('syllabusImports', [
      { id: uid(), filename: syllabusPreview.filename, importedAt: today, course: courseName },
      ...(data.syllabusImports || [])
    ]);
    setSyllabusPreview(null);
    notify(`Imported ${assignments.length} assignments. Verify every date and weight.`);
  };

  const moveEvent = (eventId, date) => {
    update('events', data.events.map((e) => (e.id === eventId ? { ...e, date } : e)));
    notify('Event rescheduled');
  };
  const moveTask = (taskId, date) => {
    update('tasks', data.tasks.map((t) => (t.id === taskId ? { ...t, date } : t)));
    notify('Task rescheduled');
  };

  const connectGoogle = () => {
    window.location.href = '/api/google/auth';
  };
  const connectBank = async () => {
    try {
      const r = await fetch('/api/plaid/link-token', { method: 'POST' });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error);
      if (!window.Plaid) {
        notify('Plaid Link script is unavailable. Check your connection.');
        return;
      }
      const handler = window.Plaid.create({
        token: b.link_token,
        onSuccess: async (public_token) => {
          const x = await fetch('/api/plaid/exchange', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_token })
          });
          if (!x.ok) throw new Error('Bank connection exchange failed');
          notify('Bank Link authorization completed. Secure token storage and transaction sync still need deployment setup.');
        }
      });
      handler.open();
    } catch (e) {
      notify(e.message || 'Configure Plaid credentials in .env first');
    }
  };

  const days = useMemo(() => {
    const y = month.getFullYear();
    const m = month.getMonth();
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [month]);

  const dayEvents = data.events.filter((e) => e.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time));
  const selectedDayTasks = data.tasks.filter((t) => t.date === selectedDate && !t.done);
  const filteredTasks = (items) =>
    items.filter((t) => !query || t.title.toLowerCase().includes(query.toLowerCase()));

  const taskList = (items) => (
    <div className="task-list">
      {filteredTasks(items).map((t) => (
        <div
          className={`task ${t.done ? 'is-done' : ''}`}
          key={t.id}
          draggable
          onDragStart={(ev) => ev.dataTransfer.setData('application/json', JSON.stringify({ type: 'task', id: t.id }))}
        >
          <button
            type="button"
            className={`check ${t.done ? 'checked' : ''}`}
            onClick={() => update('tasks', data.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
            aria-label={`Mark ${t.title} ${t.done ? 'incomplete' : 'complete'}`}
          >
            {t.done && <Check size={12} />}
          </button>
          <div className="task-copy">
            <b>{t.title}</b>
            <small>{t.area} · {t.date || 'No date'} · {t.priority}</small>
          </div>
          <button
            type="button"
            className="subtle-icon"
            onClick={() => update('tasks', data.tasks.filter((x) => x.id !== t.id))}
            aria-label={`Delete ${t.title}`}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );

  // Filtered goals & today's actionable goal steps
  const activeGoals = data.goals.filter((g) => (g.progress || 0) < 100);
  const completedGoals = data.goals.filter((g) => (g.progress || 0) >= 100);
  const visibleGoals = data.goals.filter((g) => goalFilter === 'All' || g.area === goalFilter);
  const overallGoalAvg = data.goals.length
    ? Math.round(data.goals.reduce((s, g) => s + (Number(g.progress) || 0), 0) / data.goals.length)
    : 0;

  return (
    <div className="app-shell" data-theme={data.theme || 'wine'}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={18} />
          </div>
          <div>
            <b>AURA</b>
            <small>Your Life OS</small>
          </div>
        </div>
        <div className="side-label">Workspace</div>
        {nav.map(([name, Icon]) => (
          <button
            type="button"
            key={name}
            className={`nav-item ${tab === name ? 'active' : ''}`}
            onClick={() => setTab(name)}
          >
            <Icon size={16} />
            <span>{name}</span>
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="mini-coach">
            <div className="orb">
              <Sparkles size={16} />
            </div>
            <b>Daily reset</b>
            <p>Small, steady promises shape the year you deserve.</p>
            <button type="button" onClick={() => setTab('AI Coach')}>
              Open AI coach <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="profile">
            <div className="avatar">D</div>
            <div>
              <b>My space</b>
              <small>2027 · Personal</small>
            </div>
            <MoreHorizontal size={16} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <h1>{tab === 'Home' ? 'Your life, in quiet motion.' : tab}</h1>
          </div>
          <div className="top-actions">
            <div className="search">
              <Search size={15} />
              <input placeholder="Search tasks…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search tasks" />
            </div>
            <button type="button" className="icon-btn" onClick={() => open('task')} title="Add task" aria-label="Add task">
              <Plus size={18} />
            </button>
            <div className="avatar" aria-hidden="true">D</div>
          </div>
        </header>

        {/* HOME */}
        {tab === 'Home' && (
          <div className="content">
            <section className="hero">
              <img src={heroVelvetUrl} alt="" className="hero-bg-img" referrerPolicy="no-referrer" />
              <div className="hero-scrim" aria-hidden="true" />
              <div className="hero-text">
                <div className="hero-kicker">Your Personal Sanctuary · 2027</div>
                <h2>
                  Make today <em className="accent-word">count.</em>
                </h2>
                <p>Academics, rituals, reflections, and goals arranged with stillness and clarity.</p>
                <div className="hero-actions">
                  <button type="button" className="primary" onClick={() => open('checkin')}>
                    <Sparkles size={15} /> Daily check-in
                  </button>
                  <button type="button" className="secondary" onClick={() => setTab('Goals')}>
                    Today’s goals <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
              <div className="hero-aside">
                <GlassRing pct={taskPct} size={136} stroke={12} sublabel="tasks done" />
                <div className="hero-metrics">
                  <div className="hero-metric">
                    <span>Tasks</span>
                    <strong className="tabular">{completed}/{data.tasks.length}</strong>
                    <small>{data.tasks.length - completed} remaining</small>
                  </div>
                  <div className="hero-metric">
                    <span>Budget left</span>
                    <strong className="tabular">{money(left)}</strong>
                    <small>of {money(data.budget.monthly)} plan</small>
                  </div>
                  <div className="hero-metric">
                    <span>Mind hearts</span>
                    <strong className="tabular">{todayMind.hearts}/5</strong>
                    <small>today’s check-in</small>
                  </div>
                  <div className="hero-metric">
                    <span>Active goals</span>
                    <strong className="tabular">{activeGoals.length}</strong>
                    <small>{overallGoalAvg}% avg progress</small>
                  </div>
                </div>
              </div>
            </section>

            {/* Academics Summary + Mind Heart Meter */}
            <div className="section-head">
              <div>
                <div className="eyebrow">At a glance</div>
                <h2>Scholar’s summary & heart check-in</h2>
              </div>
              <button type="button" className="text-btn" onClick={() => setTab('Mind')}>
                Open Mind <ArrowUpRight size={14} />
              </button>
            </div>
            <div className="home-primary-grid">
              <AcademicSummaryPanel
                courses={data.courses}
                academicTasks={academicTasks}
                courseGrade={courseGrade}
                onOpenAcademics={() => setTab('Academics')}
                onAddCourse={() => open('course')}
              />
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Mind Meter</span>
                    <h3>Fill your hearts for today</h3>
                  </div>
                  <span className="icon-tile">
                    <Heart size={17} />
                  </span>
                </div>
                <MindHearts
                  value={todayMind.hearts}
                  onChange={setMindHearts}
                  note={todayMind.note}
                  onNoteChange={setMindNote}
                  history={heartHistory}
                  compact
                />
              </div>
            </div>

            {/* Daily Life Structure: Rhythm + Hydration */}
            <div className="section-head">
              <div>
                <div className="eyebrow">Structure your day</div>
                <h2>Daily rhythm & non-negotiables</h2>
              </div>
            </div>
            <DailyRhythmPanel
              rhythm={data.rhythm}
              onToggle={toggleRhythm}
              onAdd={addRhythm}
              onDelete={deleteRhythm}
              water={todayWater}
              onSetWater={setTodayWater}
            />

            {/* Top 3 Priorities + Habits + Mini Calendar */}
            <div className="home-secondary-grid">
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Focus List</span>
                    <h3>Today’s priorities</h3>
                  </div>
                  <button type="button" className="round-plus" onClick={() => open('task', { date: today })} aria-label="Add today's task">
                    <Plus size={16} />
                  </button>
                </div>
                {taskList(data.tasks.filter((t) => t.date === today).slice(0, 5))}
                {!data.tasks.some((t) => t.date === today) && (
                  <p className="empty">Your day is open. Add your first priority.</p>
                )}
                <button type="button" className="text-btn bottom-link" onClick={() => open('task', { date: today })}>
                  Add a task <Plus size={14} />
                </button>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Stay in flow</span>
                    <h3>Mini calendar</h3>
                  </div>
                  <div className="month-nav">
                    <button
                      type="button"
                      onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                      aria-label="Next month"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
                <div className="calendar-grid weekdays">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>
                <div className="calendar-grid">
                  {days.map((d, i) => {
                    const iso = localISO(d);
                    const has = data.events.some((e) => e.date === iso) || data.tasks.some((t) => t.date === iso);
                    return (
                      <button
                        type="button"
                        key={i}
                        className={`cal-day ${d.getMonth() !== month.getMonth() ? 'outside' : ''}${iso === selectedDate ? ' selected' : ''}${iso === today ? ' today' : ''}`}
                        onClick={() => setSelectedDate(iso)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          try {
                            const item = JSON.parse(e.dataTransfer.getData('application/json'));
                            if (item.type === 'task') moveTask(item.id, iso);
                            if (item.type === 'event') moveEvent(item.id, iso);
                          } catch {}
                        }}
                      >
                        {d.getDate()}
                        {has && <i />}
                      </button>
                    );
                  })}
                </div>
                <div className="selected-date">
                  <b>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</b>
                  <button type="button" onClick={() => open('event')}>+ Add event</button>
                </div>
                {dayEvents.slice(0, 3).map((e) => (
                  <div
                    className="event-row draggable-event"
                    key={e.id}
                    draggable
                    onDragStart={(ev) => ev.dataTransfer.setData('application/json', JSON.stringify({ type: 'event', id: e.id }))}
                  >
                    <GripVertical size={13} />
                    <span>{e.time}</span>
                    <b>{e.title}</b>
                  </div>
                ))}
                {selectedDayTasks.slice(0, 3).map((t) => (
                  <div className="event-row" key={`task-${t.id}`}>
                    <span>Due</span>
                    <b>{t.title}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="home-secondary-grid">
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Three anchors</span>
                    <h3>Today’s non-negotiables</h3>
                  </div>
                  <span className="icon-tile"><Target size={16} /></span>
                </div>
                {[0, 1, 2].map((idx) => (
                  <div className="field" key={idx}>
                    <span>Anchor {idx + 1}</span>
                    <input
                      value={data.topThree[idx] || ''}
                      onChange={(e) => {
                        const next = [...data.topThree];
                        next[idx] = e.target.value;
                        update('topThree', next);
                      }}
                      placeholder={['Primary academic or career win', 'Personal wellbeing promise', 'One thoughtful connection or rest'][idx]}
                    />
                  </div>
                ))}
              </div>

              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Daily discipline</span>
                    <h3>Habits</h3>
                  </div>
                  <span className="icon-tile"><Zap size={16} /></span>
                </div>
                <GlassBar
                  pct={data.habits.length ? (data.habits.filter((h) => h.done).length / data.habits.length) * 100 : 0}
                  height={9}
                  label="Daily habits progress"
                />
                <div style={{ marginTop: 12 }}>
                  {data.habits.map((h) => (
                    <div className="habit-row" key={h.id}>
                      <button
                        type="button"
                        className={`check ${h.done ? 'checked' : ''}`}
                        onClick={() => update('habits', data.habits.map((x) => (x.id === h.id ? { ...x, done: !x.done } : x)))}
                        aria-label={`Mark ${h.name} ${h.done ? 'incomplete' : 'complete'}`}
                      >
                        {h.done && <Check size={12} />}
                      </button>
                      <span className={h.done ? 'strike' : ''}>{h.name}</span>
                      <small>{h.done ? 'Done' : 'To do'}</small>
                    </div>
                  ))}
                </div>
                <button type="button" className="text-btn bottom-link" onClick={() => open('habit')}>
                  Add habit <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Daily Sloka & Horoscope Whisper */}
            <div className="daily-whisper-grid">
              <div className="panel whisper-panel">
                <div>
                  <span className="eyebrow">Today’s Sloka · {todaySloka.source}</span>
                  <div className="whisper-sanskrit">{todaySloka.sanskrit}</div>
                  <p className="whisper-body">{todaySloka.meaning}</p>
                </div>
                <button type="button" className="text-btn" onClick={() => setTab('Spirituality')}>
                  Read reflection & japa <ArrowUpRight size={14} />
                </button>
              </div>
              <div className="panel whisper-panel">
                <div>
                  <span className="eyebrow">Daily Horoscope · {dailyHoroscope.sun.name} Sun</span>
                  <h3 style={{ marginTop: 8, fontSize: 22, color: 'var(--accent-bright)' }}>
                    Word of the day: {dailyHoroscope.guidingWord}
                  </h3>
                  <p className="whisper-body">{dailyHoroscope.overview}</p>
                </div>
                <button type="button" className="text-btn" onClick={() => setTab('Horoscope')}>
                  Read full horoscope <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACADEMICS */}
        {tab === 'Academics' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Learn with intention</div>
                <h2>Your academic hub</h2>
                <p>Keep every class, syllabus, deadline, and weighted grade in one refined ledger.</p>
              </div>
              <button type="button" className="primary" onClick={() => open('course')}>
                <Plus size={16} /> Add class
              </button>
            </div>
            <div className="panel syllabus-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">AI-assisted import</span>
                  <h3>Drop in a syllabus</h3>
                  <p className="muted">Extract course details, grading rules, assignments, and due dates from a PDF. Review every item before it enters your calendar.</p>
                </div>
                <span className="icon-tile"><FileUp size={18} /></span>
              </div>
              <label className="upload-zone">
                <Upload size={20} />
                <b>{syllabusBusy ? 'Reading your syllabus…' : 'Upload syllabus PDF'}</b>
                <small>{syllabusBusy ? 'Extracting text and analyzing course requirements' : 'PDF only · text-based PDFs work best'}</small>
                <input type="file" accept="application/pdf" disabled={syllabusBusy} onChange={(e) => importSyllabus(e.target.files?.[0])} />
              </label>
              {syllabusPreview && (
                <div className="syllabus-preview">
                  <div className="panel-head">
                    <b>Review extracted information</b>
                    <button type="button" className="subtle-icon" onClick={() => setSyllabusPreview(null)} aria-label="Dismiss preview">
                      <X size={15} />
                    </button>
                  </div>
                  <h3>{syllabusPreview.course?.name || syllabusPreview.filename}</h3>
                  <p className="muted">
                    {syllabusPreview.course?.code || 'Course code not detected'} · {syllabusPreview.assignments?.length || 0} assignments found
                  </p>
                  {(syllabusPreview.assignments || []).slice(0, 12).map((a, i) => (
                    <div className="assignment" key={i}>
                      <span>{a.name}<small>{a.due || 'Date not detected'} · {a.weight ?? '—'}% weight</small></span>
                      <b>Needs review</b>
                    </div>
                  ))}
                  <p className="disclaimer">AI extraction can make mistakes. Confirm dates, weights, and grading rules against the original syllabus before importing.</p>
                  <button type="button" className="primary" onClick={applySyllabus}>Import class and assignments</button>
                </div>
              )}
            </div>
            <div className="card-grid">
              {data.courses.map((c) => {
                const grade = courseGrade(c);
                return (
                  <div className="panel course-card" key={c.id}>
                    <div className="course-top">
                      <span className="course-icon"><BookOpen size={17} /></span>
                      <span className="eyebrow">{c.code || 'Course'}</span>
                      <button
                        type="button"
                        className="subtle-icon"
                        onClick={() => update('courses', data.courses.filter((x) => x.id !== c.id))}
                        aria-label={`Remove ${c.name}`}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <h3>{c.name}</h3>
                    <div className="grade-line">
                      <span>Current grade</span>
                      <strong>{grade === null ? '—' : `${grade}%`}</strong>
                    </div>
                    <GlassBar pct={grade || 0} height={10} label={`${c.name} grade`} />
                    <div className="course-foot">
                      <span>{c.assignments.length} assignments entered</span>
                      <button type="button" className="text-btn" onClick={() => open(`assignment:${c.id}`)}>
                        + Assignment
                      </button>
                    </div>
                    {c.assignments.map((a) => (
                      <div className="assignment" key={a.id}>
                        <span>{a.name}<small>{a.due || 'No due date'} · {a.weight}% weight</small></span>
                        <b className="tabular">{a.score === null ? 'Not graded' : `${a.score}/${a.outOf}`}</b>
                      </div>
                    ))}
                  </div>
                );
              })}
              {!data.courses.length && (
                <div className="panel empty-card">
                  <BookOpen size={28} />
                  <h3>Your classes start here</h3>
                  <p>Add a course, then enter its assignments and grading weights.</p>
                  <button type="button" className="primary" onClick={() => open('course')}>Add your first class</button>
                </div>
              )}
            </div>
            <div className="panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Academic tasks</span>
                  <h3>Upcoming coursework</h3>
                </div>
                <button type="button" className="round-plus" onClick={() => open('task', { area: 'Academics' })} aria-label="Add academic task">
                  <Plus size={16} />
                </button>
              </div>
              {taskList(academicTasks)}
              {!academicTasks.length && <p className="empty">No academic tasks yet.</p>}
            </div>
          </div>
        )}

        {/* CAREER & WORK */}
        {tab === 'Career & Work' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Build what is next</div>
                <h2>Career & work</h2>
                <p>Applications, networking, projects, and professional momentum.</p>
              </div>
              <button type="button" className="primary" onClick={() => open('application')}>
                <Plus size={16} /> Add opportunity
              </button>
            </div>
            <div className="kpi-grid">
              <div className="panel kpi"><span>Tracked opportunities</span><b>{data.applications.length}</b></div>
              <div className="panel kpi"><span>In progress</span><b>{data.applications.filter((a) => !['Rejected', 'Closed'].includes(a.status)).length}</b></div>
              <div className="panel kpi"><span>Career tasks open</span><b>{data.tasks.filter((t) => t.area === 'Career' && !t.done).length}</b></div>
            </div>
            <div className="panel" style={{ marginBottom: 16 }}>
              <div className="panel-head">
                <div><span className="eyebrow">Your pipeline</span><h3>Opportunities</h3></div>
              </div>
              {data.applications.map((a) => (
                <div className="application-row" key={a.id}>
                  <div className="company-avatar">{a.company.slice(0, 1).toUpperCase()}</div>
                  <div className="app-main">
                    <b>{a.company}</b>
                    <small>{a.role || 'Role not specified'}{a.deadline ? ` · Deadline ${a.deadline}` : ''}</small>
                  </div>
                  <select
                    value={a.status}
                    onChange={(e) => update('applications', data.applications.map((x) => (x.id === a.id ? { ...x, status: e.target.value } : x)))}
                    aria-label={`Status for ${a.company}`}
                  >
                    {['Interested', 'Preparing', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Closed'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <button type="button" className="subtle-icon" onClick={() => update('applications', data.applications.filter((x) => x.id !== a.id))} aria-label={`Delete ${a.company}`}>
                    <X size={15} />
                  </button>
                </div>
              ))}
              {!data.applications.length && <p className="empty">Save your first company, role, or project opportunity.</p>}
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>Work tasks & side projects</h3>
                <button type="button" className="round-plus" onClick={() => open('task', { area: 'Career' })} aria-label="Add career task">
                  <Plus size={16} />
                </button>
              </div>
              {taskList(data.tasks.filter((t) => t.area === 'Career'))}
            </div>
          </div>
        )}

        {/* FITNESS */}
        {tab === 'Fitness' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Energy is an asset</div>
                <h2>Fitness & wellbeing</h2>
                <p>Track movement, training, and the habits that support your vitality.</p>
              </div>
              <button type="button" className="primary" onClick={() => open('workout')}>
                <Plus size={16} /> Log workout
              </button>
            </div>
            <div className="kpi-grid">
              <div className="panel kpi"><span>Workouts logged</span><b>{data.workouts.length}</b></div>
              <div className="panel kpi"><span>Habits completed</span><b>{data.habits.filter((h) => h.done).length}/{data.habits.length}</b></div>
              <div className="panel kpi"><span>Fitness tasks open</span><b>{data.tasks.filter((t) => t.area === 'Fitness' && !t.done).length}</b></div>
            </div>
            <div className="panel" style={{ marginBottom: 16 }}>
              <div className="panel-head">
                <h3>Training log</h3>
                <span className="icon-tile"><Dumbbell size={16} /></span>
              </div>
              {data.workouts.map((w) => (
                <div className="workout-row" key={w.id}>
                  <div style={{ flex: 1 }}>
                    <b>{w.name}</b>
                    <small>{w.date} · {w.minutes} min · {w.type}</small>
                  </div>
                  <button type="button" className="subtle-icon" onClick={() => update('workouts', data.workouts.filter((x) => x.id !== w.id))} aria-label="Delete workout">
                    <X size={14} />
                  </button>
                </div>
              ))}
              {!data.workouts.length && <p className="empty">Your training history will appear here. Log your first session.</p>}
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>Fitness tasks</h3>
                <button type="button" className="round-plus" onClick={() => open('task', { area: 'Fitness' })} aria-label="Add fitness task">
                  <Plus size={16} />
                </button>
              </div>
              {taskList(data.tasks.filter((t) => t.area === 'Fitness'))}
            </div>
          </div>
        )}

        {/* MIND */}
        {tab === 'Mind' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Check in with yourself</div>
                <h2>Mind & personal growth</h2>
                <p>Fill your hearts for the day, notice how you feel, and protect your inner quiet.</p>
              </div>
              <button type="button" className="primary" onClick={() => open('mood')}>
                <Plus size={16} /> Mood check-in
              </button>
            </div>
            <div className="card-grid">
              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Heart Meter · Today</span>
                    <h3>How full is your mind?</h3>
                  </div>
                  <span className="icon-tile"><Heart size={17} /></span>
                </div>
                <MindHearts
                  value={todayMind.hearts}
                  onChange={setMindHearts}
                  note={todayMind.note}
                  onNoteChange={setMindNote}
                  history={heartHistory}
                />
              </div>

              <div className="panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Emotional Log</span>
                    <h3>Mood check-ins</h3>
                  </div>
                </div>
                <div className="mood-options">
                  {['😊', '🙂', '😐', '😔', '😣'].map((m, i) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => {
                        update('moods', [{ id: uid(), mood: m, label: ['Great', 'Good', 'Okay', 'Low', 'Stressed'][i], date: today }, ...data.moods]);
                        notify('Mood check-in saved');
                      }}
                    >
                      {m}
                      <small>{['Great', 'Good', 'Okay', 'Low', 'Stressed'][i]}</small>
                    </button>
                  ))}
                </div>
                <div className="divider" />
                {data.moods.slice(0, 5).map((m) => (
                  <div className="mood-row" key={m.id}>
                    <span>{m.mood}</span>
                    <b>{m.label}</b>
                    <small className="tabular">{m.date}</small>
                  </div>
                ))}
                {!data.moods.length && <p className="empty">Your check-ins will build a picture of your wellbeing over time.</p>}
              </div>
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>Personal growth tasks</h3>
                <button type="button" className="round-plus" onClick={() => open('task', { area: 'Personal' })} aria-label="Add personal task">
                  <Plus size={16} />
                </button>
              </div>
              {taskList(data.tasks.filter((t) => t.area === 'Personal'))}
            </div>
          </div>
        )}

        {/* MONEY */}
        {tab === 'Money' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Make money intentional</div>
                <h2>Your money ledger</h2>
                <p>Know what comes in, what goes out, and what you can comfortably spend.</p>
              </div>
              <button type="button" className="primary" onClick={() => open('transaction')}>
                <Plus size={16} /> Add transaction
              </button>
            </div>
            <div className="money-hero">
              <div>
                <span>Available from monthly plan</span>
                <h2>{money(left)}</h2>
                <small>Remaining from your {money(data.budget.monthly)} monthly spending limit</small>
              </div>
              <Wallet size={32} />
            </div>
            <div className="kpi-grid">
              <div className="panel kpi"><span>Income this month</span><b className="green">{money(income)}</b></div>
              <div className="panel kpi"><span>Spent this month</span><b>{money(spent)}</b></div>
              <div className="panel kpi"><span>Wants allocation</span><b>{money(data.budget.wants)}</b></div>
            </div>
            <div className="panel budget-panel">
              <div className="panel-head">
                <h3>Monthly budget</h3>
                <button type="button" className="text-btn" onClick={() => open('budget')}>Edit budget</button>
              </div>
              <div className="budget-line"><span>Spending limit</span><b className="tabular">{money(data.budget.monthly)}</b></div>
              <GlassBar pct={Math.min(100, (spent / Math.max(1, data.budget.monthly)) * 100)} height={11} label="Budget spent" />
              <div className="budget-line" style={{ marginTop: 14 }}><span>Spent</span><b className="tabular">{money(spent)}</b></div>
              <div className="budget-line"><span>Wants allocation</span><b className="tabular">{money(data.budget.wants)}</b></div>
              <div className="budget-line"><span>Savings target</span><b className="tabular">{money(data.budget.savings)}</b></div>
            </div>
            <div className="panel">
              <h3>Recent transactions</h3>
              {data.transactions.slice(0, 14).map((t) => (
                <div className="transaction" key={t.id}>
                  <span className="transaction-icon">
                    {t.type === 'Income' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                  </span>
                  <div>
                    <b>{t.label}</b>
                    <small>{t.category} · {t.date}</small>
                  </div>
                  <strong className={t.type === 'Income' ? 'green' : ''}>
                    {t.type === 'Income' ? '+' : '−'}{money(t.amount)}
                  </strong>
                </div>
              ))}
              {!data.transactions.length && <p className="empty">Add income and expenses to start seeing your money patterns.</p>}
            </div>
            <p className="disclaimer">Manual tracking starter: connect a financial provider only after choosing a secure integration. Never store bank passwords or API secrets in this browser app.</p>
          </div>
        )}

        {/* SPIRITUALITY (Daily Hindu Sloka + Japa Counter) */}
        {tab === 'Spirituality' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Ground your ambition</div>
                <h2>Spirituality & daily sloka</h2>
                <p>A new timeless Hindu sloka for each day, with space for japa, prayer, and quiet reflection.</p>
              </div>
              <span className="icon-tile large"><Sprout size={22} /></span>
            </div>

            <section className="sloka-hero">
              <img src={slokaLotusUrl} alt="" className="sloka-bg-img" referrerPolicy="no-referrer" />
              <div className="sloka-scrim" aria-hidden="true" />
              <div className="sloka-inner">
                <div className="sloka-topbar">
                  <span className="eyebrow">
                    {slokaOffset === 0 ? 'Today’s Sloka' : slokaDate} · {activeSloka.source}
                  </span>
                  <div className="sloka-nav">
                    <button type="button" className="secondary" onClick={() => setSlokaOffset((s) => s - 1)} aria-label="Previous day sloka">
                      <ChevronLeft size={14} /> Prev
                    </button>
                    {slokaOffset !== 0 && (
                      <button type="button" className="secondary" onClick={() => setSlokaOffset(0)}>
                        Today
                      </button>
                    )}
                    <button type="button" className="secondary" onClick={() => setSlokaOffset((s) => s + 1)} aria-label="Next day sloka">
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                <h2 className="sloka-title">{activeSloka.title}</h2>
                <div className="sloka-sanskrit">{activeSloka.sanskrit}</div>
                <p className="sloka-translit">{activeSloka.transliteration}</p>
                <p className="sloka-meaning">{activeSloka.meaning}</p>
                <p className="sloka-reflection">
                  <strong style={{ color: 'var(--gold-bright)' }}>Reflection prompt:</strong> {activeSloka.reflection}
                </p>
                <button
                  type="button"
                  className="primary"
                  onClick={() =>
                    open('note', {
                      title: `Sloka reflection · ${activeSloka.source}`,
                      body: `${activeSloka.meaning}\n\nPrompt: ${activeSloka.reflection}\n\nMy reflection:\n`
                    })
                  }
                >
                  <Plus size={15} /> Journal this sloka
                </button>
              </div>
            </section>

            <div className="card-grid">
              <div className="panel japa-card">
                <span className="eyebrow">Mantra & Japa Mala</span>
                <h3>Daily bead counter</h3>
                <button
                  type="button"
                  className="japa-btn"
                  onClick={() => {
                    const next = (data.japaCount || 0) >= 108 ? 0 : (data.japaCount || 0) + 1;
                    update('japaCount', next);
                    if (next === 108) notify('108 beads completed — Om Shanti');
                  }}
                  aria-label="Increment japa bead count"
                >
                  <GlassRing
                    pct={((data.japaCount || 0) / 108) * 100}
                    size={156}
                    stroke={13}
                    label={`${data.japaCount || 0}`}
                    sublabel="of 108 beads"
                  />
                </button>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="primary"
                    onClick={() => update('japaCount', Math.min(108, (data.japaCount || 0) + 1))}
                  >
                    Count bead +1
                  </button>
                  <button type="button" className="secondary" onClick={() => update('japaCount', 0)}>
                    <RotateCcw size={14} /> Reset
                  </button>
                </div>
              </div>

              <div className="panel">
                <span className="eyebrow">Daily practice</span>
                <h3>My spiritual routine</h3>
                <div style={{ marginTop: 12 }}>
                  {['Read today’s sloka', 'Meditate or sit quietly', 'Write one reflection', 'Practice gratitude'].map((h) => (
                    <div className="habit-row" key={h}>
                      <button
                        type="button"
                        className={`check ${data.habits.find((x) => x.name === h)?.done ? 'checked' : ''}`}
                        onClick={() => {
                          const exists = data.habits.some((x) => x.name === h);
                          update(
                            'habits',
                            exists
                              ? data.habits.map((x) => (x.name === h ? { ...x, done: !x.done } : x))
                              : [...data.habits, { id: uid(), name: h, done: true }]
                          );
                        }}
                        aria-label={`Toggle ${h}`}
                      >
                        {data.habits.find((x) => x.name === h)?.done && <Check size={12} />}
                      </button>
                      <span className={data.habits.find((x) => x.name === h)?.done ? 'strike' : ''}>{h}</span>
                    </div>
                  ))}
                </div>
                <p className="muted" style={{ marginTop: 16 }}>
                  Save favorite verses, Bhagavad Gita notes, festival memories, and prayers in your Notes archive.
                </p>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => open('note', { title: 'Spiritual reflection' })}
                >
                  <Plus size={14} /> Write reflection
                </button>
              </div>
            </div>
            <div className="notice">
              <Sparkles size={17} />
              <div>
                <b>Study note</b>
                <p>Daily sloka translations are concise study renderings intended for personal reflection rather than authoritative scriptural commentary.</p>
              </div>
            </div>
          </div>
        )}

        {/* HOROSCOPE (Full Daily Horoscope Reading) */}
        {tab === 'Horoscope' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Cosmic reflections</div>
                <h2>Daily horoscope reading</h2>
                <p>Your personalized daily reflective reading based on your selected Sun, Moon, and Rising signs.</p>
              </div>
              <span className="orb big-orb"><Stars /></span>
            </div>

            <div className="filter-tabs" role="tablist" aria-label="Preview zodiac sign">
              {ZODIAC_SIGNS.map((z) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSunSign === z.name}
                  key={z.name}
                  className={`filter-tab ${activeSunSign === z.name ? 'active' : ''}`}
                  onClick={() => setPreviewSign(z.name)}
                >
                  {z.glyph} {z.name}
                </button>
              ))}
            </div>

            <section className="horoscope-hero">
              <div className="horoscope-head">
                <div className="zodiac-seal" aria-hidden="true">{dailyHoroscope.sun.glyph}</div>
                <div>
                  <div className="eyebrow">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · {dailyHoroscope.sun.dates}
                  </div>
                  <h2 className="horoscope-title">{dailyHoroscope.sun.name} Daily Reading</h2>
                  <p className="muted" style={{ margin: 0 }}>
                    {dailyHoroscope.sun.name} Sun
                    {data.birthChart?.moon ? ` · ${data.birthChart.moon} Moon` : ''}
                    {data.birthChart?.rising ? ` · ${data.birthChart.rising} Rising` : ''}
                  </p>
                </div>
              </div>

              <div className="horoscope-reading">{dailyHoroscope.overview}</div>
              {dailyHoroscope.moonNote && <p className="horoscope-reading" style={{ color: 'var(--muted)' }}>{dailyHoroscope.moonNote}</p>}
              {dailyHoroscope.risingNote && <p className="horoscope-reading" style={{ color: 'var(--muted)' }}>{dailyHoroscope.risingNote}</p>}
              {dailyHoroscope.timeTone && <p className="horoscope-reading" style={{ color: 'var(--muted)' }}>{dailyHoroscope.timeTone}</p>}

              <div className="horoscope-meta-strip">
                <span>Guiding word: <strong>{dailyHoroscope.guidingWord}</strong></span>
                <span>Element: <strong>{dailyHoroscope.elementTone}</strong></span>
                <span>Mindful hue: <strong>{dailyHoroscope.mindfulColor}</strong></span>
                {data.birthChart?.birthPlace && <span>Birth place: <strong>{data.birthChart.birthPlace}</strong></span>}
              </div>

              {(dailyHoroscope.lifePath || dailyHoroscope.personalDay) && (
                <div className="horoscope-numbers">
                  {dailyHoroscope.lifePath && (
                    <div className="horoscope-num-block">
                      <span>Life Path Number</span>
                      <b className="tabular">{dailyHoroscope.lifePath}</b>
                      <small>Rooted in {dailyHoroscope.lifePathTheme}</small>
                    </div>
                  )}
                  {dailyHoroscope.personalDay && (
                    <div className="horoscope-num-block">
                      <span>Personal Day Number</span>
                      <b className="tabular">{dailyHoroscope.personalDay}</b>
                      <small>{dailyHoroscope.personalDayNote}</small>
                    </div>
                  )}
                </div>
              )}
            </section>

            <div className="focus-grid">
              {dailyHoroscope.focusAreas.map((area) => (
                <div className="panel" key={area.label}>
                  <div className="focus-head">
                    <h3>{area.label}</h3>
                    <GlassBeads rating={area.rating} label={area.label} />
                  </div>
                  <p className="muted" style={{ margin: 0 }}>{area.note}</p>
                </div>
              ))}
            </div>

            <div className="card-grid">
              <div className="panel">
                <span className="eyebrow">Your birth details</span>
                <h3>Personalize your reading</h3>
                <div className="form-grid">
                  <Field label="Birth date">
                    <input
                      type="date"
                      value={data.birthChart?.birthDate || ''}
                      onChange={(e) => {
                        const birthDate = e.target.value;
                        const auto = getSunSignFromDate(birthDate);
                        update('birthChart', {
                          ...data.birthChart,
                          birthDate,
                          sun: auto || data.birthChart?.sun || 'Gemini'
                        });
                        setPreviewSign('');
                      }}
                    />
                  </Field>
                  <Field label="Birth time">
                    <input
                      type="time"
                      value={data.birthChart?.birthTime || ''}
                      onChange={(e) => update('birthChart', { ...data.birthChart, birthTime: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="Birth city / place">
                  <input
                    value={data.birthChart?.birthPlace || ''}
                    onChange={(e) => update('birthChart', { ...data.birthChart, birthPlace: e.target.value })}
                    placeholder="e.g. Chicago, IL"
                  />
                </Field>
                <div className="form-grid">
                  <Field label="Sun sign">
                    <select
                      value={data.birthChart?.sun || 'Gemini'}
                      onChange={(e) => {
                        update('birthChart', { ...data.birthChart, sun: e.target.value });
                        setPreviewSign('');
                      }}
                    >
                      {ZODIAC_SIGNS.map((x) => (
                        <option key={x.name} value={x.name}>{x.name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Moon sign">
                    <select
                      value={data.birthChart?.moon || 'Aries'}
                      onChange={(e) => update('birthChart', { ...data.birthChart, moon: e.target.value })}
                    >
                      {ZODIAC_SIGNS.map((x) => (
                        <option key={x.name} value={x.name}>{x.name}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="form-grid">
                  <Field label="Rising sign">
                    <select
                      value={data.birthChart?.rising || ''}
                      onChange={(e) => update('birthChart', { ...data.birthChart, rising: e.target.value })}
                    >
                      <option value="">Not set</option>
                      {ZODIAC_SIGNS.map((x) => (
                        <option key={x.name} value={x.name}>{x.name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Current focus">
                    <select
                      value={data.birthChart?.intention || ''}
                      onChange={(e) => update('birthChart', { ...data.birthChart, intention: e.target.value })}
                    >
                      <option value="">Balanced life</option>
                      <option value="Academics">Academics</option>
                      <option value="Career & Internships">Career & Internships</option>
                      <option value="Love & Relationships">Love & Relationships</option>
                      <option value="Health & Energy">Health & Energy</option>
                      <option value="Spirituality">Spirituality</option>
                    </select>
                  </Field>
                </div>
              </div>

              <div className="panel">
                <span className="eyebrow">Reflection prompt</span>
                <h3>Work with today’s mood</h3>
                <p className="muted" style={{ fontSize: 15, fontStyle: 'italic', color: 'var(--ivory)', margin: '14px 0 20px' }}>
                  “{dailyHoroscope.reflectionPrompt}”
                </p>
                <button
                  type="button"
                  className="primary"
                  onClick={() =>
                    open('note', {
                      title: `Horoscope reflection · ${dailyHoroscope.sun.name}`,
                      body: `Guiding word: ${dailyHoroscope.guidingWord}\n\nPrompt: ${dailyHoroscope.reflectionPrompt}\n\n`
                    })
                  }
                >
                  <Plus size={15} /> Journal this prompt
                </button>
              </div>
            </div>

            <div className="notice">
              <ShieldCheck size={17} />
              <div>
                <b>How your reading is calculated</b>
                <p>Sun sign, Life Path number, and Personal Day number are calculated directly from your birth date. Exact Moon and Rising placements depend on planetary ephemeris tables—enter them from your natal chart above to tailor the full synthesis. Astrology is offered for reflection and entertainment, not as medical, legal, or financial advice.</p>
              </div>
            </div>
          </div>
        )}

        {/* GOALS (Built Better: Daily Motivation + Today's Action Hub + Milestones) */}
        {tab === 'Goals' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">The big picture</div>
                <h2>Goals & milestones</h2>
                <p>Turn the future you imagine into concrete promises you can fulfill today.</p>
              </div>
              <button type="button" className="primary" onClick={() => open('goal')}>
                <Plus size={16} /> Add goal
              </button>
            </div>

            <section className="motivation-banner">
              <div>
                <div className="eyebrow">Daily Motivation</div>
                <p className="motivation-quote">“{dailyMotivation}”</p>
                <p className="muted" style={{ margin: 0 }}>
                  {activeGoals.length} active goal{activeGoals.length === 1 ? '' : 's'} · {completedGoals.length} completed · {overallGoalAvg}% overall momentum
                </p>
              </div>
              <GlassRing pct={overallGoalAvg} size={122} stroke={11} sublabel="avg progress" />
            </section>

            {activeGoals.length > 0 && (
              <div className="panel" style={{ marginBottom: 18 }}>
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Daily Alignment</span>
                    <h3>What you can do today to move closer</h3>
                  </div>
                  <span className="panel-meta">{activeGoals.length} step{activeGoals.length === 1 ? '' : 's'} waiting</span>
                </div>
                <div className="today-actions-list">
                  {activeGoals.map((g) => {
                    const nextMilestone = (g.milestones || []).find((m) => !m.done);
                    const stepText = g.nextAction || nextMilestone?.title || `Spend 20 focused minutes on ${g.name}`;
                    return (
                      <div className="today-action-row" key={g.id}>
                        <div className="today-action-copy">
                          <b>{stepText}</b>
                          <small>{g.name} · {g.area} · {g.progress}% complete</small>
                        </div>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => addTaskFromGoal(stepText, g.area)}
                        >
                          <Plus size={14} /> Add to today
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="filter-tabs" role="tablist" aria-label="Filter goals by area">
              {['All', ...AREAS].map((area) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={goalFilter === area}
                  key={area}
                  className={`filter-tab ${goalFilter === area ? 'active' : ''}`}
                  onClick={() => setGoalFilter(area)}
                >
                  {area}
                </button>
              ))}
            </div>

            <div className="card-grid">
              {visibleGoals.map((g) => {
                const remain = daysUntil(g.targetDate);
                const milestones = g.milestones || [];
                const doneMs = milestones.filter((m) => m.done).length;
                return (
                  <div className="panel goal-card" key={g.id}>
                    <div className="goal-header">
                      <GlassRing pct={g.progress} size={92} stroke={9} sublabel={`${g.area}`} />
                      <div className="goal-header-copy">
                        <span className="eyebrow">
                          {g.area}
                          {g.targetDate ? ` · Target ${g.targetDate}` : ''}
                        </span>
                        <h3>{g.name}</h3>
                        {g.why && <p className="goal-why">“{g.why}”</p>}
                      </div>
                      <div style={{ display: 'flex', gap: 2 }}>
                        <button
                          type="button"
                          className="subtle-icon"
                          onClick={() => open('goal', { ...g })}
                          aria-label={`Edit ${g.name}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="subtle-icon"
                          onClick={() => update('goals', data.goals.filter((x) => x.id !== g.id))}
                          aria-label={`Delete ${g.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="goal-ideas-section">
                      <div className="goal-ideas-head">
                        <span className="eyebrow">Daily ideas for this goal</span>
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => setIdeaSeeds((prev) => ({ ...prev, [g.id]: (prev[g.id] || 0) + 1 }))}
                        >
                          <RefreshCw size={12} /> Shuffle ideas
                        </button>
                      </div>
                      {generateGoalIdeas(g, ideaSeeds[g.id] || 0).map((idea) => (
                        <div className="goal-idea-row" key={idea}>
                          <span>{idea}</span>
                          <div className="goal-idea-actions">
                            <button type="button" className="goal-idea-btn" onClick={() => addTaskFromGoal(idea, g.area)}>
                              + Today
                            </button>
                            <button
                              type="button"
                              className="goal-idea-btn"
                              onClick={() => {
                                update(
                                  'goals',
                                  data.goals.map((x) => {
                                    if (x.id !== g.id) return x;
                                    const ms = [...(x.milestones || []), { id: uid(), title: idea, done: false }];
                                    const dc = ms.filter((m) => m.done).length;
                                    return { ...x, milestones: ms, progress: Math.round((dc / ms.length) * 100) };
                                  })
                                );
                                notify('Saved as a milestone');
                              }}
                            >
                              + Milestone
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="milestone-list">
                      <div className="eyebrow" style={{ marginBottom: 4 }}>
                        Milestones ({doneMs}/{milestones.length})
                      </div>
                      {milestones.map((m) => (
                        <div className={`milestone-item ${m.done ? 'is-done' : ''}`} key={m.id}>
                          <button
                            type="button"
                            className={`check ${m.done ? 'checked' : ''}`}
                            onClick={() => toggleMilestone(g.id, m.id)}
                            aria-label={`Mark ${m.title} ${m.done ? 'incomplete' : 'complete'}`}
                          >
                            {m.done && <Check size={12} />}
                          </button>
                          <span>{m.title}</span>
                          <button
                            type="button"
                            className="subtle-icon"
                            onClick={() => deleteMilestone(g.id, m.id)}
                            aria-label={`Remove ${m.title}`}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                      <div className="milestone-add">
                        <input
                          value={milestoneInputs[g.id] || ''}
                          onChange={(e) => setMilestoneInputs((prev) => ({ ...prev, [g.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addMilestone(g.id);
                            }
                          }}
                          placeholder="Add a milestone step…"
                          aria-label={`Add milestone to ${g.name}`}
                        />
                        <button type="button" className="secondary" onClick={() => addMilestone(g.id)}>
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    </div>

                    <div className="goal-slider-wrap">
                      <span>Manual progress</span>
                      <input
                        className="glass-slider"
                        type="range"
                        min="0"
                        max="100"
                        value={g.progress}
                        onChange={(e) =>
                          update('goals', data.goals.map((x) => (x.id === g.id ? { ...x, progress: Number(e.target.value) } : x)))
                        }
                        aria-label={`Progress for ${g.name}`}
                      />
                      <span className="tabular">{g.progress}%</span>
                    </div>

                    <div className="goal-card-footer">
                      <span>
                        {remain === null
                          ? 'No deadline set'
                          : remain > 0
                          ? `${remain} day${remain === 1 ? '' : 's'} remaining`
                          : remain === 0
                          ? 'Target date is today'
                          : `${Math.abs(remain)} day${Math.abs(remain) === 1 ? '' : 's'} past target`}
                      </span>
                      <span>{g.progress >= 100 ? 'Completed' : 'In progress'}</span>
                    </div>
                  </div>
                );
              })}
              {!visibleGoals.length && (
                <div className="panel empty-card">
                  <Target size={28} />
                  <h3>No goals in this view yet</h3>
                  <p>Add a goal with a personal “why” and your first small step for today.</p>
                  <button type="button" className="primary" onClick={() => open('goal', goalFilter !== 'All' ? { area: goalFilter } : {})}>
                    Create a goal
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* NOTES (Actual Two-Pane Notebook Workspace) */}
        {tab === 'Notes' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Notebook</div>
                <h2>Your notes</h2>
                <p>Write freely with folders, pinning, live search, ruled lines, and automatic saving.</p>
              </div>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  const created = { id: uid(), title: '', body: '', date: today, category: 'Personal', pinned: false, updatedAt: new Date().toISOString() };
                  update('notes', [created, ...data.notes]);
                  notify('Fresh page added');
                }}
              >
                <Plus size={16} /> New page
              </button>
            </div>
            <NotesWorkspace
              notes={data.notes}
              today={today}
              onCreate={(cat) => {
                const created = { id: uid(), title: '', body: '', date: today, category: cat || 'Personal', pinned: false, updatedAt: new Date().toISOString() };
                update('notes', [created, ...data.notes]);
                return created;
              }}
              onUpdate={(id, patch) => {
                setData((prev) => ({
                  ...prev,
                  notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n))
                }));
              }}
              onDelete={(id) => {
                update('notes', data.notes.filter((x) => x.id !== id));
                notify('Note deleted');
              }}
            />
          </div>
        )}

        {/* AI COACH */}
        {tab === 'AI Coach' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Your thinking partner</div>
                <h2>AURA AI Coach</h2>
                <p>One coach with context from your calendar, classes, goals, career pipeline, mind hearts, and money plan.</p>
              </div>
              <span className="orb big-orb"><Sparkles /></span>
            </div>
            <div className="panel coach-panel">
              <div className="coach-message">
                <span className="orb"><Sparkles size={17} /></span>
                <div>
                  <b>Let’s make your next move intentional.</b>
                  <p>When you send a message, your current dashboard context is sent to the AI provider configured on your server. Your API key stays on the server, never in this browser.</p>
                </div>
              </div>
              <div className="coach-prompts">
                {[
                  'Plan my day around my priorities',
                  'Help me prioritize my classes this week',
                  'Review my internship pipeline',
                  'How much can I safely spend this month?',
                  'Help me reflect on this week'
                ].map((p) => (
                  <button type="button" className="prompt-chip" key={p} onClick={() => setCoachText(p)}>
                    {p} <ArrowUpRight size={13} />
                  </button>
                ))}
              </div>
              <div className="chat-history">
                {(data.coachMessages || []).map((m, i) => (
                  <div className={`chat-bubble ${m.role}`} key={i}>
                    <small>{m.role === 'user' ? 'You' : 'AURA'}</small>
                    <p>{m.content}</p>
                  </div>
                ))}
                {coachBusy && (
                  <div className="chat-bubble assistant">
                    <small>AURA</small>
                    <p><LoaderCircle className="spin" size={15} /> Thinking…</p>
                  </div>
                )}
              </div>
              <textarea
                className="coach-input"
                placeholder="Tell AURA what is on your mind…"
                value={coachText}
                onChange={(e) => setCoachText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    askCoach();
                  }
                }}
              />
              <button type="button" className="primary" disabled={coachBusy || !coachText.trim()} onClick={askCoach}>
                <Send size={15} /> {coachBusy ? 'Thinking…' : 'Ask AURA'}
              </button>
            </div>
            <div className="card-grid">
              {['Academics', 'Career', 'Money', 'Fitness', 'Mind', 'Life'].map((c) => (
                <button
                  type="button"
                  className="panel coach-tile"
                  key={c}
                  onClick={() => setCoachText(`Act as my ${c.toLowerCase()} coach. Review the relevant information in my AURA dashboard and help me decide my next steps.`)}
                >
                  <span className="icon-tile"><Sparkles size={15} /></span>
                  <b>{c} coach</b>
                  <small>Reflect, plan, and take steady action</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS & INTEGRATIONS */}
        {tab === 'Settings' && (
          <div className="content">
            <div className="intro-row">
              <div>
                <div className="eyebrow">Personalize & connect</div>
                <h2>Settings & connections</h2>
                <p>Switch your theme anytime and manage external calendar, banking, and cloud integrations.</p>
              </div>
              <span className="icon-tile large"><Palette size={22} /></span>
            </div>

            <div className="panel" style={{ marginBottom: 18 }}>
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Appearance</span>
                  <h3>Choose your theme</h3>
                  <p className="muted" style={{ margin: '4px 0 0' }}>Switch AURA’s palette instantly. Your selection is saved automatically.</p>
                </div>
              </div>
              <div className="theme-grid" role="radiogroup" aria-label="Color theme">
                {THEMES.map((t) => {
                  const selected = (data.theme || 'wine') === t.id;
                  return (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      key={t.id}
                      className={`theme-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        update('theme', t.id);
                        notify(`Theme changed to ${t.name}`);
                      }}
                    >
                      <div className="theme-swatches" aria-hidden="true">
                        {t.swatches.map((hex) => (
                          <span key={hex} className="theme-swatch" style={{ background: hex }} />
                        ))}
                      </div>
                      <b>{t.name}</b>
                      <small>{t.description}</small>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="card-grid">
              <div className="panel integration-card">
                <div className="integration-icon"><CalendarClock /></div>
                <h3>Google Calendar</h3>
                <p className="muted">Authorize Google Calendar to read and create events. Calendar drag-and-drop works locally now; OAuth sync needs credentials.</p>
                <span className="integration-status">OAuth setup required</span>
                <button type="button" className="primary" onClick={connectGoogle}><Link2 size={15} /> Start Google OAuth</button>
              </div>
              <div className="panel integration-card">
                <div className="integration-icon"><Wallet /></div>
                <h3>Bank accounts</h3>
                <p className="muted">Secure Plaid Link flow for account authorization and transaction import. AURA never asks you to type bank passwords into the app.</p>
                <span className="integration-status">Sandbox / token storage setup required</span>
                <button type="button" className="primary" onClick={connectBank}><Link2 size={15} /> Open Plaid Link</button>
              </div>
              <div className="panel integration-card">
                <div className="integration-icon"><Database /></div>
                <h3>Cloud sync</h3>
                <p className="muted">Supabase schema files are included for authentication, Postgres, and row-level security. Configure keys to enable multi-device persistence.</p>
                <span className="integration-status">Schema included · sync not yet enabled</span>
                <a className="secondary" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
                  Open Supabase <ExternalLink size={13} />
                </a>
              </div>
            </div>
            <div className="panel">
              <span className="eyebrow">Privacy first</span>
              <h3>Before connecting accounts</h3>
              <p className="muted">Keep secrets in server environment variables, enable database row-level security, and review each provider’s permissions. Your current browser-only data is stored locally.</p>
              <button type="button" className="secondary" onClick={() => notify('See .env.example and README.md for environment variables and setup.')}>
                View setup instructions
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {modal && (
        <Modal
          title={
            modal.startsWith('assignment:')
              ? 'Add assignment'
              : {
                  task: 'New task',
                  event: 'New calendar event',
                  course: 'Add a class',
                  application: 'Track an opportunity',
                  transaction: 'Add transaction',
                  budget: 'Set your budget',
                  note: 'New note',
                  habit: 'Add a habit',
                  workout: 'Log a workout',
                  mood: 'Mood check-in',
                  goal: form.id ? 'Edit goal' : 'Create a goal',
                  checkin: 'Daily check-in'
                }[modal] || 'Add to AURA'
          }
          onClose={() => setModal('')}
        >
          {modal === 'task' && (
            <>
              <Field label="Task name">
                <input autoFocus value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to get done?" />
              </Field>
              <div className="form-grid">
                <Field label="Area">
                  <select value={form.area || 'Personal'} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                    {AREAS.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="Priority">
                  <select value={form.priority || 'Medium'} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    {['High', 'Medium', 'Low'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Due date">
                <input type="date" value={form.date || selectedDate} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </Field>
              <button type="button" className="primary full" onClick={addTask}>Add task</button>
            </>
          )}

          {modal === 'event' && (
            <>
              <Field label="Event">
                <input autoFocus value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Study session" />
              </Field>
              <div className="form-grid">
                <Field label="Date"><input type="date" value={form.date || selectedDate} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
                <Field label="Start time"><input type="time" value={form.time || '12:00'} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
              </div>
              <div className="form-grid">
                <Field label="Duration (min)"><input type="number" value={form.duration || 60} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></Field>
                <Field label="Type">
                  <select value={form.kind || 'Personal'} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                    {['Personal', 'Focus', 'Class', 'Work', 'Fitness'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
              </div>
              <button type="button" className="primary full" onClick={addEvent}>Add to calendar</button>
            </>
          )}

          {modal === 'course' && (
            <>
              <Field label="Class name"><input autoFocus value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Management Information Systems" /></Field>
              <Field label="Course code"><input value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. MIS 301" /></Field>
              <button type="button" className="primary full" onClick={addCourse}>Create class</button>
            </>
          )}

          {modal.startsWith('assignment:') && (
            <>
              <Field label="Assignment name"><input autoFocus value={form.assignment || ''} onChange={(e) => setForm({ ...form, assignment: e.target.value })} placeholder="e.g. Midterm exam" /></Field>
              <div className="form-grid">
                <Field label="Weight (%)"><input type="number" value={form.award ?? ''} onChange={(e) => setForm({ ...form, award: e.target.value })} placeholder="e.g. 20" /></Field>
                <Field label="Score (blank if pending)"><input type="number" value={form.score ?? ''} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="e.g. 92" /></Field>
              </div>
              <div className="form-grid">
                <Field label="Out of"><input type="number" value={form.outOf || 100} onChange={(e) => setForm({ ...form, outOf: e.target.value })} /></Field>
                <Field label="Due date"><input type="date" value={form.due || ''} onChange={(e) => setForm({ ...form, due: e.target.value })} /></Field>
              </div>
              <button type="button" className="primary full" onClick={() => addAssignment(Number(modal.split(':')[1]))}>Save assignment</button>
            </>
          )}

          {modal === 'application' && (
            <>
              <Field label="Company / organization"><input autoFocus value={form.company || ''} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" /></Field>
              <Field label="Role / opportunity"><input value={form.role || ''} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Product management intern" /></Field>
              <div className="form-grid">
                <Field label="Status">
                  <select value={form.status || 'Interested'} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {['Interested', 'Preparing', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Closed'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="Deadline"><input type="date" value={form.deadline || ''} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></Field>
              </div>
              <Field label="Link"><input value={form.url || ''} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></Field>
              <Field label="Notes"><textarea value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
              <button type="button" className="primary full" onClick={addApplication}>Save opportunity</button>
            </>
          )}

          {modal === 'transaction' && (
            <>
              <Field label="Description"><input autoFocus value={form.label || ''} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Groceries" /></Field>
              <div className="form-grid">
                <Field label="Amount ($)"><input type="number" value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
                <Field label="Type">
                  <select value={form.type || 'Expense'} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="Expense">Expense</option>
                    <option value="Income">Income</option>
                  </select>
                </Field>
              </div>
              <div className="form-grid">
                <Field label="Category">
                  <select value={form.category || 'Other'} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {['Housing', 'Food', 'Transport', 'Shopping', 'Education', 'Entertainment', 'Health', 'Income', 'Other'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="Date"><input type="date" value={form.date || today} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
              </div>
              <button type="button" className="primary full" onClick={addTransaction}>Save transaction</button>
            </>
          )}

          {modal === 'budget' && (
            <>
              <Field label="Monthly spending limit ($)"><input type="number" value={form.monthly ?? data.budget.monthly} onChange={(e) => setForm({ ...form, monthly: e.target.value })} /></Field>
              <Field label="Wants allocation ($)"><input type="number" value={form.wants ?? data.budget.wants} onChange={(e) => setForm({ ...form, wants: e.target.value })} /></Field>
              <Field label="Savings target ($)"><input type="number" value={form.savings ?? data.budget.savings} onChange={(e) => setForm({ ...form, savings: e.target.value })} /></Field>
              <button
                type="button"
                className="primary full"
                onClick={() => {
                  update('budget', {
                    monthly: Number(form.monthly ?? data.budget.monthly),
                    wants: Number(form.wants ?? data.budget.wants),
                    savings: Number(form.savings ?? data.budget.savings)
                  });
                  setModal('');
                  notify('Budget updated');
                }}
              >
                Save budget
              </button>
            </>
          )}

          {modal === 'note' && (
            <>
              <Field label="Title"><input autoFocus value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Note title" /></Field>
              <Field label="Your thoughts"><textarea rows="7" value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write freely…" /></Field>
              <button type="button" className="primary full" onClick={addNote}>Save note</button>
            </>
          )}

          {modal === 'habit' && (
            <>
              <Field label="Habit"><input autoFocus value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Stretch for 10 minutes" /></Field>
              <button
                type="button"
                className="primary full"
                onClick={() => {
                  if (form.name?.trim()) update('habits', [...data.habits, { id: uid(), name: form.name.trim(), done: false }]);
                  setModal('');
                }}
              >
                Add habit
              </button>
            </>
          )}

          {modal === 'workout' && (
            <>
              <Field label="Workout"><input autoFocus value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Lower body strength" /></Field>
              <div className="form-grid">
                <Field label="Type">
                  <select value={form.type || 'Strength'} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {['Strength', 'Pilates', 'Cardio', 'Dance', 'Mobility', 'Other'].map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="Duration (min)"><input type="number" value={form.minutes || 45} onChange={(e) => setForm({ ...form, minutes: e.target.value })} /></Field>
              </div>
              <button
                type="button"
                className="primary full"
                onClick={() => {
                  if (form.name?.trim()) {
                    update('workouts', [{ id: uid(), name: form.name.trim(), type: form.type || 'Strength', minutes: Number(form.minutes) || 45, date: today }, ...data.workouts]);
                  }
                  setModal('');
                  notify('Workout logged');
                }}
              >
                Save workout
              </button>
            </>
          )}

          {modal === 'mood' && (
            <>
              <p className="muted">Choose the feeling that best describes this moment.</p>
              <div className="mood-options">
                {['😊', '🙂', '😐', '😔', '😣'].map((m, i) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => {
                      update('moods', [{ id: uid(), mood: m, label: ['Great', 'Good', 'Okay', 'Low', 'Stressed'][i], date: today }, ...data.moods]);
                      setModal('');
                      notify('Check-in saved');
                    }}
                  >
                    {m}
                    <small>{['Great', 'Good', 'Okay', 'Low', 'Stressed'][i]}</small>
                  </button>
                ))}
              </div>
            </>
          )}

          {modal === 'goal' && (
            <>
              <Field label="Goal title">
                <input autoFocus value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="What are you working toward?" />
              </Field>
              <div className="form-grid">
                <Field label="Life area">
                  <select value={form.area || 'Personal'} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                    {AREAS.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="Target date">
                  <input type="date" value={form.targetDate || ''} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
                </Field>
              </div>
              <Field label="Why this matters to you (motivation)">
                <textarea rows="2" value={form.why || ''} onChange={(e) => setForm({ ...form, why: e.target.value })} placeholder="Write the deeper reason that keeps you steady…" />
              </Field>
              <Field label="Smallest step you can take today">
                <input value={form.nextAction || ''} onChange={(e) => setForm({ ...form, nextAction: e.target.value })} placeholder="e.g. Draft 2 bullet points or study for 25 minutes" />
              </Field>
              <button type="button" className="primary full" onClick={saveGoal}>
                {form.id ? 'Save changes' : 'Create goal'}
              </button>
            </>
          )}

          {modal === 'checkin' && (
            <>
              <p className="muted">A quick reset to get your day out of your head and into your plan.</p>
              <Field label="What happened today?">
                <textarea autoFocus rows="4" value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="I went to class, finished my assignment, worked out…" />
              </Field>
              <Field label="One thing to prioritize next">
                <input value={form.next || ''} onChange={(e) => setForm({ ...form, next: e.target.value })} placeholder="The most important next step" />
              </Field>
              <button
                type="button"
                className="primary full"
                onClick={() => {
                  const body = [form.body, form.next ? `Next: ${form.next}` : ''].filter(Boolean).join('\n');
                  update('notes', [{ id: uid(), title: `Daily check-in · ${today}`, body, date: today }, ...data.notes]);
                  if (form.next?.trim()) {
                    update('tasks', [{ id: uid(), title: form.next.trim(), area: 'Personal', date: today, done: false, priority: 'High' }, ...data.tasks]);
                  }
                  setModal('');
                  notify('Check-in saved to your notes');
                }}
              >
                Save my check-in
              </button>
            </>
          )}
        </Modal>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;