/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AuthProvider, useAuth } from "./components/FirebaseProvider";
import { ThemeProvider } from "./components/ThemeProvider";
import { Layout } from "./components/Layout";
import { StudentDashboard } from "./components/StudentDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { LogIn, ArrowRight, ClipboardCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function MainContent() {
  const { user, profile, loading, login, error } = useAuth();
  const [onboarding, setOnboarding] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white dark:bg-slate-800 p-10 rounded-3xl shadow-2xl shadow-indigo-100 dark:shadow-none border border-slate-100 dark:border-slate-700"
        >
          <div className="bg-indigo-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-200 dark:shadow-none transform -rotate-3 hover:rotate-0 transition-transform duration-500">
            <ClipboardCheck className="text-white w-12 h-12" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">
            E-Izin Siswa
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed font-medium">
            Sistem perizinan keluar/masuk sekolah modern. Masuk dengan akun sekolah berdomain <span className="text-indigo-600 dark:text-indigo-400">@smk.belajar.id</span> atau <span className="text-indigo-600 dark:text-indigo-400">@guru.belajar.id</span>.
          </p>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl text-xs font-bold uppercase tracking-widest leading-relaxed">
              {error}
            </div>
          )}

          <button
            onClick={login}
            className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-indigo-200 dark:shadow-none active:scale-95 group"
          >
            Masuk dengan Akun Sekolah <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-4">
            <div className="text-left">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Siswa</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Buat izin mandiri & pantau status</p>
            </div>
            <div className="text-left">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Guru/Staff</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Verifikasi & rekap data real-time</p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {profile?.role === "admin" ? (
        <AdminDashboard key="admin" />
      ) : (
        <StudentDashboard key="student" />
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Layout>
          <MainContent />
        </Layout>
      </AuthProvider>
    </ThemeProvider>
  );
}
