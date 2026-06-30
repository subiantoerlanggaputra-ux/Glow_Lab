import React, { useState } from "react";
import { Sun, Moon, Info, AlertTriangle, ShieldAlert, Sparkles, HelpCircle, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SkinAnalysisData, RoutineStep } from "../types";

interface RoutineViewProps {
  data: SkinAnalysisData;
  onGoToAnalysis: () => void;
}

export default function RoutineView({ data, onGoToAnalysis }: RoutineViewProps) {
  const [activeTab, setActiveTab] = useState<"morning" | "evening">("morning");
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);

  const activeRoutine = activeTab === "morning" ? data.morningRoutine : data.eveningRoutine;

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Complete Banner */}
      <section className="bg-white rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-neutral-100">
        <div className="relative w-16 h-16 shrink-0 bg-brand-primary-light/30 rounded-full flex items-center justify-center text-brand-primary">
          <Sparkles className="w-8 h-8" />
          <div className="absolute top-0 right-0 w-4.5 h-4.5 bg-brand-primary rounded-full flex items-center justify-center text-[8px] font-bold text-white shadow-sm">
            ✓
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="font-display font-bold text-lg md:text-xl text-neutral-900 leading-tight">Skin Analysis Complete</h2>
          <p className="font-sans text-xs md:text-sm text-neutral-500 max-w-2xl leading-relaxed">
            Based on your recent scan, we've optimized your routine for <span className="font-bold text-brand-primary">Barrier Repair</span> and <span className="font-bold text-brand-primary">Hydration</span>. Your current skin score is <span className="font-bold text-brand-primary font-display">{data.skinScore}/100</span>.
          </p>
        </div>
        <button
          onClick={onGoToAnalysis}
          className="md:ml-auto bg-brand-primary hover:bg-brand-primary/95 text-white font-display font-semibold text-xs px-6 py-2.5 rounded-full transition-all active:scale-95 cursor-pointer whitespace-nowrap"
        >
          View Analysis
        </button>
      </section>

      {/* Routine Toggles */}
      <div className="flex justify-center">
        <nav className="inline-flex p-1 bg-neutral-100 rounded-full w-full max-w-sm">
          <button
            onClick={() => setActiveTab("morning")}
            className={`flex-1 py-3 px-6 rounded-full font-display font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
              activeTab === "morning"
                ? "bg-white text-brand-primary shadow-sm"
                : "text-neutral-500 hover:text-brand-primary"
            }`}
          >
            <Sun className={`w-4 h-4 ${activeTab === "morning" ? "text-amber-500" : ""}`} />
            Morning
          </button>
          
          <button
            onClick={() => setActiveTab("evening")}
            className={`flex-1 py-3 px-6 rounded-full font-display font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
              activeTab === "evening"
                ? "bg-white text-brand-primary shadow-sm"
                : "text-neutral-500 hover:text-brand-primary"
            }`}
          >
            <Moon className={`w-4 h-4 ${activeTab === "evening" ? "text-indigo-500" : ""}`} />
            Evening
          </button>
        </nav>
      </div>

      {/* Routine Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {activeRoutine.map((step) => (
            <motion.div
              layout
              key={step.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onMouseEnter={() => setHoveredStep(step.title)}
              onMouseLeave={() => setHoveredStep(null)}
              className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col h-full justify-between hover:border-brand-primary-light transition-all duration-300"
            >
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-display font-bold text-[9px] bg-brand-secondary text-brand-secondary-light px-2.5 py-1 rounded">
                    {step.step}
                  </span>
                  <span className="material-symbols-outlined text-neutral-300 text-lg font-light">
                    {step.icon === "waves" ? "waves" : step.icon === "science" ? "science" : step.icon === "spa" ? "spa" : step.icon === "wb_sunny" ? "wb_sunny" : "bedtime"}
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg text-neutral-900 mb-1.5 leading-tight">{step.title}</h3>
                <p className="font-sans text-xs text-neutral-500 leading-relaxed mb-4">
                  {step.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-50 mt-4 space-y-4">
                {/* Active Ingredient details or tag list */}
                {step.ingredient && (
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                    <span className="font-display font-bold text-[11px] text-brand-primary uppercase tracking-wider">
                      {step.ingredient}
                    </span>
                  </div>
                )}

                {step.tags && (
                  <div className="flex flex-wrap gap-1.5">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-brand-primary-light/20 text-brand-primary px-2.5 py-1 rounded-full font-display font-bold text-[9px] uppercase tracking-wider"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Product Frame matching Screen 3 */}
                <div className="rounded-xl overflow-hidden relative group cursor-pointer border border-neutral-100 aspect-video md:aspect-[4/3]">
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={step.imageUrl}
                    alt={step.title}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 flex justify-end">
                    <span className="bg-brand-primary-light/95 text-brand-primary font-display font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded shadow">
                      {step.suitability}% suitability
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Ingredients to Avoid Section */}
      <section className="bg-red-50/40 border border-red-100 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2.5 mb-4 text-red-600">
          <AlertTriangle className="w-5 h-5 animate-bounce" />
          <h4 className="font-display font-bold text-sm">Ingredients to Avoid (Today)</h4>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {data.ingredientsToAvoid.map((ing) => (
            <div
              key={ing.name}
              className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl shadow-sm border border-red-100/30 group hover:border-red-200 transition-colors"
            >
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="font-display font-bold text-xs text-neutral-800">{ing.name}</span>
              <span className="font-sans text-[10px] text-neutral-400">({ing.reason})</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
