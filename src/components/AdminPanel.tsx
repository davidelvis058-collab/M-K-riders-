import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, Shield, DollarSign, Calendar, 
  Search, Filter, Check, X, MoreVertical,
  Plus, Download, TrendingUp, TrendingDown,
  Trash2, MapPin, Clock, FileText, Image as ImageIcon,
  Star, Loader2
} from "lucide-react";
import { cn } from "../lib/utils";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from "recharts";
import { db } from "../firebase";
import { 
  collection, onSnapshot, query, orderBy, 
  doc, updateDoc, deleteDoc, addDoc, serverTimestamp 
} from "firebase/firestore";
import { UserProfile, FinanceRecord, Activity, GalleryImage } from "../types";

export function AdminPanel() {
  const [activeSubTab, setActiveSubTab] = useState('overview');
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [finances, setFinances] = useState<FinanceRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showAddFinance, setShowAddFinance] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [showAddGallery, setShowAddGallery] = useState(false);

  useEffect(() => {
    const qMembers = query(collection(db, "users"), orderBy("joinedAt", "desc"));
    const qFinances = query(collection(db, "finances"), orderBy("date", "desc"));
    const qActivities = query(collection(db, "activities"), orderBy("date", "desc"));
    const qGallery = query(collection(db, "gallery"), orderBy("createdAt", "desc"));

    const unsubMembers = onSnapshot(qMembers, (snap) => {
      setMembers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    });
    const unsubFinances = onSnapshot(qFinances, (snap) => {
      setFinances(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    });
    const unsubActivities = onSnapshot(qActivities, (snap) => {
      setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    });
    const unsubGallery = onSnapshot(qGallery, (snap) => {
      setGallery(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
      setLoading(false);
    });

    return () => {
      unsubMembers();
      unsubFinances();
      unsubActivities();
      unsubGallery();
    };
  }, []);

  const approveMember = async (uid: string) => {
    try {
      await updateDoc(doc(db, "users", uid), { isApproved: true });
    } catch (err) {
      console.error("Error approving member:", err);
    }
  };

  const [showPromoteModal, setShowPromoteModal] = useState<{uid: string, name: string} | null>(null);

  const promoteToLeader = async (uid: string, title: string) => {
    try {
      await updateDoc(doc(db, "users", uid), { 
        role: 'leader',
        leaderTitle: title
      });
      setShowPromoteModal(null);
    } catch (err) {
      console.error("Error promoting to leader:", err);
    }
  };

  const deleteMember = async (uid: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    try {
      await deleteDoc(doc(db, "users", uid));
    } catch (err) {
      console.error("Error deleting member:", err);
    }
  };

  const deleteFinance = async (id: string) => {
    if (!confirm("Delete this financial record?")) return;
    try {
      await deleteDoc(doc(db, "finances", id));
    } catch (err) {
      console.error("Error deleting finance:", err);
    }
  };

  const deleteActivity = async (id: string) => {
    if (!confirm("Delete this activity?")) return;
    try {
      await deleteDoc(doc(db, "activities", id));
    } catch (err) {
      console.error("Error deleting activity:", err);
    }
  };

  const deleteGalleryImage = async (id: string) => {
    if (!confirm("Delete this image from gallery?")) return;
    try {
      await deleteDoc(doc(db, "gallery", id));
    } catch (err) {
      console.error("Error deleting gallery image:", err);
    }
  };

  const handleAddFinance = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await addDoc(collection(db, "finances"), {
        type: formData.get('type'),
        amount: Number(formData.get('amount')),
        category: formData.get('category'),
        description: formData.get('description'),
        date: new Date().toISOString(),
      });
      setShowAddFinance(false);
    } catch (err) {
      console.error("Error adding finance:", err);
    }
  };

  const handleAddActivity = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await addDoc(collection(db, "activities"), {
        title: formData.get('title'),
        description: formData.get('description'),
        date: formData.get('date'),
        time: formData.get('time'),
        location: formData.get('location'),
        status: formData.get('status'),
        imageUrl: `https://picsum.photos/seed/${Math.random()}/800/600`,
        participants: []
      });
      setShowAddActivity(false);
    } catch (err) {
      console.error("Error adding activity:", err);
    }
  };

  const handleAddGallery = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await addDoc(collection(db, "gallery"), {
        title: formData.get('title'),
        category: formData.get('category'),
        url: formData.get('url'),
        createdAt: new Date().toISOString(),
      });
      setShowAddGallery(false);
    } catch (err) {
      console.error("Error adding gallery image:", err);
    }
  };

  const totalIncome = finances.filter(f => f.type === 'income').reduce((acc, f) => acc + f.amount, 0);
  const totalExpense = finances.filter(f => f.type === 'expense').reduce((acc, f) => acc + f.amount, 0);
  const pendingCount = members.filter(m => !m.isApproved).length;

  // Group finances by month for the chart
  const getMonthlyData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const data: any[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthName = months[d.getMonth()];
      const year = d.getFullYear();
      
      const monthIncome = finances
        .filter(f => {
          const fDate = new Date(f.date);
          return f.type === 'income' && fDate.getMonth() === d.getMonth() && fDate.getFullYear() === year;
        })
        .reduce((acc, f) => acc + f.amount, 0);

      const monthExpense = finances
        .filter(f => {
          const fDate = new Date(f.date);
          return f.type === 'expense' && fDate.getMonth() === d.getMonth() && fDate.getFullYear() === year;
        })
        .reduce((acc, f) => acc + f.amount, 0);

      const monthMembers = members.filter(m => {
        const mDate = new Date(m.joinedAt);
        return mDate.getMonth() === d.getMonth() && mDate.getFullYear() === year;
      }).length;

      data.push({
        name: monthName,
        income: monthIncome,
        expense: monthExpense,
        members: monthMembers
      });
    }
    return data;
  };

  const chartData = getMonthlyData();

  return (
    <div className="p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-primary tracking-tight">Admin Control Center</h2>
          <p className="text-ink/60">Manage members, finances, and club activities.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-black/5 overflow-x-auto">
          {['overview', 'members', 'finances', 'activities', 'gallery'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-bold transition-all capitalize whitespace-nowrap",
                activeSubTab === tab ? "bg-primary text-white" : "text-ink/40 hover:text-primary"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {activeSubTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Total Members", value: members.length.toString(), trend: `+${members.filter(m => new Date(m.joinedAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length} this week`, icon: Users, color: "text-accent" },
              { label: "Total Income", value: `Ksh ${totalIncome.toLocaleString()}`, trend: "Lifetime", icon: TrendingUp, color: "text-highlight" },
              { label: "Total Expenses", value: `Ksh ${totalExpense.toLocaleString()}`, trend: "Lifetime", icon: TrendingDown, color: "text-red-500" },
              { label: "Pending Approvals", value: pendingCount.toString(), trend: "Action required", icon: Shield, color: "text-orange-500" },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("p-3 rounded-xl bg-secondary", stat.color)}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
                <p className="text-ink/40 text-xs font-bold uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-black text-primary mt-1">{stat.value}</p>
                <p className="text-xs font-bold mt-2 text-ink/40">{stat.trend}</p>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 h-[400px]">
              <h3 className="text-lg font-black text-primary mb-6">Financial Trends (6 Months)</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}}
                    cursor={{fill: '#f5f7fa'}}
                  />
                  <Bar dataKey="income" fill="#00D4FF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="#0A1F44" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 h-[400px]">
              <h3 className="text-lg font-black text-primary mb-6">Member Growth</h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorMembers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#39FF14" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#39FF14" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}}
                  />
                  <Area type="monotone" dataKey="members" stroke="#39FF14" strokeWidth={4} fillOpacity={1} fill="url(#colorMembers)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'members' && (
        <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
          <div className="p-6 border-b border-black/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/20" />
              <input 
                type="text" 
                placeholder="Search members..." 
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-secondary border-none focus:ring-2 focus:ring-accent transition-all"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-secondary/50">
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Member</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Contact/Bike</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {members.map((member) => (
                  <tr key={member.uid} className="hover:bg-secondary/30 transition-colors text-sm">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                          {member.displayName?.[0] || member.email[0]}
                        </div>
                        <div>
                          <p className="font-bold text-primary">{member.displayName || 'Unnamed'}</p>
                          <p className="text-xs text-ink/40">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="font-bold text-primary">{member.phone || '---'}</p>
                        <p className="text-[10px] text-ink/40 uppercase font-bold">{member.bikeType || 'No Bike'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase w-fit",
                          member.role === 'leader' ? "bg-accent/10 text-accent" : 
                          member.role === 'admin' ? "bg-highlight/10 text-highlight" : "bg-primary/10 text-primary"
                        )}>
                          {member.role}
                        </span>
                        {member.leaderTitle && (
                          <span className="text-[10px] font-black text-accent uppercase tracking-tighter">
                            {member.leaderTitle}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "flex items-center gap-1.5 text-sm font-medium",
                        member.isApproved ? "text-highlight" : "text-orange-500"
                      )}>
                        <div className={cn("w-1.5 h-1.5 rounded-full", member.isApproved ? "bg-highlight" : "bg-orange-500")} />
                        {member.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-ink/60">{new Date(member.joinedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!member.isApproved && (
                          <button 
                            onClick={() => approveMember(member.uid)}
                            title="Approve Member"
                            className="p-2 rounded-lg bg-highlight/10 text-highlight hover:bg-highlight/20 transition-colors"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {member.isApproved && member.role === 'member' && (
                          <button 
                            onClick={() => setShowPromoteModal({ uid: member.uid, name: member.displayName || member.email })}
                            title="Promote to Leader"
                            className="p-2 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => deleteMember(member.uid)}
                          title="Remove Member"
                          className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'finances' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-primary">Financial Records</h3>
            <button 
              onClick={() => setShowAddFinance(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Record
            </button>
          </div>
          <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-secondary/50">
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-ink/40 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {finances.map((record) => (
                  <tr key={record.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                        record.type === 'income' ? "bg-highlight/10 text-highlight" : "bg-red-50 text-red-500"
                      )}>
                        {record.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-primary">{record.category}</td>
                    <td className="px-6 py-4 font-black text-primary">Ksh {record.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm text-ink/60">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => deleteFinance(record.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'activities' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-primary">Club Activities</h3>
            <button 
              onClick={() => setShowAddActivity(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Activity
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((activity) => (
              <div key={activity.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-black/5 group">
                <div className="relative aspect-video">
                  <img src={activity.imageUrl} alt={activity.title} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => deleteActivity(activity.id)}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6">
                  <h4 className="font-black text-primary text-lg mb-2">{activity.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-ink/40 font-bold uppercase mb-4">
                    <Calendar className="w-4 h-4" />
                    {activity.date}
                  </div>
                  <p className="text-sm text-ink/60 line-clamp-2">{activity.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'gallery' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-primary">Gallery Management</h3>
            <button 
              onClick={() => setShowAddGallery(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Image
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {gallery.map((img) => (
              <div key={img.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-black/5 group relative">
                <img src={img.url} alt={img.title} className="w-full aspect-square object-cover" />
                <div className="absolute inset-0 bg-primary/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center">
                  <p className="text-white font-bold mb-2">{img.title}</p>
                  <p className="text-accent text-xs font-bold uppercase mb-4">{img.category}</p>
                  <button 
                    onClick={() => deleteGalleryImage(img.id)}
                    className="p-3 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {showAddFinance && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAddFinance(false)}
              className="absolute inset-0 bg-primary/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[40px] p-10 relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-primary mb-6">Add Financial Record</h3>
              <form onSubmit={handleAddFinance} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Type</label>
                  <select name="type" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent">
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Amount (Ksh)</label>
                  <input name="amount" type="number" required placeholder="0.00" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Category</label>
                  <input name="category" type="text" required placeholder="e.g. Monthly Subs" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Description</label>
                  <textarea name="description" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent h-24" />
                </div>
                <button type="submit" className="w-full btn-primary py-4 rounded-2xl">Save Record</button>
              </form>
            </motion.div>
          </div>
        )}

        {showAddActivity && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAddActivity(false)}
              className="absolute inset-0 bg-primary/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[40px] p-10 relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-primary mb-6">Create New Activity</h3>
              <form onSubmit={handleAddActivity} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Title</label>
                  <input name="title" type="text" required placeholder="Activity Title" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Date</label>
                    <input name="date" type="date" required className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Time</label>
                    <input name="time" type="time" required className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Location</label>
                    <input name="location" type="text" required placeholder="Location" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Status</label>
                    <select name="status" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent">
                      <option value="Upcoming">Upcoming</option>
                      <option value="Planning">Planning</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Description</label>
                  <textarea name="description" required className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent h-24" />
                </div>
                <button type="submit" className="w-full btn-primary py-4 rounded-2xl">Publish Activity</button>
              </form>
            </motion.div>
          </div>
        )}

        {showAddGallery && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAddGallery(false)}
              className="absolute inset-0 bg-primary/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[40px] p-10 relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-primary mb-6">Add Gallery Image</h3>
              <form onSubmit={handleAddGallery} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Image Title</label>
                  <input name="title" type="text" required placeholder="Sunset Ride" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Category</label>
                  <select name="category" className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent">
                    <option value="Rides">Rides</option>
                    <option value="Training">Training</option>
                    <option value="Community">Community</option>
                    <option value="Members">Members</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-ink/40 uppercase tracking-widest ml-1">Image URL</label>
                  <input name="url" type="url" required placeholder="https://..." className="w-full bg-secondary rounded-2xl py-4 px-4 text-primary font-bold border-none focus:ring-2 focus:ring-accent" />
                </div>
                <button type="submit" className="w-full btn-primary py-4 rounded-2xl">Add to Gallery</button>
              </form>
            </motion.div>
          </div>
        )}

        {showPromoteModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowPromoteModal(null)}
              className="absolute inset-0 bg-primary/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[40px] p-10 relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-primary mb-2">Promote to Leader</h3>
              <p className="text-ink/60 mb-6 text-sm">Select a leadership title for <span className="font-bold text-primary">{showPromoteModal.name}</span></p>
              <div className="grid grid-cols-1 gap-3">
                {['Chairman', 'Vice Chairman', 'Treasurer', 'Secretary', 'Ride Co-ordinator', 'Safety Officer'].map((title) => (
                  <button
                    key={title}
                    onClick={() => promoteToLeader(showPromoteModal.uid, title)}
                    className="w-full py-4 px-6 rounded-2xl bg-secondary text-primary font-bold hover:bg-accent hover:text-white transition-all text-left flex items-center justify-between group"
                  >
                    {title}
                    <Plus className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setShowPromoteModal(null)}
                className="w-full mt-6 py-4 text-ink/40 font-bold hover:text-primary transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
