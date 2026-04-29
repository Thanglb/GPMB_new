/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Role } from '../types';
import { LogIn } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'Ha123456') {
      onLogin({ username: 'admin', role: 'admin' });
    } else if (username === 'guest' && password === '1234') {
      onLogin({ username: 'guest', role: 'guest' });
    } else {
      setError('Sai tên đăng nhập hoặc mật khẩu');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md border border-slate-200"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-blue-200 text-white font-bold text-2xl">
            GP
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Hệ thống GPMB Pro</h1>
          <p className="text-sm text-slate-500 font-medium">Đăng nhập để quản lý tiến độ dự án</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full"
              placeholder="admin / guest"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full"
              placeholder="••••••••"
              required
            />
          </div>
          {error && (
            <p className="text-rose-500 text-xs font-bold flex items-center gap-1">
              <span className="w-1 h-1 bg-rose-500 rounded-full"></span>
              {error}
            </p>
          )}
          <button type="submit" className="w-full btn btn-primary justify-center py-3.5 text-base shadow-lg shadow-blue-100">
            Đăng nhập hệ thống
          </button>
        </form>

        <div className="mt-10 pt-6 border-t border-slate-100 text-center">
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-loose">
            © 2026 Hệ thống Quản lý Tiến độ GPMB<br/>
            Phiên bản điện tử v2.1.4
          </p>
        </div>
      </motion.div>
    </div>
  );
}
