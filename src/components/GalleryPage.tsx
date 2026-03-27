import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Maximize2, Download, Share2, Loader2 } from "lucide-react";
import { db } from "../firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { GalleryImage } from "../types";
import { cn } from "../lib/utils";

export function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const q = query(collection(db, "gallery"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setImages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredImages = activeCategory === 'All' 
    ? images 
    : images.filter(img => img.category === activeCategory);

  const categories = ['All', ...new Set(images.map(img => img.category))];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-primary tracking-tight">Club Gallery</h2>
          <p className="text-ink/60">Capturing the best moments of our journeys together.</p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-6 py-2 rounded-xl font-bold shadow-sm border border-black/5 transition-all whitespace-nowrap",
                activeCategory === cat 
                  ? "bg-primary text-white" 
                  : "bg-white text-primary hover:bg-secondary"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredImages.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[40px] border border-black/5 shadow-sm">
          <p className="text-ink/40 font-bold">No images found in this category.</p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
          {filteredImages.map((img, i) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="relative group rounded-3xl overflow-hidden bg-primary break-inside-avoid"
            >
              <img 
                src={img.url} 
                alt={img.title} 
                className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6">
                <p className="text-accent text-[10px] font-black uppercase tracking-widest mb-1">{img.category}</p>
                <h3 className="text-white font-black text-lg mb-4">{img.title}</h3>
                <div className="flex items-center gap-3">
                  <button className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
