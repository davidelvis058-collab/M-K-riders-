import { motion } from "motion/react";
import { 
  User, DollarSign, Calendar, Bell, 
  TrendingUp, ArrowUpRight, Clock
} from "lucide-react";
import { cn } from "../lib/utils";
import { UserProfile } from "../types";

interface MemberDashboardProps {
  profile: UserProfile;
}

export function MemberDashboard({ profile }: MemberDashboardProps) {
  return (
    <div className="p-8 space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-primary tracking-tight">Welcome back, {profile.displayName.split(' ')[0]}!</h2>
          <p className="text-ink/60">Here's what's happening in the club today.</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-3 rounded-xl bg-white shadow-sm hover:shadow-md transition-all relative">
            <Bell className="w-5 h-5 text-primary" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-white" />
          </button>
          <div className="flex items-center gap-3 bg-white p-2 pr-4 rounded-xl shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold">
              {profile.displayName?.[0] || profile.email[0].toUpperCase()}
            </div>
            <div className="text-sm">
              <p className="font-bold text-primary">{profile.displayName}</p>
              <p className="text-ink/40 text-xs capitalize">{profile.role}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-primary rounded-3xl p-8 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/20 rounded-full blur-[100px] -mr-32 -mt-32" />
          <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
            <div className="w-32 h-32 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden">
              {profile.photoURL ? (
                <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-16 h-16 text-accent" />
              )}
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-4xl font-black mb-2">{profile.displayName}</h3>
              <p className="text-white/60 mb-6">
                Member since {new Date(profile.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} • {profile.isApproved ? 'Approved' : 'Pending'}
              </p>
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10">
                  <p className="text-xs text-white/40 uppercase font-bold tracking-widest">Bike Type</p>
                  <p className="text-xl font-bold">{profile.bikeType || 'Not specified'}</p>
                </div>
                <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10">
                  <p className="text-xs text-white/40 uppercase font-bold tracking-widest">Phone</p>
                  <p className="text-xl font-bold">{profile.phone || 'Not specified'}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-accent/10 text-accent">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="text-highlight font-bold text-sm">Active</span>
            </div>
            <p className="text-ink/40 text-sm font-bold uppercase tracking-wider">Membership Status</p>
            <p className="text-3xl font-black text-primary">{profile.isApproved ? 'Verified' : 'Pending'}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <Calendar className="w-6 h-6" />
              </div>
              <ArrowUpRight className="w-5 h-5 text-ink/20" />
            </div>
            <p className="text-ink/40 text-sm font-bold uppercase tracking-wider">ID Number</p>
            <p className="text-3xl font-black text-primary">{profile.idNumber || '---'}</p>
          </div>
        </div>

        {/* Contribution History */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-primary">Recent Contributions</h3>
            <button className="text-accent font-bold text-sm hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            <div className="text-center py-8 text-ink/40">
              <p className="font-bold">No recent contributions found.</p>
              <p className="text-xs">Your financial history will appear here once recorded by admin.</p>
            </div>
          </div>
        </div>

        {/* Announcements */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <h3 className="text-xl font-black text-primary mb-8">Announcements</h3>
          <div className="space-y-6">
            {[
              { title: "New Leader Selection", time: "2h ago", content: "We are pleased to announce the new safety officer..." },
              { title: "Naivasha Ride Details", time: "1d ago", content: "Meeting point: Total Energies Limuru Road at 7:00 AM." },
            ].map((news, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-primary">{news.title}</p>
                  <div className="flex items-center gap-1 text-[10px] text-ink/40 font-bold">
                    <Clock className="w-3 h-3" />
                    {news.time}
                  </div>
                </div>
                <p className="text-sm text-ink/60 line-clamp-2">{news.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
