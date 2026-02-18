import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Auth from './components/Auth';
import OnboardingForm from './components/OnboardingForm';
import PlanDisplay from './components/PlanDisplay';
import { UserProfile, FitnessPlan, UserProgress } from './types';
import { generateFitnessPlan } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [plan, setPlan] = useState<FitnessPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<UserProgress>({ completedItems: [] });

  useEffect(() => {
    const savedUser = localStorage.getItem('blushburn_user');
    const savedPlan = localStorage.getItem('blushburn_plan');
    const savedProfile = localStorage.getItem('blushburn_profile');
    const savedProgress = localStorage.getItem('blushburn_progress');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedPlan) setPlan(JSON.parse(savedPlan));
    if (savedProfile) setProfile(JSON.parse(savedProfile));
    if (savedProgress) setProgress(JSON.parse(savedProgress));
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('blushburn_user', JSON.stringify(user));
    else localStorage.removeItem('blushburn_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('blushburn_progress', JSON.stringify(progress));
  }, [progress]);

  const handleAuthSuccess = (userData: { email: string }) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setProfile(null);
    setPlan(null);
    setProgress({ completedItems: [] });
    localStorage.removeItem('blushburn_user');
    localStorage.removeItem('blushburn_plan');
    localStorage.removeItem('blushburn_profile');
    localStorage.removeItem('blushburn_progress');
  };

  const handleProfileSubmit = async (userProfile: UserProfile) => {
    setIsLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateFitnessPlan(userProfile);
      setProfile(userProfile);
      setPlan(generatedPlan);
      const newProgress = { completedItems: [] };
      setProgress(newProgress);
      
      localStorage.setItem('blushburn_plan', JSON.stringify(generatedPlan));
      localStorage.setItem('blushburn_profile', JSON.stringify(userProfile));
      localStorage.setItem('blushburn_progress', JSON.stringify(newProgress));
    } catch (err) {
      console.error("Failed to generate plan:", err);
      setError("Oops! BlushBurn encountered a snag. Check your connection or try again shortly.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCompletion = (id: string) => {
    setProgress(prev => {
      const isCompleted = prev.completedItems.includes(id);
      if (isCompleted) {
        return { completedItems: prev.completedItems.filter(item => item !== id) };
      } else {
        return { completedItems: [...prev.completedItems, id] };
      }
    });
  };

  const resetPlan = () => {
    if (window.confirm("Redo your BlushBurn assessment? Your current progress will be reset.")) {
      setProfile(null);
      setPlan(null);
      setProgress({ completedItems: [] });
      localStorage.removeItem('blushburn_plan');
      localStorage.removeItem('blushburn_profile');
      localStorage.removeItem('blushburn_progress');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffcfd]">
      <Header user={user} onLogout={handleLogout} />
      
      <main className="flex-1">
        {!user ? (
          <Auth onAuthSuccess={handleAuthSuccess} />
        ) : !plan ? (
          <div className="relative">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_45%_at_50%_50%,rgba(236,72,153,0.03)_0,rgba(255,255,255,0)_100%)] h-[600px]" />
            <div className="max-w-4xl mx-auto pt-16 px-4 text-center">
              <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-4">
                Let's Start Your <br/><span className="text-pink-400">BlushBurn Glow.</span>
              </h2>
              <p className="text-xl text-gray-500 mb-8 max-w-2xl mx-auto">
                Science-backed routines and student-friendly fuel plans. Tailored for you, powered by AI.
              </p>
            </div>
            
            <OnboardingForm onSubmit={handleProfileSubmit} isLoading={isLoading} />
            
            {error && (
              <div className="max-w-2xl mx-auto px-4 mt-4 pb-12">
                <div className="bg-pink-50 border border-pink-100 text-pink-500 p-4 rounded-2xl flex items-center gap-3">
                  <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  <p className="text-sm font-medium">{error}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
             <div className="max-w-6xl mx-auto px-4 mt-8 flex justify-end">
               <button onClick={resetPlan} className="text-sm font-bold text-gray-400 hover:text-pink-400 flex items-center gap-1 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  New Cycle
               </button>
             </div>
             <PlanDisplay 
              plan={plan} 
              progress={progress} 
              onToggle={toggleCompletion} 
             />
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-pink-50 py-12 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-pink-400 rounded-lg flex items-center justify-center text-white font-bold">B</div>
              <h4 className="text-lg font-bold">BlushBurn</h4>
            </div>
            <p className="text-gray-400 text-sm">Fueling the student ambition with fitness and nutrition designed for the modern glow-up.</p>
          </div>
          <div>
            <h5 className="font-bold text-gray-800 mb-4">Explore</h5>
            <ul className="text-sm text-gray-500 space-y-2">
              <li><a href="#" className="hover:text-pink-400">Cheap Eats Guide</a></li>
              <li><a href="#" className="hover:text-pink-400">Quick Dorm Burns</a></li>
              <li><a href="#" className="hover:text-pink-400">Mental Clarity Guide</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-gray-800 mb-4">Support</h5>
            <ul className="text-sm text-gray-500 space-y-2">
              <li><a href="#" className="hover:text-pink-400">Privacy & Terms</a></li>
              <li><a href="#" className="hover:text-pink-400">Contact Team</a></li>
              <li><a href="#" className="hover:text-pink-400">Disclaimer</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-pink-50 text-center text-xs text-gray-300 italic">
          © {new Date().getFullYear()} BlushBurn . Designed for students, by students. Always consult a pro before major fitness changes.
        </div>
      </footer>
    </div>
  );
};

export default App;