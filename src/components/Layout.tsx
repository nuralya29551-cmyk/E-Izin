import React from "react";
import { useAuth } from "./FirebaseProvider";
import { LogOut, BookOpen, Shield, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, logout, isAdmin } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const today = new Date();

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans flex flex-col transition-colors duration-300">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50 px-4 sm:px-8 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-100 dark:shadow-none">
            <BookOpen className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">E-Izin Siswa</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">Sistem Perizinan Digital</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{today.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium uppercase tracking-wider">Sekolah Terintegrasi</p>
          </div>

          <button
            onClick={toggleDarkMode}
            className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700 rounded-lg transition-all"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          
          {user && (
            <>
              <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none">{profile?.name}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter mt-1 flex items-center justify-end gap-1">
                    {isAdmin && <Shield className="w-3 h-3 text-amber-500" />}
                    {profile?.role || "Student"} {profile?.class && `• ${profile.class}`}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      <footer className="h-10 bg-slate-900 flex items-center px-6 justify-between shrink-0">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase tracking-tighter">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Server Online
          </span>
          <span className="text-[10px] text-slate-600 uppercase tracking-tighter hidden sm:inline">Build v2.4.0-stable</span>
        </div>
        <p className="text-[10px] text-slate-500">© 2026 Digital School Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}
