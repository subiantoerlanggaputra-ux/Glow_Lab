import React, { useState, useRef } from "react";
import { Camera, Upload, Sparkles, Lightbulb, CloudRain, ShieldCheck, HelpCircle, ArrowRight, Video, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HomeViewProps {
  onStartAnalysis: (imgBase64: string, type?: string) => void;
  isLoading: boolean;
  selectedAnalysisType: string;
}

export default function HomeView({ onStartAnalysis, isLoading, selectedAnalysisType }: HomeViewProps) {
  const [showScanModal, setShowScanModal] = useState(false);
  const [useCamera, setUseCamera] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [localHumidity, setLocalHumidity] = useState(64);
  const [tipExpanded, setTipExpanded] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start Camera Stream
  const startCamera = async () => {
    try {
      setUseCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access failed", err);
      alert("Could not access camera. Please check permissions or upload a file instead.");
      setUseCamera(false);
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setUseCamera(false);
    setCapturedImage(null);
  };

  // Capture Photo
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      if (ctx) {
        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg");
        setCapturedImage(base64);
        
        // Stop stream
        if (cameraStream) {
          cameraStream.getTracks().forEach(track => track.stop());
          setCameraStream(null);
        }
      }
    }
  };

  // Handle Image File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          onStartAnalysis(reader.result, "custom");
          setShowScanModal(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger Custom/Sample Skin Analysis
  const handleSelectSample = (type: string) => {
    // Generate dummy blank or simulated scan data depending on selection
    onStartAnalysis("", type);
    setShowScanModal(false);
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-white p-6 md:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-neutral-100">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-brand-primary-light/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-brand-secondary-light/30 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-brand-primary-light text-brand-primary font-display font-bold text-xs tracking-wider uppercase">
                AI-Powered Analysis
              </span>
              <h2 className="font-display font-bold text-4xl text-neutral-900 leading-tight">
                Your skin’s health, <br />
                <span className="text-brand-primary">decoded.</span>
              </h2>
              <p className="font-sans text-neutral-600 max-w-md text-sm md:text-base leading-relaxed">
                Get a clinical-grade skin assessment in 60 seconds. Our AI analyzes 12 health markers to build your perfect routine.
              </p>
            </div>
            
            <button
              onClick={() => setShowScanModal(true)}
              className="scan-glow flex items-center justify-center gap-3 bg-brand-primary text-white px-8 py-4 rounded-full font-display font-semibold w-full md:w-auto hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-md"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              Start AI Skin Scan
            </button>
          </div>

          <div className="relative aspect-[4/3] md:aspect-video flex items-center justify-center">
            <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-lg border border-neutral-100">
              <img
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXr6co9tlSYikAoV-ruGS6UYkBllDf9w3NywVWZNd1WCm1hqXlHhsZMBBZ1dBxUKGmca438IClAGjc96ncKy8r40r7T14Eb0mvHe9c4ImfOMIyImva_3EHEPjfcMtpOeMn6EhfL4JxC_5xiZNsmxelQPYEDK7fSh6u9ejnWrBrczVSexfLNP1JCpt2XozDwjXpFOWumg0qMhK5OPKwqRWeRE3dx0NDiXU8pGDdkmurCsJL1oMXKEdl6i5cD_GBG3rD6yogIw6FoqdH"
                alt="AI Holo Scan Visual"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
                <ShieldCheck className="w-5 h-5 text-brand-primary-light" />
                <span className="font-display font-bold text-xs uppercase tracking-wider">Clinically Validated</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tip of the Day & Humidity Bento Block */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="w-16 h-16 shrink-0 bg-brand-secondary-light/40 rounded-2xl flex items-center justify-center">
            <Lightbulb className="w-8 h-8 text-brand-secondary" />
          </div>
          <div className="space-y-3">
            <h3 className="font-display font-bold text-xl text-neutral-900">Tip of the Day</h3>
            <p className="font-sans text-neutral-600 text-sm leading-relaxed">
              Did you know? Double cleansing at night helps remove 90% more pollutants than a single wash. Start with an oil-based balm followed by your Sage Gentle Cleanser.
            </p>
            <div className="pt-1">
              <button
                onClick={() => setTipExpanded(!tipExpanded)}
                className="inline-flex items-center gap-1.5 text-brand-primary font-display font-semibold text-xs hover:underline cursor-pointer"
              >
                Learn more about double cleansing
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <AnimatePresence>
              {tipExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-3 p-4 bg-brand-primary-light/10 rounded-xl text-xs text-neutral-700 space-y-2 leading-relaxed"
                >
                  <p className="font-semibold">Step 1: Oil-Based Cleanser (Balm or Oil)</p>
                  <p>Attracts sebum, waterproof makeup, and pollution particles like a magnet without stripping protective oils.</p>
                  <p className="font-semibold">Step 2: Water-Based Cleanser (Foam or Gel)</p>
                  <p>Removes sweat, dirt, and any remaining oil residue, leaving the skin perfectly prepped for serum absorption.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-neutral-50 rounded-3xl p-6 md:p-8 flex flex-col justify-between border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
          <div className="space-y-2">
            <span className="font-display font-bold text-xs text-neutral-400 tracking-wider uppercase">Current Humidity</span>
            <div className="flex items-baseline gap-2">
              <p className="font-display font-bold text-4xl text-brand-secondary">{localHumidity}%</p>
              <CloudRain className="w-5 h-5 text-brand-secondary/60" />
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="20"
                max="90"
                value={localHumidity}
                onChange={(e) => setLocalHumidity(Number(e.target.value))}
                className="w-full accent-brand-secondary h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-display font-bold pt-1">
                <span>DRY (20%)</span>
                <span>HUMID (90%)</span>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-neutral-200/50">
            <p className="font-sans text-xs text-neutral-500 italic">
              {localHumidity > 60
                ? '"Perfect conditions for hydration today. Apply your hyaluronic serum on damp skin."'
                : localHumidity < 40
                ? '"Low humidity causes rapid moisture loss. Layer cream over your serum immediately."'
                : '"Balanced environmental conditions. Standard barrier protection is sufficient."'}
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-8 pb-12">
        <div className="text-center space-y-2">
          <h3 className="font-display font-bold text-2xl text-neutral-900">How it works</h3>
          <p className="font-sans text-neutral-500 text-sm">Simple steps to professional-grade results</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center border border-neutral-100">
              <span className="material-symbols-outlined text-brand-primary text-3xl font-light">add_a_photo</span>
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-semibold text-neutral-900">1. Capture</h4>
              <p className="font-sans text-xs md:text-sm text-neutral-500 leading-relaxed max-w-xs">
                Take a well-lit photo of your face using your phone's front camera.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center border border-neutral-100">
              <span className="material-symbols-outlined text-brand-primary text-3xl font-light">memory</span>
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-semibold text-neutral-900">2. Analyze</h4>
              <p className="font-sans text-xs md:text-sm text-neutral-500 leading-relaxed max-w-xs">
                Our neural network scans for texture, tone, and hydration levels.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center border border-neutral-100">
              <span className="material-symbols-outlined text-brand-primary text-3xl font-light">assignment_turned_in</span>
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-semibold text-neutral-900">3. Results</h4>
              <p className="font-sans text-xs md:text-sm text-neutral-500 leading-relaxed max-w-xs">
                Receive your personalized skincare score and routine adjustments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Start Scan Modal / Dialog */}
      {showScanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-xl p-6 shadow-2xl border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                stopCamera();
                setShowScanModal(false);
              }}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 font-display font-bold text-xl w-8 h-8 flex items-center justify-center rounded-full bg-neutral-100 cursor-pointer"
            >
              &times;
            </button>

            <div className="text-center space-y-2 mb-6">
              <h3 className="font-display font-bold text-2xl text-neutral-900">Choose Assessment Method</h3>
              <p className="font-sans text-sm text-neutral-500">
                AI works best with an even, well-lit portrait photo.
              </p>
            </div>

            {useCamera ? (
              <div className="space-y-4">
                <div className="relative aspect-square md:aspect-video rounded-2xl overflow-hidden bg-black border border-neutral-800">
                  {!capturedImage ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                      <div className="absolute inset-0 border-[3px] border-dashed border-brand-primary/40 m-8 rounded-full pointer-events-none flex items-center justify-center">
                        <div className="w-48 h-48 rounded-full border border-white/20"></div>
                      </div>
                    </>
                  ) : (
                    <img
                      src={capturedImage}
                      alt="Captured face"
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  )}
                </div>

                <div className="flex gap-3">
                  {!capturedImage ? (
                    <button
                      onClick={capturePhoto}
                      className="flex-1 py-3 px-6 rounded-full bg-brand-primary text-white font-display font-semibold hover:opacity-95 text-sm cursor-pointer shadow"
                    >
                      Capture Photo
                    </button>
                  ) : (
                    <button
                      onClick={() => onStartAnalysis(capturedImage, "custom")}
                      className="flex-1 py-3 px-6 rounded-full bg-brand-primary text-white font-display font-semibold hover:opacity-95 text-sm flex items-center justify-center gap-2 cursor-pointer shadow"
                    >
                      <Sparkles className="w-4 h-4" />
                      Analyze My Photo
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (capturedImage) {
                        setCapturedImage(null);
                        startCamera();
                      } else {
                        stopCamera();
                      }
                    }}
                    className="py-3 px-6 rounded-full border border-neutral-200 text-neutral-700 font-display font-semibold hover:bg-neutral-50 text-sm cursor-pointer"
                  >
                    {capturedImage ? "Retake" : "Cancel"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Active Camera Scan */}
                <button
                  onClick={startCamera}
                  className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-neutral-100 hover:border-brand-primary hover:bg-brand-primary-light/5 transition-all text-neutral-800 space-y-3 cursor-pointer group"
                >
                  <Camera className="w-10 h-10 text-brand-primary group-hover:scale-110 transition-transform" />
                  <div className="text-center">
                    <p className="font-display font-bold text-sm">Device Camera</p>
                    <p className="font-sans text-xs text-neutral-400 pt-0.5">Scan live in real-time</p>
                  </div>
                </button>

                {/* File Upload */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-neutral-100 hover:border-brand-primary hover:bg-brand-primary-light/5 transition-all text-neutral-800 space-y-3 cursor-pointer group"
                >
                  <Upload className="w-10 h-10 text-brand-primary group-hover:scale-110 transition-transform" />
                  <div className="text-center">
                    <p className="font-display font-bold text-sm">Upload Photo</p>
                    <p className="font-sans text-xs text-neutral-400 pt-0.5">Supports PNG, JPG, JPEG</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </button>

                {/* Preconfigured Samples Title */}
                <div className="md:col-span-2 pt-4 border-t border-neutral-100 mt-2">
                  <h4 className="font-display font-bold text-xs text-neutral-400 tracking-wider uppercase text-center mb-3">
                    Analyze Pre-Configured Sample Skin
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleSelectSample("combo_congested")}
                      className="p-3 bg-brand-primary-light/10 hover:bg-brand-primary-light/25 rounded-xl text-neutral-800 border border-brand-primary-light/20 cursor-pointer text-center flex flex-col items-center justify-center gap-1 group"
                    >
                      <Sparkles className="w-4 h-4 text-brand-primary group-hover:rotate-12 transition-transform" />
                      <span className="font-display font-bold text-[10px]">Combination</span>
                      <span className="font-sans text-[8px] text-neutral-400">Pores & Congested</span>
                    </button>

                    <button
                      onClick={() => handleSelectSample("dry_sensitive")}
                      className="p-3 bg-brand-secondary-light/20 hover:bg-brand-secondary-light/40 rounded-xl text-neutral-800 border border-brand-secondary-light/30 cursor-pointer text-center flex flex-col items-center justify-center gap-1 group"
                    >
                      <CloudRain className="w-4 h-4 text-brand-secondary group-hover:-translate-y-0.5 transition-transform" />
                      <span className="font-display font-bold text-[10px]">Sensitive</span>
                      <span className="font-sans text-[8px] text-neutral-400">Dry & Flaky</span>
                    </button>

                    <button
                      onClick={() => handleSelectSample("active_acne")}
                      className="p-3 bg-red-50 hover:bg-red-100 rounded-xl text-neutral-800 border border-red-100 cursor-pointer text-center flex flex-col items-center justify-center gap-1 group"
                    >
                      <RefreshCw className="w-4 h-4 text-red-500 group-hover:spin-slow group-hover:rotate-45 transition-transform" />
                      <span className="font-display font-bold text-[10px]">Active Acne</span>
                      <span className="font-sans text-[8px] text-neutral-400">Moderate Breakout</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hidden Canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
}
