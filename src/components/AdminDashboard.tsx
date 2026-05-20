import React, { useState, useEffect } from "react";
import { useAuth } from "./FirebaseProvider";
import { db } from "@/src/lib/firebase";
import { collection, query, onSnapshot, orderBy, updateDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { motion } from "motion/react";
import { Check, X, Filter, BarChart3, Users, Clock, Search, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/src/lib/utils";

interface Permission {
  id: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  studentIdNum?: string;
  type: "out" | "in";
  reason: string;
  status: "pending" | "approved" | "rejected" | "completed";
  requestTime: any;
  approvedTime?: any;
  approverName?: string;
  notes?: string;
}

export function AdminDashboard() {
  const { user, profile } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [filter, setFilter] = useState<string>("pending");
  const [search, setSearch] = useState("");
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const q = query(collection(db, "permissions"), orderBy("requestTime", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Permission));
      setPermissions(docs);
    });
    return unsubscribe;
  }, []);

  const handleAction = async (id: string, status: "approved" | "rejected") => {
    if (!user || !profile) return;
    try {
      await updateDoc(doc(db, "permissions", id), {
        status,
        approvedTime: serverTimestamp(),
        approverId: user.uid,
        approverName: profile.name,
        notes: noteMap[id] || ""
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredPermissions = permissions.filter(p => {
    const matchesFilter = filter === "all" || p.status === filter;
    const matchesSearch = p.studentName.toLowerCase().includes(search.toLowerCase()) || 
                          p.studentClass.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    pending: permissions.filter(p => p.status === "pending").length,
    today: permissions.filter(p => {
      try {
        return p.requestTime && format(p.requestTime.toDate(), "ddMM") === format(new Date(), "ddMM");
      } catch (e) {
        return false;
      }
    }).length,
    active: permissions.filter(p => p.status === "approved").length
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Verifikasi Izin</h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">Panel Kontrol Keamanan Sekolah</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col gap-4">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Menunggu Konfirmasi</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-slate-900 dark:text-white">{stats.pending}</p>
            <div className="bg-amber-100 dark:bg-amber-900/20 p-2 rounded-lg text-amber-600 dark:text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 transition-all duration-1000" style={{ width: stats.pending > 0 ? "40%" : "0%" }}></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col gap-4">
          <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Total Izin Hari Ini</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-slate-900 dark:text-white">{stats.today}</p>
            <div className="bg-indigo-100 dark:bg-indigo-900/20 p-2 rounded-lg text-indigo-600 dark:text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: stats.today > 0 ? "75%" : "0%" }}></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col gap-4">
          <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Izin Aktif (Di Luar)</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-slate-900 dark:text-white">{stats.active}</p>
            <div className="bg-emerald-100 dark:bg-emerald-900/20 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
              <Check className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Siswa sedang di luar area sekolah</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          {["pending", "approved", "rejected", "all"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap border-2",
                filter === f ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-slate-200 dark:hover:border-slate-600"
              )}
            >
              {f === "all" ? "Semua Data" : f === "pending" ? "Antrean" : f === "approved" ? "Disetujui" : "Ditolak"}
            </button>
          ))}
        </div>
        
        <div className="relative group min-w-[280px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors" />
          <input
            type="text"
            placeholder="Cari Nama Siswa atau Kelas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 pr-6 py-3.5 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-50 dark:focus:ring-indigo-900/10 focus:border-indigo-500 dark:focus:border-indigo-400 outline-none w-full transition-all text-sm font-medium"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <table className="w-full border-collapse">
            <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-left">
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Identitas Siswa</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Detail & Alasan</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">Waktu</th>
                    <th className="px-8 py-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Verifikasi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredPermissions.length === 0 ? (
                    <tr>
                        <td colSpan={4} className="py-24 text-center">
                            <div className="flex flex-col items-center gap-3">
                                <Search className="w-10 h-10 text-slate-200 dark:text-slate-700" />
                                <p className="text-slate-400 dark:text-slate-600 font-bold uppercase tracking-widest text-xs">Data tidak ditemukan</p>
                            </div>
                        </td>
                    </tr>
                ) : (
                    filteredPermissions.map((perm) => (
                        <motion.tr
                            layout
                            key={perm.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                        >
                            <td className="px-8 py-6 align-top">
                                <div className="space-y-1">
                                    <p className="text-base font-black text-slate-900 dark:text-white leading-tight">{perm.studentName}</p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded leading-none">
                                            {perm.studentClass}
                                        </span>
                                        <span className="text-[10px] font-bold text-slate-300 dark:text-slate-600">NIS: {perm.studentIdNum || "-"}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-8 py-6 align-top max-w-md">
                                <div className="space-y-2">
                                    <span className={cn(
                                        "text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded border",
                                        perm.type === "out" ? "text-amber-600 border-amber-100 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-900/20" : "text-emerald-600 border-emerald-100 dark:border-emerald-900/30 bg-emerald-50 dark:bg-emerald-900/20"
                                    )}>
                                        Izin {perm.type === "out" ? "Keluar" : "Masuk"}
                                    </span>
                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic line-clamp-3">
                                        "{perm.reason}"
                                    </p>
                                </div>
                            </td>
                            <td className="px-8 py-6 align-top text-center">
                                <p className="text-xs font-black text-slate-900 dark:text-white">
                                    {perm.requestTime ? format(perm.requestTime.toDate(), "HH:mm") : "-"}
                                </p>
                                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase mt-0.5">
                                    {perm.requestTime ? format(perm.requestTime.toDate(), "dd MMM") : "-"}
                                </p>
                            </td>
                            <td className="px-8 py-6 align-top text-right">
                                {perm.status === "pending" ? (
                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            placeholder="Catatan pimpinan..."
                                            className="w-full text-[11px] px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-900 dark:text-white"
                                            value={noteMap[perm.id] || ""}
                                            onChange={(e) => setNoteMap(prev => ({ ...prev, [perm.id]: e.target.value }))}
                                        />
                                        <div className="flex gap-2 justify-end">
                                            <button
                                              onClick={() => handleAction(perm.id, "approved")}
                                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-100 dark:shadow-none flex items-center gap-1.5 active:scale-95"
                                            >
                                              <Check className="w-3.5 h-3.5" /> Setujui
                                            </button>
                                            <button
                                              onClick={() => handleAction(perm.id, "rejected")}
                                              className="bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 hover:border-rose-500 dark:hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest px-4 py-2.5 rounded-xl transition-all active:scale-95"
                                            >
                                              Tolak
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-end gap-1">
                                        <span className={cn(
                                            "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                                            perm.status === "approved" ? "text-indigo-600 border-indigo-100 dark:border-indigo-900/30 bg-indigo-50 dark:bg-indigo-900/20" : "text-rose-600 border-rose-100 dark:border-rose-900/30 bg-rose-50 dark:bg-rose-900/20"
                                        )}>
                                            {perm.status === "approved" ? "Disetujui" : "Ditolak"}
                                        </span>
                                        {perm.approverName && (
                                            <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 italic">Oleh: {perm.approverName}</p>
                                        )}
                                    </div>
                                )}
                            </td>
                        </motion.tr>
                    ))
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
}
