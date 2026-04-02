/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Coffee, 
  Brain, 
  Trophy, 
  Settings, 
  MessageSquare, 
  CheckCircle2, 
  Clock,
  Sparkles
} from 'lucide-react';
import { cn } from './lib/utils';
import { getCoachFeedback } from './lib/coach';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

interface Session {
  id: string;
  task: string;
  duration: number;
  timestamp: Date;
  mode: TimerMode;
}

const MODES: Record<TimerMode, { label: string; duration: number; color: string; icon: any }> = {
  work: { label: 'Focus', duration: 25 * 60, color: 'text-focus-accent', icon: Brain },
  shortBreak: { label: 'Short Break', duration: 5 * 60, color: 'text-emerald-400', icon: Coffee },
  longBreak: { label: 'Long Break', duration: 15 * 60, color: 'text-indigo-400', icon: Trophy },
};

export default function App() {
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration);
  const [isActive, setIsActive] = useState(false);
  const [task, setTask] = useState('');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [coachMessage, setCoachMessage] = useState("Ready to crush your goals?");
  const [isCoachLoading, setIsCoachLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateCoach = useCallback(async (state: 'working' | 'break' | 'finished') => {
    setIsCoachLoading(true);
    const msg = await getCoachFeedback(task || 'General Study', state, sessions.length);
    setCoachMessage(msg);
    setIsCoachLoading(false);
  }, [task, sessions.length]);

  const handleComplete = useCallback(() => {
    setIsActive(false);
    const newSession: Session = {
      id: Math.random().toString(36).substr(2, 9),
      task: task || 'General Study',
      duration: MODES[mode].duration,
      timestamp: new Date(),
      mode,
    };
    setSessions(prev => [newSession, ...prev]);
    updateCoach('finished');
    
    // Auto-switch modes
    if (mode === 'work') {
      const workSessions = sessions.filter(s => s.mode === 'work').length + 1;
      setMode(workSessions % 4 === 0 ? 'longBreak' : 'shortBreak');
    } else {
      setMode('work');
    }
  }, [mode, task, sessions, updateCoach]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleComplete();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, handleComplete]);

  useEffect(() => {
    setTimeLeft(MODES[mode].duration);
    setIsActive(false);
  }, [mode]);

  const toggleTimer = () => {
    if (!isActive) {
      updateCoach(mode === 'work' ? 'working' : 'break');
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODES[mode].duration);
  };

  const progress = ((MODES[mode].duration - timeLeft) / MODES[mode].duration) * 100;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <header className="w-full flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-focus-accent/20 rounded-xl">
            <Sparkles className="w-6 h-6 text-focus-accent" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">FocusFlow</h1>
        </div>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-white/5 rounded-full transition-colors"
        >
          <Settings className="w-6 h-6 text-focus-muted" />
        </button>
      </header>

      <main className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Timer & Coach */}
        <div className="lg:col-span-7 space-y-8">
          {/* Timer Card */}
          <section className="glass-card rounded-3xl p-8 flex flex-col items-center space-y-8 relative overflow-hidden">
            {/* Progress Background */}
            <div 
              className="absolute bottom-0 left-0 h-1 bg-focus-accent transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            />

            <div className="flex space-x-2 p-1 bg-focus-bg/50 rounded-2xl border border-white/5">
              {(Object.keys(MODES) as TimerMode[]).map((m) => {
                const M = MODES[m];
                const Icon = M.icon;
                return (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={cn(
                      "flex items-center space-x-2 px-4 py-2 rounded-xl transition-all text-sm font-medium",
                      mode === m 
                        ? "bg-focus-accent text-focus-bg shadow-lg" 
                        : "text-focus-muted hover:text-focus-text hover:bg-white/5"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{M.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative flex items-center justify-center">
              <motion.div 
                key={timeLeft}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={cn(
                  "text-8xl md:text-9xl font-mono font-bold tracking-tighter",
                  MODES[mode].color
                )}
              >
                {formatTime(timeLeft)}
              </motion.div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTimer}
                className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center transition-all timer-glow",
                  isActive 
                    ? "bg-white/10 text-white hover:bg-white/20" 
                    : "bg-focus-accent text-focus-bg hover:scale-105 active:scale-95"
                )}
              >
                {isActive ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-current" />}
              </button>
              <button
                onClick={resetTimer}
                className="w-14 h-14 rounded-full bg-white/5 text-focus-muted flex items-center justify-center hover:bg-white/10 hover:text-focus-text transition-all"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
            </div>
          </section>

          {/* Coach Feedback */}
          <section className="glass-card rounded-3xl p-6 flex items-start space-x-4 relative">
            <div className="p-3 bg-focus-accent/10 rounded-2xl shrink-0">
              <MessageSquare className="w-6 h-6 text-focus-accent" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-focus-muted uppercase tracking-wider">Focus Coach</h3>
              <AnimatePresence mode="wait">
                <motion.p 
                  key={coachMessage}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className={cn(
                    "text-lg leading-relaxed",
                    isCoachLoading && "animate-pulse"
                  )}
                >
                  {coachMessage}
                </motion.p>
              </AnimatePresence>
            </div>
          </section>
        </div>

        {/* Right Column: Tasks & History */}
        <div className="lg:col-span-5 space-y-8">
          {/* Task Input */}
          <section className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center space-x-2 text-focus-muted">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="font-semibold">Current Focus</h3>
            </div>
            <input
              type="text"
              placeholder="What are you working on?"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className="w-full bg-focus-bg/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-focus-accent transition-all placeholder:text-focus-muted/50"
            />
          </section>

          {/* Session History */}
          <section className="glass-card rounded-3xl p-6 space-y-4 flex flex-col h-[400px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-focus-muted">
                <Clock className="w-5 h-5" />
                <h3 className="font-semibold">Session History</h3>
              </div>
              <span className="text-xs font-mono bg-focus-accent/20 text-focus-accent px-2 py-1 rounded-lg">
                {sessions.length} sessions
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {sessions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-focus-muted/50 space-y-2">
                  <Trophy className="w-12 h-12 opacity-20" />
                  <p className="text-sm">No sessions completed yet.</p>
                </div>
              ) : (
                sessions.map((s) => (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={s.id}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        s.mode === 'work' ? "bg-focus-accent" : "bg-emerald-400"
                      )} />
                      <div>
                        <p className="text-sm font-medium truncate max-w-[150px]">{s.task}</p>
                        <p className="text-[10px] text-focus-muted">
                          {s.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-focus-muted">
                      {Math.round(s.duration / 60)}m
                    </span>
                  </motion.div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="text-focus-muted text-sm flex items-center space-x-4 opacity-50 hover:opacity-100 transition-opacity">
        <p>© 2026 FocusFlow</p>
        <span>•</span>
        <p>Built for Deep Work</p>
      </footer>

      {/* Settings Modal (Simplified) */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-focus-bg/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-md rounded-3xl p-8 space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Timer Settings</h2>
                <button onClick={() => setShowSettings(false)} className="text-focus-muted hover:text-focus-text">×</button>
              </div>
              <div className="space-y-4">
                <p className="text-sm text-focus-muted italic">Custom durations coming soon. Stay focused with the defaults for now!</p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl text-center">
                    <p className="text-xs text-focus-muted">Focus</p>
                    <p className="font-bold">25m</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl text-center">
                    <p className="text-xs text-focus-muted">Short</p>
                    <p className="font-bold">5m</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl text-center">
                    <p className="text-xs text-focus-muted">Long</p>
                    <p className="font-bold">15m</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full py-3 bg-focus-accent text-focus-bg font-bold rounded-xl hover:scale-[1.02] transition-transform"
              >
                Close Settings
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
