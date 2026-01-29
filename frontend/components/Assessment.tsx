
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Level, Question, Attempt } from '../types';
import { apiService } from '../services/apiService';
import { AlertTriangle, Clock, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface AssessmentProps {
  level: Level;
  userId: string;
  onComplete: () => void;
  onCancel: () => void;
}

export const Assessment: React.FC<AssessmentProps> = ({ level, userId, onComplete, onCancel }) => {
  // Setup questions (shuffle if needed)
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    if (level.shuffleQuestions) {
      setQuestions([...level.questions].sort(() => 0.5 - Math.random()));
    } else {
      setQuestions(level.questions);
    }
  }, [level]);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(level.durationMinutes * 60);
  const [violations, setViolations] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<{ passed: boolean; score: number } | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reviewMode, setReviewMode] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Helper to calculate score with Negative Marking logic
  const calculateResult = useCallback(() => {
    let score = 0;
    const pointsPerQ = 100 / level.questions.length;

    level.questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        score += pointsPerQ;
      } else if (answers[q.id] !== undefined && level.enableNegativeMarking) {
        // Negative marking: -25% of question value
        score -= (pointsPerQ * 0.25);
      }
    });

    score = Math.max(0, Math.round(score)); // Ensure no negative total score
    const passed = score >= level.passingScore;
    return { score, passed };
  }, [answers, level]);

  // Submit Handler
  const handleSubmit = useCallback(async () => {
    if (isSubmitted) return;
    setIsSubmitted(true);

    const { score, passed } = calculateResult();
    setResult({ score, passed });

    // Determine badge based on attempts
    const previousAttempts = (await apiService.getAttempts(userId)).filter(a => a.levelId === level.id);
    let badgeEarned: string | undefined;

    if (passed) {
      // Trigger Confetti
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#a78bfa', '#c4b5fd', '#fbbf24', '#f59e0b']
      });

      if (previousAttempts.length === 0) badgeEarned = 'GOLD';
      else if (previousAttempts.length === 1) badgeEarned = 'SILVER';
      else if (previousAttempts.length === 2) badgeEarned = 'BRONZE';
      else badgeEarned = 'PERSISTENT';

      // Update user level and badge via apiService
      try {
        const currentUser = await apiService.getUserByEmail(apiService.checkSession()?.email || '');
        if (currentUser) {
          const updatedUser = { ...currentUser, currentLevel: level.id + 1 };
          if (badgeEarned && !updatedUser.badges.includes(badgeEarned)) {
            updatedUser.badges = [...updatedUser.badges, badgeEarned];
          }
          await apiService.updateUser(updatedUser);
        }
      } catch (e) { console.error(e); }
    }

    const attempt: Attempt = {
      id: Date.now().toString(),
      userId,
      levelId: level.id,
      score,
      passed,
      timestamp: new Date().toISOString(),
      attemptNumber: previousAttempts.length + 1,
      violations,
      answers: answers // Save User Answers
    };
    await apiService.saveAttempt(attempt);

  }, [calculateResult, isSubmitted, level.id, userId, violations, answers]);

  // Timer Effect
  useEffect(() => {
    if (isSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [handleSubmit, isSubmitted]);

  // --- ANTI-CHEATING MECHANISMS ---

  // 1. Tab Switching / Visibility Change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmitted) {
        setViolations((v) => {
          const newV = v + 1;
          if (newV >= 3) {
            setWarningMsg("Maximum violations exceeded. Auto-submitting.");
            handleSubmit();
          } else {
            setWarningMsg(`Warning: Tab switching detected! (${newV}/3 strikes)`);
          }
          return newV;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [handleSubmit, isSubmitted]);

  // 2. Prevent Copy/Paste/Context Menu
  useEffect(() => {
    const preventDefault = (e: Event) => e.preventDefault();
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F12, Ctrl+Shift+I, Ctrl+C, Ctrl+V, Alt+Tab (heuristically)
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        (e.ctrlKey && ['c', 'v', 'x', 'u'].includes(e.key.toLowerCase()))
      ) {
        e.preventDefault();
        setWarningMsg("Keyboard shortcut blocked!");
      }
    };

    window.addEventListener('contextmenu', preventDefault);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('copy', preventDefault);
    window.addEventListener('paste', preventDefault);
    window.addEventListener('cut', preventDefault);

    return () => {
      window.removeEventListener('contextmenu', preventDefault);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('copy', preventDefault);
      window.removeEventListener('paste', preventDefault);
      window.removeEventListener('cut', preventDefault);
    };
  }, []);

  // Format Timer
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleOptionSelect = (qId: string, optIndex: number) => {
    if (!isSubmitted) {
      setAnswers(prev => ({ ...prev, [qId]: optIndex }));
    }
  };

  // --- RENDER ---

  if (questions.length === 0) return <div>Loading...</div>;

  if (result) {
    if (reviewMode && level.showAnswersAfter) {
      // --- REVIEW MODE ---
      return (
        <div className="fixed inset-0 bg-slate-50 overflow-auto z-50 p-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Assessment Review</h2>
              <button onClick={onComplete} className="px-6 py-2 bg-slate-800 text-white rounded-lg">Exit Review</button>
            </div>
            <div className="space-y-6">
              {questions.map((q, i) => {
                const userAns = answers[q.id];
                const isCorrect = userAns === q.correctAnswer;
                return (
                  <div key={q.id} className={`p-6 rounded-lg border-2 ${isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                    <h3 className="font-bold text-lg mb-4">{i + 1}. {q.text}</h3>
                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className={`p-3 rounded flex justify-between items-center
                                                ${oIdx === q.correctAnswer ? 'bg-green-200 text-green-900 font-bold' : ''}
                                                ${oIdx === userAns && oIdx !== q.correctAnswer ? 'bg-red-200 text-red-900' : 'bg-white'}
                                            `}>
                          <span>{opt}</span>
                          {oIdx === q.correctAnswer && <CheckCircle size={18} />}
                          {oIdx === userAns && oIdx !== q.correctAnswer && <XCircle size={18} />}
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-sm font-bold">
                      {isCorrect ? <span className="text-green-700">Correct (+1)</span> : <span className="text-red-700">{userAns === undefined ? 'Skipped' : level.enableNegativeMarking ? 'Incorrect (-0.25)' : 'Incorrect'}</span>}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in mt-10">
        <div className={`p-8 text-center ${result.passed ? 'bg-green-50' : 'bg-red-50'}`}>
          {result.passed ? (
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
          ) : (
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
          )}
          <h2 className="text-3xl font-bold mb-2 text-slate-800">
            {result.passed ? 'Assessment Passed!' : 'Assessment Failed'}
          </h2>
          <p className="text-slate-600 mb-6">
            You scored <span className="font-bold text-lg">{result.score}%</span>.
            Passing score was {level.passingScore}%.
          </p>

          <div className="flex justify-center gap-4">
            <button
              onClick={onComplete}
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Return to Dashboard
            </button>
            {level.showAnswersAfter && (
              <button onClick={() => setReviewMode(true)} className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                Review Answers
              </button>
            )}
          </div>
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <h3 className="font-semibold text-slate-700 mb-2">Performance Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-white p-3 rounded border">
              <span className="text-slate-500">Violations Detected</span>
              <p className={`font-bold ${violations > 0 ? 'text-red-600' : 'text-green-600'}`}>{violations}</p>
            </div>
            <div className="bg-white p-3 rounded border">
              <span className="text-slate-500">Time Used</span>
              <p className="font-bold text-slate-800">{formatTime((level.durationMinutes * 60) - timeLeft)}</p>
            </div>
          </div>
          {level.enableNegativeMarking && <p className="text-xs text-center mt-4 text-orange-600 font-bold">* Negative marking was enabled for this assessment.</p>}
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];

  return (
    <div ref={containerRef} className="fixed inset-0 bg-slate-100 z-50 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center select-none">
        <div>
          <h2 className="text-xl font-bold text-violet-900">{level.title}</h2>
          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
            <span className="bg-violet-100 text-violet-700 px-2 py-0.5 rounded">Q{currentQuestionIndex + 1}/{questions.length}</span>
            <span>Category: {level.category}</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className={`flex items-center gap-2 font-mono text-xl font-bold ${timeLeft < 60 ? 'text-red-600 animate-pulse' : 'text-slate-700'}`}>
            <Clock size={24} />
            {formatTime(timeLeft)}
          </div>
          {violations > 0 && (
            <div className="flex items-center gap-1 text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-200">
              <AlertTriangle size={16} />
              <span className="font-bold">{violations}/3</span>
            </div>
          )}
        </div>
      </div>

      {/* Warning Toast */}
      {warningMsg && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg font-semibold animate-bounce flex items-center gap-2 z-50">
          <ShieldAlert />
          {warningMsg}
          <button onClick={() => setWarningMsg(null)} className="ml-2 hover:text-red-200">✕</button>
        </div>
      )}

      {/* Main Question Area */}
      <div className="flex-1 overflow-auto p-6 md:p-12 select-none">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-slate-100">
            <p className="text-xl md:text-2xl font-medium text-slate-800 leading-relaxed">
              {currentQ.text}
            </p>
          </div>

          <div className="grid gap-4">
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleOptionSelect(currentQ.id, idx)}
                className={`text-left p-5 rounded-xl border-2 transition-all duration-200 group flex items-center justify-between
                            ${answers[currentQ.id] === idx
                    ? 'border-violet-600 bg-violet-50'
                    : 'border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50'}`}
              >
                <span className={`text-lg ${answers[currentQ.id] === idx ? 'text-violet-900 font-semibold' : 'text-slate-600'}`}>
                  {opt}
                </span>
                {answers[currentQ.id] === idx && <CheckCircle className="text-violet-600 w-6 h-6" />}
              </button>
            ))}
          </div>
          {level.enableNegativeMarking && <p className="text-xs text-orange-500 mt-4 text-center">⚠ Negative Marking Enabled: Incorrect answers deduct points.</p>}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-slate-200 p-4 md:px-8">
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <button
            onClick={() => setCurrentQuestionIndex(p => Math.max(0, p - 1))}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {currentQuestionIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-2.5 rounded-lg font-bold shadow-lg shadow-green-200 transition-all hover:scale-105"
            >
              Submit Assessment
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestionIndex(p => Math.min(questions.length - 1, p + 1))}
              className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-2.5 rounded-lg font-bold shadow-lg shadow-violet-200 transition-all hover:scale-105"
            >
              Next Question
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
