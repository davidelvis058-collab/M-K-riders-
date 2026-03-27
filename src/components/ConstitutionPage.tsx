import { motion } from "motion/react";
import { Book, Shield, Users, Scale, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

const constitution = `
# M-K RIDERS CLUB CONSTITUTION

## 1. MISSION STATEMENT
To foster a safe, united, and supportive community of motorcycle enthusiasts while promoting safety, brotherhood, and social responsibility.

## 2. MEMBERSHIP REQUIREMENTS
- Must own a legally registered motorcycle.
- Must possess a valid riding license.
- Must adhere to the club's safety standards.
- Must be approved by the executive committee.

## 3. CODE OF CONDUCT
- **Safety First:** Always wear full protective gear.
- **Respect:** Treat all members and the public with dignity.
- **Sobriety:** Zero tolerance for riding under the influence.
- **Unity:** Support fellow riders in times of need.

## 4. FINANCIAL OBLIGATIONS
- Monthly subscriptions are mandatory.
- Special contributions for events or welfare will be agreed upon by members.
- All funds are managed transparently via the Digital Hub.

## 5. DISCIPLINARY ACTIONS
Violation of the code of conduct may result in:
1. Verbal warning
2. Written warning
3. Temporary suspension
4. Permanent expulsion
`;

export function ConstitutionPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12">
      <div className="text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Book className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-4xl font-black text-primary tracking-tight mb-4">Club Constitution</h2>
        <p className="text-ink/60">The governing principles and rules of the M-K Riders community.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Shield, label: "Safety", color: "text-accent" },
          { icon: Users, label: "Brotherhood", color: "text-highlight" },
          { icon: Scale, label: "Integrity", color: "text-primary" },
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 flex flex-col items-center text-center">
            <item.icon className={cn("w-8 h-8 mb-3", item.color)} />
            <p className="font-black text-primary uppercase tracking-widest text-xs">{item.label}</p>
          </div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white rounded-3xl p-12 shadow-sm border border-black/5 prose prose-slate max-w-none"
      >
        <div className="markdown-body">
          <ReactMarkdown>{constitution}</ReactMarkdown>
        </div>
      </motion.div>

      <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10 flex items-start gap-4">
        <AlertCircle className="w-6 h-6 text-primary shrink-0 mt-1" />
        <div>
          <p className="font-bold text-primary mb-1">Important Note</p>
          <p className="text-sm text-ink/60">By joining M-K Riders, you explicitly agree to abide by all the rules and regulations outlined in this constitution. Failure to comply may lead to disciplinary action as stated in Section 5.</p>
        </div>
      </div>
    </div>
  );
}

import { cn } from "../lib/utils";
