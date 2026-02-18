import React, { useState } from 'react';

interface Props {
  onAuthSuccess: (user: { email: string }) => void;
}

const Auth: React.FC<Props> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock auth
    if (email && password) {
      onAuthSuccess({ email });
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <div className="bg-white rounded-3xl shadow-xl shadow-pink-100/50 p-8 border border-pink-50">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 bg-pink-400 rounded-2xl items-center justify-center text-white font-bold text-2xl shadow-lg shadow-pink-200 mb-4">
            B
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{isLogin ? 'Welcome Back' : 'Join BlushBurn'}</h2>
          <p className="text-gray-500 mt-2">The ultimate glow-up companion.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              className="w-full border-gray-200 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-400 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border-gray-200 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-400 outline-none transition-all"
            />
          </div>
          <button 
            type="submit"
            className="w-full py-4 bg-pink-400 text-white font-bold rounded-2xl hover:bg-pink-500 transition-all shadow-lg shadow-pink-200 mt-4"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-500">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-pink-500 font-bold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Log In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;