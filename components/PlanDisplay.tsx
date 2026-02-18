import React, { useState, useEffect, useRef } from 'react';
import { FitnessPlan, UserProgress } from '../types';

interface Props {
  plan: FitnessPlan;
  progress: UserProgress;
  onToggle: (id: string) => void;
}

// Helper component for the countdown timer
const RestTimer: React.FC<{ durationStr: string; onComplete: () => void }> = ({ durationStr, onComplete }) => {
  const parseSeconds = (str: string): number => {
    const num = parseInt(str.replace(/[^0-9]/g, '')) || 60;
    if (str.toLowerCase().includes('min')) return num * 60;
    return num;
  };

  const initialSeconds = parseSeconds(durationStr);
  const [seconds, setSeconds] = useState(initialSeconds);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [onComplete]);

  const progressPct = (seconds / initialSeconds) * 100;

  return (
    <div className="flex flex-col items-center bg-pink-400 text-white rounded-xl p-3 shadow-lg animate-in fade-in zoom-in duration-300">
      <div className="relative w-12 h-12 flex items-center justify-center mb-1">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="50%" cy="50%" r="40%" className="stroke-white/20 fill-none" strokeWidth="4" />
          <circle
            cx="50%" cy="50%" r="40%"
            className="stroke-white fill-none transition-all duration-1000 ease-linear"
            strokeWidth="4" strokeLinecap="round"
            strokeDasharray="100.5"
            strokeDashoffset={100.5 - (100.5 * progressPct) / 100}
          />
        </svg>
        <span className="absolute text-[10px] font-bold">{seconds}s</span>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-tighter">Resting...</span>
    </div>
  );
};

