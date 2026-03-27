import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Calendar, MapPin, Clock, ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";
import { db } from "../firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { Activity } from "../types";

export function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const q = query(collection(db, "activities"), orderBy("date", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    });
    return () => unsub();
  }, []);
  return (
    <div className="p-8 space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-primary tracking-tight">Club Activities</h2>
          <p className="text-ink/60">Join us on our upcoming rides and community events.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-6 py-2 rounded-xl bg-white text-primary font-bold shadow-sm border border-black/5">Past Events</button>
          <button className="btn-primary">Suggest Event</button>
        </div>
      </div>

      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-px bg-black/5 -translate-x-1/2 hidden md:block" />

        <div className="space-y-16">
          {activities.map((activity, i) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              className={cn(
                "relative flex flex-col md:flex-row gap-8 md:items-center",
                i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              )}
            >
              {/* Timeline Dot */}
              <div className="absolute left-0 md:left-1/2 top-0 w-4 h-4 rounded-full bg-accent border-4 border-white shadow-sm -translate-x-1/2 hidden md:block" />

              <div className="flex-1">
                <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-black/5 group">
                  <div className="relative aspect-video overflow-hidden">
                    <img 
                      src={activity.imageUrl} 
                      alt={activity.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest",
                        activity.status === 'Upcoming' ? "bg-highlight text-primary" : "bg-accent text-primary"
                      )}>
                        {activity.status}
                      </span>
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex flex-wrap gap-4 text-sm text-ink/40 font-bold uppercase tracking-widest mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-accent" />
                        {activity.date}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-accent" />
                        {activity.time}
                      </div>
                    </div>
                    <h3 className="text-2xl font-black text-primary mb-4">{activity.title}</h3>
                    <div className="flex items-center gap-2 text-ink/60 mb-6">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span className="text-sm">{activity.location}</span>
                    </div>
                    <p className="text-ink/60 mb-8 leading-relaxed">{activity.description}</p>
                    <button className="flex items-center gap-2 text-primary font-black group/btn">
                      View Details
                      <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex-1 hidden md:block" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
