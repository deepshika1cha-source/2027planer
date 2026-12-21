import React, { useId, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Droplets, Heart, Plus, X } from 'lucide-react';
import { MIND_LEVELS } from './dailyContent.js';

/**
 * Holographic 3D frosted-white / pearlescent glass progress ring.
 */
export function GlassRing({ pct = 0, size = 132, stroke = 12, label, sublabel }) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  const id = useId().replace(/:/g, '');
  const radius = (size - stroke - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const center = size / 2;

  return (
    <div className="glass-ring-wrap" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="glass-ring-svg"
        role="img"
        aria-label={`${clamped}% ${sublabel || 'complete'}`}
      >
        <defs>
          <linearGradient id={`holo-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="28%" stopColor="#f7e8d6" stopOpacity="0.94" />
            <stop offset="56%" stopColor="#e5f1ff" stopOpacity="0.96" />
            <stop offset="80%" stopColor="#f6dce7" stopOpacity="0.93" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.99" />
          </linearGradient>
          <linearGradient id={`sheen-${id}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.52" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#d9b56c" stopOpacity="0.22" />
          </linearGradient>
          <filter id={`glassGlow-${id}`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer frosted track recess */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255, 248, 242, 0.14)"
          strokeWidth={stroke}
        />
        {/* Specular outer rim */}
        <circle
          cx={center}
          cy={center}
          r={radius + stroke / 2}
          fill="none"
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="0.75"
        />
        {/* Holographic 3D white glass progress arc */}
        {clamped > 0 && (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#holo-${id})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            filter={`url(#glassGlow-${id})`}
            className="glass-ring-arc"
          />
        )}
        {/* Delicate inner specular highlight */}
        <circle
          cx={center}
          cy={center}
          r={radius - stroke / 2 - 2}
          fill={`url(#sheen-${id})`}
          fillOpacity="0.16"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="0.7"
        />
      </svg>
      <div className="glass-ring-center">
        <strong>{label !== undefined ? label : `${clamped}%`}</strong>
        {sublabel && <span>{sublabel}</span>}
      </div>
    </div>
  );
}

/**
 * Holographic 3D frosted-white / opalescent glass progress bar.
 */
export function GlassBar({ pct = 0, height = 10, label = '' }) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  return (
    <div
      className="glass-bar"
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progress'}
    >
      <div className="glass-bar-fill" style={{ width: `${clamped}%` }} />
    </div>
  );
}

/**
 * Interactive 5-heart mind meter with frosted glass/ruby fill.
 */
export function MindHearts({ value = 0, onChange, note = '', onNoteChange, history = [], compact = false }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;
  const info = MIND_LEVELS.find((m) => m.value === (display || value));

  return (
    <div className={`mind-hearts-widget ${compact ? 'is-compact' : ''}`}>
      <div className="hearts-row" role="radiogroup" aria-label="Mind fullness in hearts">
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = n <= display;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} of 5 hearts: ${MIND_LEVELS[n - 1].label}`}
              className={`heart-btn ${filled ? 'is-filled' : ''}`}
              onMouseEnter={() => setHovered(n)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => onChange(value === n ? n - 1 : n)}
            >
              <Heart size={compact ? 24 : 30} strokeWidth={1.6} fill={filled ? 'currentColor' : 'none'} />
            </button>
          );
        })}
        <span className="hearts-count tabular">{value ? `${value}/5` : '0/5'}</span>
      </div>

      <p className="hearts-caption">
        {info ? (
          <>
            <strong>{info.label}</strong> · {info.note}
          </>
        ) : (
          'Tap the hearts to capture how full and steady your mind feels today.'
        )}
      </p>

      {onNoteChange && (
        <input
          className="subtle-input"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="One gentle line about your headspace today…"
          aria-label="Mind note for today"
        />
      )}

      {history.length > 0 && (
        <div className="hearts-history" aria-label="Recent 7-day mind hearts">
          {history.map((d) => (
            <div className="hearts-day" key={d.iso} title={`${d.label}: ${d.hearts}/5 hearts`}>
              <div className="hearts-mini-stack" aria-hidden="true">
                {[5, 4, 3, 2, 1].map((lv) => (
                  <span key={lv} className={`mini-heart-gem ${lv <= d.hearts ? 'is-lit' : ''}`} />
                ))}
              </div>
              <small>{d.short}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * 5 holographic glass beads for horoscope domain resonance ratings.
 */
export function GlassBeads({ rating = 3, label = '' }) {
  const safe = Math.max(0, Math.min(5, rating));
  return (
    <div className="glass-beads" aria-label={`${label} ${safe} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`glass-bead ${n <= safe ? 'is-filled' : ''}`} aria-hidden="true" />
      ))}
      <span className="glass-beads-label tabular">{safe}/5</span>
    </div>
  );
}

/**
 * Home Academics Summary panel.
 */
