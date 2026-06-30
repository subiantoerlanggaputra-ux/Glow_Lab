import React, { useState } from "react";
import { Download, CheckCircle, AlertCircle, Info, Sparkles, HelpCircle, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { SkinAnalysisData, Hotspot } from "../types";

interface AnalysisViewProps {
  data: SkinAnalysisData;
  onGoToRoutine: () => void;
  onRescan: () => void;
}

export default function AnalysisView({ data, onGoToRoutine, onRescan }: AnalysisViewProps) {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  // Helper to resolve hotspot border and badge background colors dynamically
  const getHotspotColor = (color: string) => {
    switch (color) {
      case "primary": return "border-brand-primary bg-brand-primary-light/70 text-brand-primary";
      case "secondary": return "border-brand-secondary bg-brand-secondary-light/70 text-brand-secondary";
      case "error": return "border-red-500 bg-red-100/70 text-red-500";
      default: return "border-neutral-400 bg-neutral-100/70 text-neutral-500";
    }
  };

  const getHotspotPulseColor = (color: string) => {
    switch (color) {
      case "primary": return "rgba(67, 99, 79, 0.5)";
      case "secondary": return "rgba(71, 98, 114, 0.5)";
      case "error": return "rgba(239, 68, 68, 0.5)";
      default: return "rgba(100, 100, 100, 0.5)";
    }
  };

  const downloadReport = () => {
    window.print();
  };

  return (
    <div className="space-y-12">
      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Skin Scan Image */}
        <section className="lg:col-span-7 relative group rounded-2xl overflow-hidden shadow-md bg-white border border-neutral-100">
          <div className="aspect-[4/5] md:aspect-square w-full relative">
            <img
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAkP1iorNLD7eF5fl5_wlo9Ssd70vPBrbdbWQQr9sdT6-ce5qa6HijcT2BjQKqXM6Oz9kBQCBdRHTwcl6f-Jz2ijnRdO2hcebMuhHYWS6uCjatwcXo90nSPk8ua3q9chEdEX52uW4O9_7SeiWs_FBzL4_ep705p8hiKrQbE2Obpms1U2RTdy8g2MlC03fgu53D1XjRhIwhwI4XQOOdTr2jNbkst8OVh9E1hbHazrgt-yJbRQ2XbL2MqyuF6ykFNUUlVcbO69uT3RsNw"
              alt="Clinical facial scan with holographic AI indicators"
            />
            
            {/* AI Hotspots */}
            <div className="absolute inset-0">
              {data.hotspots.map((hotspot) => {
                const isActive = activeHotspot === hotspot.id;
                return (
                  <div
                    key={hotspot.id}
                    style={{ top: `${hotspot.top}%`, left: `${hotspot.left}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 cursor-pointer"
                    onMouseEnter={() => setActiveHotspot(hotspot.id)}
                    onMouseLeave={() => setActiveHotspot(null)}
                    onClick={() => setActiveHotspot(isActive ? null : hotspot.id)}
                  >
                    {/* Glowing hotspot dot */}
                    <div
                      className="ai-hotspot w-6 h-6 rounded-full border-2 bg-white/40 backdrop-blur-sm flex items-center justify-center transition-all duration-300"
                      style={{
                        borderColor: hotspot.color === "primary" ? "#43634f" : hotspot.color === "secondary" ? "#476272" : "#ef4444",
                        boxShadow: isActive ? `0 0 15px 5px ${getHotspotPulseColor(hotspot.color)}` : "none"
                      }}
                    >
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: hotspot.color === "primary" ? "#43634f" : hotspot.color === "secondary" ? "#476272" : "#ef4444" }} />
                    </div>

                    {/* Hotspot Title Pill */}
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`glass-card mt-2 px-3 py-1 rounded-full whitespace-nowrap shadow-sm border text-[10px] font-display font-bold tracking-wider uppercase transition-colors ${getHotspotColor(hotspot.color)}`}
                    >
                      {hotspot.title}
                    </motion.div>

                    {/* Popover tooltip with details on hover/click */}
                    {isActive && (
                      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[11px] p-3 rounded-xl w-48 shadow-xl border border-neutral-800 z-30 pointer-events-none text-center">
                        <p className="font-semibold">{hotspot.title} Detected</p>
                        <p className="text-neutral-400 font-sans mt-1">
                          {hotspot.id === "sebum"
                            ? "Sebum concentrations elevated. Focus on salicylic elements."
                            : hotspot.id === "inflammation"
                            ? "Vascular flushing present. Centella and ceramides recommended."
                            : "Minor follicular congestion flagged. Focus on gentle cell turnover."}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Scan Progress Overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-4 md:p-6 flex items-end">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl p-4 w-full flex items-center justify-between border border-neutral-100 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-primary-light flex items-center justify-center text-brand-primary">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-display font-bold text-[10px] text-neutral-400 tracking-wider">ANALYSIS COMPLETE</span>
                    <h4 className="font-display font-bold text-lg md:text-xl text-brand-primary leading-tight">
                      {data.clarityScore}% Clarity Score
                    </h4>
                  </div>
                </div>
                <button
                  onClick={onRescan}
                  className="bg-brand-primary hover:bg-brand-primary/95 text-white font-display font-semibold text-xs px-5 py-2.5 rounded-full transition-all active:scale-95 cursor-pointer"
                >
                  Re-scan
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Key Metrics Panel */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Skin Type Card */}
          <div className="p-6 rounded-2xl bg-neutral-50 border border-neutral-100 flex flex-col justify-between h-full shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
            <div className="space-y-2">
              <span className="font-display font-bold text-xs text-neutral-400 tracking-wider uppercase">DETECTED TYPE</span>
              <h2 className="font-display font-bold text-2xl text-neutral-900">{data.skinType}</h2>
              <p className="font-sans text-xs md:text-sm text-neutral-500 leading-relaxed pt-1">
                {data.skinTypeDesc}
              </p>
            </div>
            
            <div className="mt-6 flex items-center gap-2">
              {data.badges.map((badge, idx) => (
                <span
                  key={idx}
                  className={`px-3.5 py-1.5 rounded-full font-display font-bold text-[10px] uppercase tracking-wider ${
                    idx === 0
                      ? "bg-brand-primary-light text-brand-primary"
                      : "bg-brand-secondary-light text-brand-secondary"
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Acne Severity Card */}
          <div className="p-6 rounded-2xl bg-white border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.01)]">
            <span className="font-display font-bold text-xs text-neutral-400 tracking-wider uppercase">ACNE SEVERITY</span>
            <div className="flex items-end justify-between mt-2">
              <h3 className="font-display font-bold text-3xl text-brand-primary">{data.acneSeverity}</h3>
              <div className="flex flex-col items-end">
                <span className="text-brand-primary font-display font-bold text-xs">Level {data.acneSeverityLevel}/4</span>
                <div className="w-28 h-2 bg-neutral-100 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="h-full bg-brand-primary rounded-full transition-all duration-500"
                    style={{ width: `${(data.acneSeverityLevel / 4) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <p className="font-sans text-xs text-neutral-500 leading-relaxed mt-4">
              {data.acneSeverityDesc}
            </p>
          </div>

          {/* Primary Concerns */}
          <div className="p-6 rounded-2xl bg-brand-primary text-white space-y-4 shadow-md">
            <span className="font-display font-bold text-xs text-brand-primary-light tracking-wider uppercase">PRIMARY CONCERNS</span>
            <ul className="space-y-4">
              {data.primaryConcerns.map((concern, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 shrink-0 rounded-full border border-brand-primary-light flex items-center justify-center text-[10px] font-display font-bold">
                    {idx + 1}
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-display font-semibold text-sm leading-snug">{concern.title}</p>
                    <p className="font-sans text-xs text-brand-primary-light/90 leading-relaxed">{concern.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

        </aside>
      </div>

      {/* Medical Insights Section */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl text-neutral-900">Understanding your skin</h2>
            <p className="font-sans text-neutral-500 text-sm max-w-2xl">
              Our AI clinical model has synthesized your results with medical-grade dermatological data to provide these insights.
            </p>
          </div>
          <button
            onClick={downloadReport}
            className="inline-flex items-center gap-2 text-brand-primary font-display font-semibold text-xs hover:underline cursor-pointer py-1 self-start md:self-auto"
          >
            Download Full Report
            <Download className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.insights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white p-6 rounded-2xl border border-neutral-100 hover:border-brand-primary-light transition-all shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center text-brand-primary mb-5">
                  <span className="material-symbols-outlined text-2xl font-light">
                    {insight.icon === "shield_with_heart" ? "shield" : insight.icon === "opacity" ? "water_drop" : insight.icon}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-neutral-900 mb-3">{insight.title}</h3>
                <p className="font-sans text-xs md:text-sm text-neutral-600 leading-relaxed">
                  {insight.desc}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-neutral-100/80">
                <span className="text-brand-primary font-display font-bold text-[10px] tracking-wider uppercase">CLINICAL SUGGESTION</span>
                <p className="font-sans text-xs text-neutral-800 font-medium mt-1 leading-normal">
                  {insight.suggestion}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-brand-secondary-light/40 rounded-3xl p-6 md:p-12 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary-light/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 max-w-xl space-y-3">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-neutral-900">Ready for your Routine?</h2>
          <p className="font-sans text-xs md:text-sm text-neutral-600 leading-relaxed">
            We've generated a personalized multi-step regimen based on these exact scan results to target your skin concern.
          </p>
        </div>

        <button
          onClick={onGoToRoutine}
          className="relative z-10 bg-brand-primary hover:bg-brand-primary/95 text-white font-display font-semibold text-sm px-8 py-3.5 rounded-full shadow-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          View My Routine
        </button>
      </section>
    </div>
  );
}
