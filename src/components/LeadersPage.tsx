import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Shield, User, Mail, Phone } from "lucide-react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { UserProfile } from "../types";

export function LeadersPage() {
  const [leaders, setLeaders] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "leader"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const leadersData = snapshot.docs.map(doc => ({
        ...doc.data()
      } as UserProfile));
      setLeaders(leadersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="p-8 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-4xl font-black text-primary tracking-tight mb-4">Club Leadership</h2>
        <p className="text-ink/60">Meet the dedicated team guiding M-K Riders towards a safer and more united community.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {leaders.map((leader, i) => (
            <motion.div
              key={leader.uid}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group relative"
            >
              <div className="relative aspect-square rounded-3xl overflow-hidden mb-4 bg-primary">
                {leader.photoURL ? (
                  <img 
                    src={leader.photoURL} 
                    alt={leader.displayName} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-16 h-16 text-white/20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <div className="flex flex-col gap-2 text-white text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-accent" />
                      {leader.email}
                    </div>
                    {leader.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-accent" />
                        {leader.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-black text-primary group-hover:text-accent transition-colors">{leader.displayName}</h3>
                <div className="flex flex-col items-center justify-center gap-1 mt-1">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-accent" />
                    <p className="text-ink/40 font-bold text-sm uppercase tracking-widest">Leader</p>
                  </div>
                  {leader.leaderTitle && (
                    <p className="text-xs font-black text-accent uppercase tracking-tighter">{leader.leaderTitle}</p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && leaders.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-black/10">
          <Shield className="w-12 h-12 text-ink/10 mx-auto mb-4" />
          <p className="text-ink/40 font-bold">No leaders have been appointed yet.</p>
        </div>
      )}
    </div>
  );
}
