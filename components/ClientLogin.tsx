
import React, { useState } from 'react';

interface ClientLoginProps {
  brandName: string;
  onLogin: (password: string) => void;
  error?: string | null;
}

const ClientLogin: React.FC<ClientLoginProps> = ({ brandName, onLogin, error }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(password);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-zinc-900/30 border border-zinc-800 p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-20"></div>
        
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-zinc-950 border border-zinc-800 rounded-full mb-4">
             <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
             </svg>
          </div>
          <h2 className="text-2xl font-light text-white mb-2">Restricted Access</h2>
          <p className="text-zinc-500 text-sm">
            This strategic roadmap for <span className="text-white">{brandName || 'Client'}</span> is password protected.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Access Key</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter 6-digit pin"
              className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:border-white outline-none transition-colors placeholder-zinc-700 text-center tracking-[0.5em] font-mono"
              autoFocus
            />
          </div>

          {error && (
            <div className="text-red-400 text-xs text-center bg-red-900/10 border border-red-900/20 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-white text-black text-xs font-medium uppercase tracking-widest hover:bg-zinc-200 transition-colors mt-4"
          >
            Unlock Portal
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-zinc-600">
            Secure Connection • End-to-End Encrypted • 6-Month Validity
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClientLogin;
