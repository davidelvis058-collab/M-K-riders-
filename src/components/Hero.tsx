import { motion } from "motion/react";
import { ArrowRight, Users, DollarSign, Calendar } from "lucide-react";

export function Hero() {
  return (
    <div className="relative min-h-[80vh] flex items-center justify-center overflow-hidden rounded-3xl mx-4 mt-4">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-primary">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-highlight rounded-full blur-[120px] animate-pulse delay-700" />
        </div>
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/motorcycle/1920/1080')] bg-cover bg-center mix-blend-overlay opacity-40" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tighter">
            M-K RIDERS <br />
            <span className="text-accent">DIGITAL HUB</span>
          </h1>
          <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
            The premium platform for the modern biker. Track your contributions, 
            stay updated with rides, and manage your membership with ease.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button className="btn-accent flex items-center gap-2 group">
              Join the Club
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="btn-primary border border-white/20 hover:border-accent transition-colors">
              Member Login
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
          {[
            { icon: Users, label: "Active Members", value: "150+", color: "text-accent" },
            { icon: DollarSign, label: "Total Funds", value: "Ksh 250K", color: "text-highlight" },
            { icon: Calendar, label: "Upcoming Rides", value: "4 Events", color: "text-white" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="glass p-6 rounded-2xl text-left flex items-center gap-4"
            >
              <div className={cn("p-3 rounded-xl bg-white/5", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-white/50 text-sm uppercase tracking-wider font-bold">{stat.label}</p>
                <p className="text-2xl font-black text-white">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { cn } from "../lib/utils";
