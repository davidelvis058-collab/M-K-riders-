import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Search, User, Bike, Phone, ShieldCheck } from "lucide-react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { UserProfile } from "../types";
import { cn } from "../lib/utils";

export function MembersPage() {
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const q = query(collection(db, "users"), where("isApproved", "==", true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const membersData = snapshot.docs.map(doc => ({
        ...doc.data()
      } as UserProfile));
      setMembers(membersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredMembers = members.filter(m => 
    m.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.bikeType?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-black text-primary tracking-tight">Member Directory</h2>
        <p className="text-ink/60">Connect with other riders in the club.</p>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/20" />
        <input 
          type="text" 
          placeholder="Search by name or bike..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white shadow-sm border-none focus:ring-2 focus:ring-accent transition-all"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <motion.div 
              key={member.uid}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center overflow-hidden">
                  {member.photoURL ? (
                    <img src={member.photoURL} alt={member.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-primary/20" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-primary text-lg">{member.displayName}</h3>
                    {member.role === 'admin' && <ShieldCheck className="w-4 h-4 text-accent" />}
                  </div>
                  <div className="flex flex-col">
                    <p className="text-xs text-ink/40 font-bold uppercase tracking-wider">{member.role}</p>
                    {member.leaderTitle && (
                      <p className="text-[10px] text-accent font-black uppercase tracking-tighter">{member.leaderTitle}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                    <Bike className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] text-ink/40 font-bold uppercase">Bike Type</p>
                    <p className="font-bold text-primary">{member.bikeType || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] text-ink/40 font-bold uppercase">Phone Number</p>
                    <p className="font-bold text-primary">{member.phone || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-black/5">
                <p className="text-[10px] text-ink/40 font-bold uppercase">Member Since</p>
                <p className="text-sm font-bold text-primary">
                  {new Date(member.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && filteredMembers.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-black/10">
          <User className="w-12 h-12 text-ink/10 mx-auto mb-4" />
          <p className="text-ink/40 font-bold">No members found matching your search.</p>
        </div>
      )}
    </div>
  );
}
