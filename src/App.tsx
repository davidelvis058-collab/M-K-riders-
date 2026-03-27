import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sidebar } from "./components/Sidebar";
import { Hero } from "./components/Hero";
import { MemberDashboard } from "./components/MemberDashboard";
import { AdminPanel } from "./components/AdminPanel";
import { LeadersPage } from "./components/LeadersPage";
import { FinancePage } from "./components/FinancePage";
import { ActivitiesPage } from "./components/ActivitiesPage";
import { GalleryPage } from "./components/GalleryPage";
import { ConstitutionPage } from "./components/ConstitutionPage";
import { MembersPage } from "./components/MembersPage";
import { LoginPage } from "./components/LoginPage";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { auth, db } from "./firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { UserProfile } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Listen to profile changes
        const profileUnsubscribe = onSnapshot(doc(db, "users", currentUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          }
          setLoading(false);
        });
        return () => profileUnsubscribe();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = () => {
    // For demo purposes, we'll just set a mock user if auth fails or for preview
    // In a real app, this would be handled by Firebase Auth
    setActiveTab("home");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full"
        />
      </div>
    );
  }

  // Flow:
  // 1. Not logged in -> LoginPage
  // 2. Logged in but no profile -> Create basic profile (handled in useEffect or LoginPage)
  // 3. Logged in, has profile, but not approved -> WaitingScreen
  // 4. Logged in, approved, but missing details (phone, idNumber, bikeType) -> OnboardingScreen
  // 5. Everything ready -> Main App

  if (!user) {
    return (
      <ErrorBoundary>
        <LoginPage />
      </ErrorBoundary>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!profile.isApproved) {
    return (
      <div className="min-h-screen bg-primary flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-6">
          <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-8">
            <ShieldCheck className="w-10 h-10 text-accent animate-pulse" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Awaiting Approval</h2>
          <p className="text-white/60 leading-relaxed">
            Welcome to the M-K Riders Hub! Your account has been created successfully. 
            An administrator needs to approve your membership before you can access the full portal.
          </p>
          <button 
            onClick={() => auth.signOut()}
            className="text-accent font-bold hover:underline"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const needsOnboarding = !profile.phone || !profile.idNumber || !profile.bikeType;

  if (needsOnboarding) {
    return (
      <ProfileOnboarding profile={profile} />
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-secondary">
        <AnimatePresence mode="wait">
          <div className="flex">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} profile={profile} />
            <main className="flex-1 ml-20 md:ml-64 min-h-screen">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {activeTab === "home" && <Hero />}
                  {activeTab === "dashboard" && <MemberDashboard profile={profile} />}
                  {activeTab === "members" && <MembersPage />}
                  {activeTab === "leaders" && <LeadersPage />}
                  {activeTab === "finances" && <FinancePage />}
                  {activeTab === "activities" && <ActivitiesPage />}
                  {activeTab === "gallery" && <GalleryPage />}
                  {activeTab === "constitution" && <ConstitutionPage />}
                  {activeTab === "admin" && <AdminPanel />}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}

import { ShieldCheck, User as UserIcon, Bike, Phone, CreditCard, ArrowRight } from "lucide-react";

function ProfileOnboarding({ profile }: { profile: UserProfile }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      await updateDoc(doc(db, "users", profile.uid), {
        displayName: formData.get('name'),
        phone: formData.get('phone'),
        idNumber: formData.get('idNumber'),
        bikeType: formData.get('bikeType'),
      });
    } catch (err) {
      console.error("Error updating profile:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-dark w-full max-w-lg rounded-[40px] p-10"
      >
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-white tracking-tight mb-2">Complete Your Profile</h2>
          <p className="text-white/50">Please provide your details to finalize your membership</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-white/40 uppercase tracking-widest ml-1">Full Name</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
              <input 
                name="name"
                defaultValue={profile.displayName}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-white/40 uppercase tracking-widest ml-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                <input 
                  name="phone"
                  required
                  placeholder="+254..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-white/40 uppercase tracking-widest ml-1">ID Number</label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                <input 
                  name="idNumber"
                  required
                  placeholder="National ID"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-white/40 uppercase tracking-widest ml-1">Type of Bike</label>
            <div className="relative">
              <Bike className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
              <input 
                name="bikeType"
                required
                placeholder="e.g. Yamaha R1, Honda CBR..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full btn-accent py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2"
          >
            {loading ? "Saving..." : "Complete Registration"}
            {!loading && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
