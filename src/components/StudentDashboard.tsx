import React, { useState, useEffect } from "react";
import { useAuth } from "./FirebaseProvider";
import { db } from "@/src/lib/firebase";
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, doc, updateDoc, setDoc } from "firebase/firestore";
import { motion } from "motion/react";
import { Plus, Clock, CheckCircle2, XCircle, Send, AlertCircle, Info, ClipboardList } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/src/lib/utils";

interface Permission {
  id: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  type: "out" | "in";
  reason: string;
  status: "pending" | "approved" | "rejected" | "completed";
  requestTime: any;
  approvedTime?: any;
  returnTime?: any;
  approverName?: string;
  notes?: string;
}

export function StudentDashboard() {
  const { user, profile } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [type, setType] = useState<"out" | "in">("out");
  const [reason, setReason] = useState("");
  const [studentClass, setStudentClass] = useState(profile?.class || "");
  const [studentIdNum, setStudentIdNum] = useState(profile?.studentId || "");

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "permissions"),
      where("studentId", "==", user.uid),
      orderBy("requestTime", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Permission));
      setPermissions(docs);
    });

    return unsubscribe;
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    if (!reason.trim() || !studentClass.trim() || !studentIdNum.trim()) {
      setError("Harap isi semua field.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // First, update profile if changed
      if (studentClass !== profile.class || studentIdNum !== profile.studentId) {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          class: studentClass,
          studentId: studentIdNum
        }, { merge: true });
      }

      await addDoc(collection(db, "permissions"), {
        studentId: user.uid,
        studentName: profile.name,
        studentClass: studentClass,
        studentIdNum: studentIdNum,
        type,
        reason,
        status: "pending",
        requestTime: serverTimestamp(),
      });

      setReason("");
      setShowForm(false);
    } catch (err) {
      console.error(err);
      setError("Gagal mengirim permohonan.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800";
      case "approved": return "text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800";
      case "rejected": return "text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800";
      case "completed": return "text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700";
      default: return "text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="w-3.5 h-3.5" />;
      case "approved": return <CheckCircle2 className="w-3.5 h-3.5" />;
      case "rejected": return <XCircle className="w-3.5 h-3.5" />;
      case "completed": return <CheckCircle2 className="w-3.5 h-3.5" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Izin Saya</h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest">Dashboard Monitoring Siswa</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={cn(
            "inline-flex items-center justify-center gap-3 px-8 py-3.5 rounded-2xl font-bold transition-all active:scale-95 shadow-sm",
            showForm 
              ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-transparent dark:border-slate-700" 
              : "bg-indigo-600 text-white shadow-indigo-100 dark:shadow-none hover:bg-indigo-700"
          )}
        >
          {showForm ? "Tutup Form" : <><Plus className="w-5 h-5 shadow-sm" /> Buat Izin Baru</>}
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="max-w-3xl mx-auto bg-white dark:bg-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden"
        >
          <div className="bg-indigo-600 px-8 py-4 flex items-center justify-between">
            <h3 className="text-white font-bold tracking-tight">Form Pengajuan Perizinan</h3>
            <Info className="text-indigo-300 w-5 h-5" />
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Nomor Induk Siswa (NIS)</label>
                <input
                  type="text"
                  value={studentIdNum}
                  onChange={(e) => setStudentIdNum(e.target.value)}
                  placeholder="Contoh: 212210045"
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-50 dark:focus:ring-indigo-900/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Kelas / Rombel</label>
                <input
                  type="text"
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  placeholder="Contoh: XII PPLG 2"
                  className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-50 dark:focus:ring-indigo-900/10 focus:border-indigo-500 outline-none transition-all font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Kategori Perizinan</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setType("out")}
                  className={cn(
                    "py-4 px-6 rounded-2xl font-bold border-2 transition-all flex items-center justify-center gap-2",
                    type === "out" ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-600 text-indigo-700 dark:text-indigo-400 shadow-md shadow-indigo-50 dark:shadow-none" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 grayscale opacity-80"
                  )}
                >
                  <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                  Izin Keluar
                </button>
                <button
                  type="button"
                  onClick={() => setType("in")}
                  className={cn(
                    "py-4 px-6 rounded-2xl font-bold border-2 transition-all flex items-center justify-center gap-2",
                    type === "in" ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-600 text-indigo-700 dark:text-indigo-400 shadow-md shadow-indigo-50 dark:shadow-none" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 grayscale opacity-80"
                  )}
                >
                  <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                  Izin Masuk
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Detail Alasan Keperluan</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Tuliskan alasan perizinan secara detail dan jujur..."
                rows={4}
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-50 dark:focus:ring-indigo-900/10 focus:border-indigo-500 outline-none transition-all resize-none shadow-inner"
                required
              />
            </div>

            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center gap-3 text-sm font-medium animate-shake">
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 dark:shadow-none transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              {loading ? <span className="flex items-center gap-2"><Clock className="w-5 h-5 animate-spin" /> Sedang Diproses...</span> : <><Send className="w-5 h-5" /> Kirim Pengajuan</>}
            </button>
          </form>
        </motion.div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden min-h-[400px]">
        <div className="bg-slate-50/50 dark:bg-slate-900/50 px-8 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Riwayat Perizinan Terbaru</h3>
            <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0] dark:bg-slate-700"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0] dark:bg-slate-700"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0] dark:bg-slate-700"></div>
            </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {permissions.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-4">
                <ClipboardList className="w-8 h-8 text-slate-300 dark:text-slate-600" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Belum Ada Pengajuan</h4>
              <p className="text-sm text-slate-400 mt-1">Riwayat permohonan izin Anda akan tampil rapi di sini.</p>
            </div>
          ) : (
            permissions.map((perm) => (
              <motion.div
                layout
                key={perm.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="group p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
              >
                <div className="space-y-4 flex-1">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className={cn(
                      "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border",
                      getStatusColor(perm.status)
                    )}>
                      {getStatusIcon(perm.status)}
                      {perm.status}
                    </span>
                    <span className="text-slate-200 dark:text-slate-700 font-light">|</span>
                    <div className="flex items-center gap-2 text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-bold uppercase tracking-tight">
                            {perm.requestTime ? format(perm.requestTime.toDate(), "dd MMM, HH:mm") : "Baru saja"}
                        </span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-black text-slate-900 dark:text-white leading-none">
                      {perm.type === "out" ? "Izin Keluar Sekolah" : "Izin Masuk / Terlambat"}
                    </h4>
                    <p className="text-slate-600 dark:text-slate-400 mt-2 font-medium leading-relaxed max-w-2xl">{perm.reason}</p>
                  </div>

                  {perm.notes && (
                    <div className="p-4 bg-white dark:bg-slate-900/50 rounded-2xl text-xs text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700 shadow-sm italic flex items-start gap-2">
                      <div className="mt-0.5"><Info className="w-3.5 h-3.5 text-indigo-400" /></div>
                      <div><span className="font-bold text-slate-700 dark:text-slate-300 not-italic uppercase tracking-tighter mr-1">Catatan Verifikator:</span> {perm.notes}</div>
                    </div>
                  )}
                </div>

                <div className="shrink-0 flex flex-col items-start md:items-end justify-center min-w-[140px] gap-2">
                  {perm.status === "approved" ? (
                    <div className="md:text-right">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Disetujui Oleh</p>
                      <p className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{perm.approverName}</p>
                    </div>
                  ) : perm.status === "rejected" ? (
                    <p className="text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-900/20 uppercase tracking-widest px-3 py-1 rounded-lg">Akses Ditolak</p>
                  ) : (
                    <div className="flex items-center gap-1.5 text-amber-500">
                        <Clock className="w-4 h-4 animate-pulse" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Menunggu</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