const PlanDisplay: React.FC<Props> = ({ plan, progress, onToggle }) => {
  const [activeTab, setActiveTab] = useState<'workout' | 'diet' | 'overview'>('workout');
  const [selectedDay, setSelectedDay] = useState(0);
  const [activeTimerId, setActiveTimerId] = useState<string | null>(null);

  const workoutPlan = plan?.workoutPlan || [];
  const dietPlan = plan?.dietPlan || [];
  const currentWorkout = workoutPlan[selectedDay];
  const currentDiet = dietPlan[selectedDay];

  const isCompleted = (id: string) => progress.completedItems.includes(id);

  const calculateOverallProgress = () => {
    let totalItems = 0;
    workoutPlan.forEach(day => totalItems += day.exercises?.length || 0);
    dietPlan.forEach(_ => totalItems += 4); 
    return Math.round((progress.completedItems.length / totalItems) * 100) || 0;
  };

  const getDayProgress = (dayIdx: number) => {
    const workouts = workoutPlan[dayIdx]?.exercises?.length || 0;
    const meals = 4;
    const total = workouts + meals;
    const completed = progress.completedItems.filter(id => id.startsWith(`${dayIdx}-`)).length;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const handleToggleExercise = (id: string, currentlyCompleted: boolean) => {
    onToggle(id);
    if (!currentlyCompleted) {
      setActiveTimerId(id);
    } else {
      if (activeTimerId === id) setActiveTimerId(null);
    }
  };

  if (!workoutPlan.length || !dietPlan.length) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500 italic">Plan building in progress. Try generating again!</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-pink-400 rounded-3xl p-8 mb-8 text-white shadow-xl shadow-pink-100 overflow-hidden relative">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-2">BlushBurn 7-Day Cycle</h2>
            <p className="text-pink-50 opacity-90 max-w-2xl">{plan.generalAdvice}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col items-center min-w-[140px]">
            <span className="text-xs font-bold uppercase tracking-widest text-pink-50 mb-1">Progress</span>
            <span className="text-4xl font-extrabold">{calculateOverallProgress()}%</span>
            <div className="w-full bg-pink-900/30 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-white transition-all duration-700" 
                style={{ width: `${calculateOverallProgress()}%` }}
              />
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 bg-pink-300 rounded-full opacity-30 blur-3xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-50">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">Navigation</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setActiveTab('workout')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${activeTab === 'workout' ? 'bg-pink-400 text-white shadow-lg shadow-pink-100' : 'text-gray-600 hover:bg-pink-50'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Burn (Workouts)
              </button>
              <button
                onClick={() => setActiveTab('diet')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${activeTab === 'diet' ? 'bg-pink-400 text-white shadow-lg shadow-pink-100' : 'text-gray-600 hover:bg-pink-50'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                Blush (Nutrition)
              </button>
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold ${activeTab === 'overview' ? 'bg-pink-400 text-white shadow-lg shadow-pink-100' : 'text-gray-600 hover:bg-pink-50'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                Summary
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-50">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">Current Week</h3>
            <div className="grid grid-cols-4 lg:grid-cols-1 gap-2">
              {workoutPlan.map((d, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedDay(idx)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex justify-between items-center ${selectedDay === idx ? 'bg-gray-900 text-white' : 'bg-pink-50 text-pink-400 hover:bg-pink-100'}`}
                >
                  <span className="truncate mr-1">{d.day || `Day ${idx + 1}`}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0 ${selectedDay === idx ? 'bg-pink-400' : 'bg-white text-pink-300'}`}>
                    {getDayProgress(idx)}%
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-pink-50 rounded-2xl p-5 border border-pink-100">
            <h4 className="text-pink-800 font-bold text-sm mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" /></svg>
              Glow on a Budget
            </h4>
            <ul className="text-xs text-pink-700 space-y-2 list-disc ml-4">
              {plan.budgetTips?.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-9">
          {activeTab === 'workout' && currentWorkout && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-pink-50">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{currentWorkout.day} Routine</h3>
                  <p className="text-pink-400 font-semibold">{currentWorkout.focus}</p>
                </div>
                <div className="hidden md:block text-right">
                  <span className="text-xs font-bold text-gray-400 block uppercase">Volume</span>
                  <span className="text-lg font-bold text-gray-700">{currentWorkout.exercises?.length || 0} Sets</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentWorkout.exercises?.map((ex, idx) => {
                  const itemId = `${selectedDay}-workout-${ex.name}`;
                  const completed = isCompleted(itemId);
                  const isTimerActive = activeTimerId === itemId;

                  return (
                    <div key={idx} className={`bg-white p-6 rounded-2xl border transition-all group relative overflow-hidden ${completed ? 'opacity-70 border-pink-100 bg-pink-50/20' : 'border-pink-50 shadow-sm hover:border-pink-200 hover:shadow-md'}`}>
                      {isTimerActive && (
                        <div className="absolute top-4 right-4 z-20">
                          <RestTimer durationStr={ex.rest} onComplete={() => setActiveTimerId(null)} />
                        </div>
                      )}
                      
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-start gap-3">
                          <input 
                            type="checkbox" 
                            checked={completed} 
                            onChange={() => handleToggleExercise(itemId, completed)}
                            className="w-5 h-5 rounded-md border-gray-300 text-pink-400 focus:ring-pink-400 cursor-pointer mt-1"
                          />
                          <div className="flex-1">
                            <h4 className={`font-bold text-lg leading-tight transition-colors ${completed ? 'text-gray-400 line-through' : 'text-gray-800 group-hover:text-pink-500'}`}>{ex.name}</h4>
                            <span className="bg-pink-50 text-pink-400 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight mt-1 inline-block">Reps: {ex.reps}</span>
                          </div>
                        </div>
                        <a 
                          href={ex.videoUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-2 bg-pink-50 text-pink-400 rounded-full hover:bg-pink-400 hover:text-white transition-all shadow-sm"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                        </a>
                      </div>
                      
                      <div className="flex items-center gap-6 mb-4 ml-8">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Sets</span>
                          <span className={`font-bold ${completed ? 'text-gray-400' : 'text-gray-700'}`}>{ex.sets}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Rest</span>
                          <span className={`font-bold ${completed ? 'text-gray-400' : 'text-gray-700'}`}>{ex.rest}</span>
                        </div>
                      </div>

                      <div className="bg-pink-50/30 rounded-xl p-3 border border-pink-50/50 ml-8">
                        <p className={`text-xs italic leading-relaxed ${completed ? 'text-gray-300' : 'text-pink-400'}`}>"{ex.notes}"</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'diet' && currentDiet && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-50">
                <h3 className="text-2xl font-bold text-gray-800">{currentDiet.day} Glow Fuel</h3>
                <p className="text-pink-400 font-semibold italic">Eat well, feel amazing, stay sharp for class.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {currentDiet.meals && Object.entries(currentDiet.meals).map(([type, meal]) => {
                  const itemId = `${selectedDay}-diet-${type}`;
                  const completed = isCompleted(itemId);
                  return (
                    <div key={type} className={`bg-white rounded-3xl overflow-hidden border transition-all flex flex-col group ${completed ? 'opacity-60 border-pink-100' : 'border-pink-50 shadow-sm'}`}>
                      <div className={`${completed ? 'bg-pink-100' : 'bg-gray-900 group-hover:bg-pink-950'} px-5 py-3 flex justify-between items-center transition-colors`}>
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={completed} 
                            onChange={() => onToggle(itemId)}
                            className="w-4 h-4 rounded border-gray-300 text-pink-400 focus:ring-pink-400 cursor-pointer"
                          />
                          <h4 className={`${completed ? 'text-pink-800' : 'text-white'} font-bold capitalize`}>{type}</h4>
                        </div>
                        <span className={`${completed ? 'text-pink-600' : 'text-pink-400'} text-xs font-bold`}>{meal.calories} kcal</span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h5 className={`font-bold text-lg mb-1 ${completed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>{meal.name}</h5>
                        <p className={`text-sm mb-4 ${completed ? 'text-gray-300' : 'text-gray-500'}`}>{meal.description}</p>
                        
                        <div className="mt-auto">
                          <div className="flex items-center gap-2 mb-4">
                             <span className={`${completed ? 'bg-gray-100 text-gray-300' : 'bg-pink-50 text-pink-700'} px-2 py-1 rounded-lg text-xs font-bold`}>Protein: {meal.protein}</span>
                             <span className={`${completed ? 'bg-amber-50 text-amber-700' : 'bg-amber-50 text-amber-700'} px-2 py-1 rounded-lg text-xs font-bold`}>Cost: {meal.estCost}</span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Glow Ingredients</span>
                            <div className="flex flex-wrap gap-1">
                              {meal.ingredients?.map((ing, i) => (
                                <span key={i} className={`text-[10px] px-2 py-0.5 rounded-full ${completed ? 'bg-gray-50 text-gray-300' : 'bg-pink-50 text-pink-600'}`}>{ing}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-pink-50">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Your Weekly Glow</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {workoutPlan.map((day, idx) => {
                  const dayProgress = getDayProgress(idx);
                  return (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="relative w-full aspect-square flex items-center justify-center rounded-2xl bg-pink-50/30 border border-pink-50 p-4">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="50%" cy="50%" r="40%" className="stroke-pink-100 fill-none" strokeWidth="8" />
                          <circle
                            cx="50%" cy="50%" r="40%"
                            className="stroke-pink-400 fill-none transition-all duration-1000"
                            strokeWidth="8" strokeLinecap="round"
                            strokeDasharray="251.2"
                            strokeDashoffset={251.2 - (251.2 * dayProgress) / 100}
                          />
                        </svg>
                        <span className="absolute text-sm font-bold text-gray-700">{dayProgress}%</span>
                      </div>
                      <span className="mt-2 text-xs font-bold text-gray-400 uppercase truncate max-w-full">{day.day?.slice(0,3) || `D${idx+1}`}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-pink-400 p-6 rounded-3xl text-white shadow-lg shadow-pink-100">
                  <h4 className="font-bold mb-2">Blush Streak</h4>
                  <p className="text-sm text-pink-50">
                    You've smashed <span className="font-bold text-white text-lg">{progress.completedItems.length}</span> goal items! 
                    Each one is a step toward your absolute best self.
                  </p>
                </div>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <h4 className="font-bold text-gray-800 mb-2">Overall Goal Completion</h4>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                        <span>Journey Progress</span>
                        <span>{calculateOverallProgress()}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-pink-400 transition-all duration-500" style={{ width: `${calculateOverallProgress()}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlanDisplay;