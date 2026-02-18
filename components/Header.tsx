import React from 'react';

interface Props {
  user: { email: string } | null;
  onLogout: () => void;
}

const Header: React.FC<Props> = ({ user, onLogout }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-pink-50 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-pink-400 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-pink-200">
          B
        </div>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">
          Blush<span className="text-pink-400">Burn</span> 
        </h1>
      </div>
      
      <nav className="hidden md:flex items-center gap-6">
        <a href="#" className="text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors">Plan</a>
        <a href="#" className="text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors">Habits</a>
        <a href="#" className="text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors">Rewards</a>
      </nav>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-500 hidden sm:inline">Hello, <span className="text-gray-900">{user.email.split('@')[0]}</span></span>
            <button 
              onClick={onLogout}
              className="bg-pink-50 text-pink-500 border border-pink-100 px-4 py-2 rounded-full text-sm font-semibold hover:bg-pink-100 transition-all"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button className="bg-gray-900 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition-all shadow-md">
            Get Started
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;