export function AcademicSummaryPanel({ courses, academicTasks, courseGrade, onOpenAcademics, onAddCourse }) {
  const gradedAverages = courses
    .map((c) => courseGrade(c))
    .filter((g) => g !== null && !Number.isNaN(g));
  const overallAvg = gradedAverages.length
    ? Math.round((gradedAverages.reduce((a, b) => a + b, 0) / gradedAverages.length) * 10) / 10
    : null;
  const upcoming = academicTasks.filter((t) => !t.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

  return (
    <div className="panel academics-summary-panel">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Scholar’s Ledger</span>
          <h3>Academics at a glance</h3>
        </div>
        <button className="text-btn" onClick={onOpenAcademics}>
          Open hub <ArrowUpRight size={14} />
        </button>
      </div>

      {courses.length === 0 && upcoming.length === 0 ? (
        <div className="empty-inline">
          <BookOpen size={24} className="gold-icon" />
          <p>No courses added yet. Add your classes or drop in a syllabus PDF to see grades and upcoming deadlines here.</p>
          <button className="secondary" onClick={onAddCourse}>
            <Plus size={14} /> Add first class
          </button>
        </div>
      ) : (
        <>
          <div className="acad-stats-row">
            <div className="acad-stat">
              <span>Current average</span>
              <strong className="tabular">{overallAvg !== null ? `${overallAvg}%` : '—'}</strong>
            </div>
            <div className="acad-stat">
              <span>Active classes</span>
              <strong className="tabular">{courses.length}</strong>
            </div>
            <div className="acad-stat">
              <span>Open deadlines</span>
              <strong className="tabular">{upcoming.length}</strong>
            </div>
          </div>

          {courses.length > 0 && (
            <div className="acad-courses-mini">
              {courses.slice(0, 3).map((c) => {
                const g = courseGrade(c);
                return (
                  <div className="acad-course-row" key={c.id}>
                    <div className="acad-course-meta">
                      <b>{c.name}</b>
                      <small>{c.code || 'Course'} · {c.assignments.length} item{c.assignments.length === 1 ? '' : 's'}</small>
                    </div>
                    <div className="acad-course-progress">
                      <GlassBar pct={g ?? 0} height={8} label={`${c.name} grade`} />
                      <span className="tabular">{g !== null ? `${g}%` : 'Pending'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {upcoming.length > 0 && (
            <div className="acad-upcoming-list">
              <div className="eyebrow" style={{ marginBottom: 8 }}>Next up</div>
              {upcoming.slice(0, 3).map((t) => (
                <div className="acad-deadline-item" key={t.id}>
                  <span className="acad-deadline-title">{t.title}</span>
                  <span className="acad-deadline-date tabular">{t.date || 'Flexible'}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Daily life structure panel: Morning / Midday / Evening rhythm + 8-glass hydration tracker.
 */
export function DailyRhythmPanel({ rhythm, onToggle, onAdd, onDelete, water, onSetWater }) {
  const [newTitle, setNewTitle] = useState('');
  const [period, setPeriod] = useState('Morning');
  const periods = ['Morning', 'Midday', 'Evening'];
  const doneCount = rhythm.filter((r) => r.done).length;

  const submit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAdd(period, newTitle.trim());
    setNewTitle('');
  };

  return (
    <div className="panel rhythm-panel">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Daily Structure</span>
          <h3>Your daily rhythm</h3>
        </div>
        <span className="panel-meta tabular">{doneCount}/{rhythm.length} completed</span>
      </div>

      <GlassBar pct={rhythm.length ? (doneCount / rhythm.length) * 100 : 0} height={9} label="Daily rhythm completion" />

      <div className="rhythm-grid">
        {periods.map((p) => {
          const items = rhythm.filter((r) => r.period === p);
          return (
            <div className="rhythm-col" key={p}>
              <div className="rhythm-period-head">{p}</div>
              {items.map((item) => (
                <div className={`rhythm-item ${item.done ? 'is-done' : ''}`} key={item.id}>
                  <button
                    type="button"
                    className={`check ${item.done ? 'checked' : ''}`}
                    onClick={() => onToggle(item.id)}
                    aria-label={`Mark ${item.title} ${item.done ? 'incomplete' : 'complete'}`}
                  >
                    {item.done && <Check size={12} />}
                  </button>
                  <span className="rhythm-text">{item.title}</span>
                  <button
                    type="button"
                    className="subtle-icon"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Remove ${item.title}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
              {!items.length && <small className="empty-inline-text">Quiet window</small>}
            </div>
          );
        })}
      </div>

      <form className="rhythm-add-row" onSubmit={submit}>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Time of day">
          {periods.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a ritual or block to your day…"
          aria-label="New daily rhythm item"
        />
        <button type="submit" className="secondary">
          <Plus size={14} /> Add
        </button>
      </form>

      <div className="hydration-strip">
        <div className="hydration-top">
          <div className="hydration-meta">
            <Droplets size={16} className="water-icon" />
            <span>Hydration</span>
            <strong className="tabular">{water}/8 glasses</strong>
          </div>
          <div className="water-bar" role="progressbar" aria-valuenow={water} aria-valuemin={0} aria-valuemax={8} aria-label="Daily hydration">
            <div className="water-bar-fill" style={{ width: `${Math.min(100, (water / 8) * 100)}%` }} />
          </div>
        </div>
        <div className="water-glasses" role="group" aria-label="Daily water intake">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((g) => (
            <button
              key={g}
              type="button"
              className={`water-glass ${g <= water ? 'is-full' : ''}`}
              onClick={() => onSetWater(water === g ? g - 1 : g)}
              aria-label={`${g} of 8 glasses of water`}
            >
              <span className="water-liquid" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
