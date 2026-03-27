import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, TrendingDown, DollarSign, 
  ArrowUpRight, ArrowDownRight, Download,
  PieChart as PieIcon, BarChart as BarIcon
} from "lucide-react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from "recharts";
import { cn } from "../lib/utils";
import { db } from "../firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { FinanceRecord } from "../types";

export function FinancePage() {
  const [finances, setFinances] = useState<FinanceRecord[]>([]);

  useEffect(() => {
    const q = query(collection(db, "finances"), orderBy("date", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setFinances(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    });
    return () => unsub();
  }, []);

  const totalIncome = finances.filter(f => f.type === 'income').reduce((acc, f) => acc + f.amount, 0);
  const totalExpense = finances.filter(f => f.type === 'expense').reduce((acc, f) => acc + f.amount, 0);
  const balance = totalIncome - totalExpense;

  const categories = finances.reduce((acc: any, f) => {
    if (f.type === 'expense') {
      acc[f.category] = (acc[f.category] || 0) + f.amount;
    }
    return acc;
  }, {});

  const pieData = Object.keys(categories).map((cat, i) => ({
    name: cat,
    value: categories[cat],
    color: ['#00D4FF', '#39FF14', '#0A1F44', '#F27D26', '#FF4444'][i % 5]
  }));

  const barData = finances.slice(0, 6).reverse().map(f => ({
    name: new Date(f.date).toLocaleDateString('en-US', { month: 'short' }),
    income: f.type === 'income' ? f.amount : 0,
    expense: f.type === 'expense' ? f.amount : 0
  }));
  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-primary tracking-tight">Financial Transparency</h2>
          <p className="text-ink/60">Real-time tracking of club funds and expenditures.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Summary Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-primary rounded-3xl p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-[60px] -mr-16 -mt-16" />
            <p className="text-white/40 text-sm font-bold uppercase tracking-widest mb-2">Current Balance</p>
            <h3 className="text-5xl font-black mb-6">Ksh {balance.toLocaleString()}</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-highlight text-sm font-bold">
                <TrendingUp className="w-4 h-4" />
                Live
              </div>
              <span className="text-white/40 text-xs">Updated just now</span>
            </div>
          </div>
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5 flex flex-col justify-between">
            <div>
              <p className="text-ink/40 text-sm font-bold uppercase tracking-widest mb-2">Total Income</p>
              <h3 className="text-4xl font-black text-primary">Ksh {totalIncome.toLocaleString()}</h3>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-secondary flex items-center justify-center text-[10px] font-bold text-primary">
                    U{i}
                  </div>
                ))}
              </div>
              <p className="text-xs text-ink/40 font-bold">+152 members contributed</p>
            </div>
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <h3 className="text-lg font-black text-primary mb-6">Expense Breakdown</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-ink/60 font-medium">{item.name}</span>
                </div>
                <span className="font-bold text-primary">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <h3 className="text-lg font-black text-primary mb-8">Monthly Cashflow</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}}
                />
                <Legend iconType="circle" />
                <Bar dataKey="income" name="Income" fill="#00D4FF" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#0A1F44" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
