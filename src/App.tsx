import React, { useState } from "react";
import { Sparkles, ShoppingCart, RefreshCw, Smartphone, Star, Heart } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import HomeView from "./components/HomeView";
import AnalysisView from "./components/AnalysisView";
import RoutineView from "./components/RoutineView";
import ShopView from "./components/ShopView";
import { SkinAnalysisData } from "./types";

// Initial reference data matching the images precisely
const initialAnalysisData: SkinAnalysisData = {
  clarityScore: 92,
  skinScore: 84,
  skinType: "Combination Skin",
  skinTypeDesc: "Highly active sebaceous glands in the T-zone with moderate moisture retention on cheeks.",
  badges: ["Hydrated", "Balanced pH"],
  acneSeverity: "Mild",
  acneSeverityLevel: 1,
  acneSeverityDesc: "Isolated non-inflammatory congestion detected on the chin area. Barrier function remains strong.",
  primaryConcerns: [
    { title: "Congested Pores", desc: "Localized around the chin and nose wings." },
    { title: "Barrier Sensitivity", desc: "Slight reactivity detected in the lower cheek region." }
  ],
  hotspots: [
    { id: "sebum", title: "T-Zone Sebum", top: 15, left: 45, color: "primary" },
    { id: "inflammation", title: "Inflammation", top: 45, left: 25, color: "secondary" },
    { id: "congestion", title: "Congestion", top: 80, left: 50, color: "error" }
  ],
  insights: [
    {
      id: "sebum",
      title: "Sebum Regulation",
      desc: "Your T-zone shows a 14% increase in lipid production compared to your baseline 30 days ago. This correlates with environmental humidity shifts.",
      suggestion: "Introduce a Niacinamide-based serum in the AM routine.",
      icon: "biotech"
    },
    {
      id: "barrier",
      title: "Barrier Integrity",
      desc: "Transepidermal water loss (TEWL) is within optimal ranges. Your moisture barrier is effectively shielding against external pollutants.",
      suggestion: "Continue with Ceramides to maintain current protection.",
      icon: "shield_with_heart"
    },
    {
      id: "cell",
      title: "Cell Turnover",
      desc: "Detected micro-textures indicate a slight slowing in natural desquamation around the jawline, leading to minor congestion.",
      suggestion: "Gentle chemical exfoliation (Lactic Acid) twice weekly.",
      icon: "opacity"
    }
  ],
  morningRoutine: [
    {
      step: "STEP 01",
      title: "Cleanse",
      desc: "Remove overnight impurities while preserving your lipid barrier.",
      ingredient: "Glycerin-based",
      suitability: 98,
      icon: "waves",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjyHJcV-twFeZtbqMVRqKO6ym2i36PG1T6yRV20xIQryFTjVkn8sVUi5Pn1xbq7q-bZF-ldMbMLgJshmWrUtALYXaL4ytniDigUXgS7pz1TQpRdzWD3Hw9NT9XcE7ylsH-J67jKJZfH1j7ZBPl2hS65E0ZxZk1dkSPK9WmuMStlAj7DrzLKe1QoHrPZXhYzGh7JxifCke91ocd37wKBHqXsA71MZw9txXoPJU01FYaBZhua8QeHrSZd5UWBFASqHCzhJSgxdZPkszj"
    },
    {
      step: "STEP 02",
      title: "Treat",
      desc: "Antioxidant protection against environmental stressors.",
      tags: ["Vitamin C (10%)", "Niacinamide"],
      suitability: 92,
      icon: "science",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7TB2jsgG2GfchTcz7tSLYr5JnxeCCSwLvGkEtHIP0IwgCoXjeRvUgWFebun7wPsiIiNYeXEs0u22St4vfeaCCeQn1-aH0GMvU1HNHdADRVu-cW5qenkpCvuhhoui9yXZ7dUqwkCPSKUzZ98EK9-Ik4fPQ0ZhkVp-swKdZkIkv6SzGDwB6dH6ILgu6lWfTrbjLaD7RkcIzxwrDpXSKNugBQ5CWMnREQSaN_HhZmmIwOBxpy05biJHXdkK9SnWjFX5cZ3BOw1JiTaYl"
    },
    {
      step: "STEP 03",
      title: "Moisturize",
      desc: "Lock in active ingredients and provide hydration.",
      ingredient: "Hyaluronic Acid",
      suitability: 95,
      icon: "spa",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDofVJdrE_gdZBVj0xPQKJp8qy_3Vtvb6BiuYvGGyn7V7U5LMRRB67IeC9bd2EA7C-VZVF6mGS-5efYWqYGJICNta2wiExQJzEFe_1w2uNVZIAbAYofyg1vDmcuXzrPD312lmtRfvC3hyuhUmYO7PddJlJuCPhkC06BGJeWgpy4U2IW5PtruFoqUgtuuBTgrOwtRU_7MpaNUq85ICN0snQFzqDzikYwnMaCLlOckQQftnwn_ZL5RmKmcAPmLPH7gt3_gZGcAhODkUXD"
    },
    {
      step: "STEP 04",
      title: "Protect",
      desc: "Crucial UV protection to prevent premature aging.",
      ingredient: "SPF 50+ Broad Spectrum",
      suitability: 100,
      icon: "wb_sunny",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjqy33caU_iWvgkz-KICT4x1Mc0k3V6YrQHpiJ3nRT1AYKThlV5Z6awYNX5fcWJNLfP6cOTTyecOw7i48wrOAIbO1l-kghfhPbtu2C6lkJDQ8cgSvpC7r7hRmylDVBp7GkcaGpa7mfXXrS71e9v9V9iGZ_PFBv70EcUOgEPtnTHYPULfB2LMzTjvjYsOBJls1-lGA44bYjRgj9FO4-02pf5yEaUMxcBCg-ctSJ8FbbZfxCp0rNZp6__EENY5t7QU2cPqM8TXWrxLPI"
    }
  ],
  eveningRoutine: [
    {
      step: "STEP 01",
      title: "Double Cleanse",
      desc: "Oil cleanser followed by water-based cleanser to remove sunscreen & toxins.",
      ingredient: "Deep Pore Purification",
      suitability: 96,
      icon: "clean_hands",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjyHJcV-twFeZtbqMVRqKO6ym2i36PG1T6yRV20xIQryFTjVkn8sVUi5Pn1xbq7q-bZF-ldMbMLgJshmWrUtALYXaL4ytniDigUXgS7pz1TQpRdzWD3Hw9NT9XcE7ylsH-J67jKJZfH1j7ZBPl2hS65E0ZxZk1dkSPK9WmuMStlAj7DrzLKe1QoHrPZXhYzGh7JxifCke91ocd37wKBHqXsA71MZw9txXoPJU01FYaBZhua8QeHrSZd5UWBFASqHCzhJSgxdZPkszj"
    },
    {
      step: "STEP 02",
      title: "Repair & Treat",
      desc: "Nighttime cell turnover and intensive hydration.",
      tags: ["Retinol (0.5%)", "Peptides"],
      suitability: 89,
      icon: "bedtime",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7TB2jsgG2GfchTcz7tSLYr5JnxeCCSwLvGkEtHIP0IwgCoXjeRvUgWFebun7wPsiIiNYeXEs0u22St4vfeaCCeQn1-aH0GMvU1HNHdADRVu-cW5qenkpCvuhhoui9yXZ7dUqwkCPSKUzZ98EK9-Ik4fPQ0ZhkVp-swKdZkIkv6SzGDwB6dH6ILgu6lWfTrbjLaD7RkcIzxwrDpXSKNugBQ5CWMnREQSaN_HhZmmIwOBxpy05biJHXdkK9SnWjFX5cZ3BOw1JiTaYl"
    },
    {
      step: "STEP 03",
      title: "Seal",
      desc: "Heavy-duty ceramide cream to repair the skin barrier overnight.",
      ingredient: "Ceramides + Lipids",
      suitability: 97,
      icon: "night_shelter",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDofVJdrE_gdZBVj0xPQKJp8qy_3Vtvb6BiuYvGGyn7V7U5LMRRB67IeC9bd2EA7C-VZVF6mGS-5efYWqYGJICNta2wiExQJzEFe_1w2uNVZIAbAYofyg1vDmcuXzrPD312lmtRfvC3hyuhUmYO7PddJlJuCPhkC06BGJeWgpy4U2IW5PtruFoqUgtuuBTgrOwtRU_7MpaNUq85ICN0snQFzqDzikYwnMaCLlOckQQftnwn_ZL5RmKmcAPmLPH7gt3_gZGcAhODkUXD"
    },
    {
      step: "OPTIONAL",
      title: "Eye Recovery",
      desc: "Target dark circles and fine lines while you sleep.",
      ingredient: "Caffeine Infused",
      suitability: 91,
      icon: "eye_tracking",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjqy33caU_iWvgkz-KICT4x1Mc0k3V6YrQHpiJ3nRT1AYKThlV5Z6awYNX5fcWJNLfP6cOTTyecOw7i48wrOAIbO1l-kghfhPbtu2C6lkJDQ8cgSvpC7r7hRmylDVBp7GkcaGpa7mfXXrS71e9v9V9iGZ_PFBv70EcUOgEPtnTHYPULfB2LMzTjvjYsOBJls1-lGA44bYjRgj9FO4-02pf5yEaUMxcBCg-ctSJ8FbbZfxCp0rNZp6__EENY5t7QU2cPqM8TXWrxLPI"
    }
  ],
  ingredientsToAvoid: [
    { name: "Salicylic Acid", reason: "Due to sensitivity" },
    { name: "Fragrance", reason: "Barrier optimization" }
  ],
  shopProducts: [
    {
      id: "prod-1",
      name: "Clarifying BHA Elixir",
      desc: "Specialized for hormonal acne and deep pore congestion. Neutralizes active inflammation while maintaining moisture barrier.",
      price: 42.00,
      matchScore: 98,
      keyIngredients: "2% Salicylic Acid, Green Tea, Zinc PCA",
      whyForYou: "Targeted for the persistent cystic bumps detected on your chin area.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBqpQ4uhuDli9wOmlj4vYOmCRdeMDX6LRxIV_neBi_J-_u3VOmzVdS21ROTBAdW6BKvXAVr8GSCiLoALYULMikheF5gUh_jN_5425ZgiX-NxCwNHFR2Qz5yc54thV_HYn82LGRLPYDePvefGxCHRtu9kxTE9lH6cZPT8Nd7-G5XphfyoTGWnQoZS5hXlimVv1fiUPIcz9Buurl4LGpr08FGSqxw0OjmIONQ47tp2plMcaRFto_ypIpIIkHPNmW6tZkqDEVhqAZyPhmC",
      category: "Serum"
    },
    {
      id: "prod-2",
      name: "Soft Gel Cleanser",
      desc: "Non-stripping amino acid base. Perfectly purifies without tightness.",
      price: 28.00,
      matchScore: 89,
      keyIngredients: "Ceramides, Rice Water, Aloe",
      whyForYou: "Balances the high sebum detected without damaging your sensitive barrier.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB-x2_jZLL79DAJA6iQAlRUJaCta6iqv9fLlEE8URWRY7IEr4A-VUbGpeyQ4OUBhTQCaVRfcSyQ1lpWuWOZB2Rkdg_X8KE-XnZY_2Bdr2wh-wY7tLNZNSYY0FPaSD3yaVVRDzTyL7KLHpsuTygB0jcwSWs3ejo8_RrRqz7FOcICb6AGkeyxWOifApQiA8PAXgG1YD9p6iaJu8gqDtIIxPnYlF2EPfNb4WW0e1sL2b4BKgqb8uZMexTVycAqcbvsQWuu-9TeFfk4GuvP",
      category: "Cleanser"
    },
    {
      id: "prod-3",
      name: "Barrier Repair Balm",
      desc: "Lightweight whipped texture. Imparts an airy, soothing sensation.",
      price: 36.00,
      matchScore: 82,
      keyIngredients: "Squalane, Niacinamide",
      whyForYou: "Calms the surface redness flagged in your T-zone analysis.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBL7duXhSI6t7WMY9slfXfSCaGKy_uD9Kt0Y5ARGs9AqF9Et3gZSVRHEhsHtJaq9cMcjU6danglIdnZj-uXZsURccULzj05QKJcoVCp_PRYyMR2if0_vYdHcA8dNjRjiqkaR9fbNJE1WOPplw5eaRfwMD8ckSoBezwV2cYRIDHNPf3DGYytx-RATrD8ZSV_u8sqcgxe3CYLpXotWniz0IHvIsLz-9MbGW0zsleCOL-Pv8Lz0TXlwGrSJjgYkGEZQxbqHoQdO8A_90of",
      category: "Moisturizer"
    },
    {
      id: "prod-4",
      name: "Daily Shield SPF 50",
      desc: "Invisible finish, oil-free broad spectrum protection.",
      price: 24.00,
      matchScore: 91,
      keyIngredients: "Hyaluronic Acid, Vitamin E",
      whyForYou: "Prevents post-acne marks (PIH) from darkening due to UV exposure.",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7cCMTon0rmxGbm521quvFNmWOHwxr6Wjq4idUhu0k80_5G2YCI9kFSqeoeuOOYzoBSNy9YZMG3lv-A_0TfWHJ-Q5MxIB4N9nztXWuewUmC-0oizgjRw_Tr6qEZ97sM2XtxBBnosXqXb05G9L9S7eBckDDPTcWkWxKR5wLpoLq2XJpHI3FwmZGiqmT8yzl1V0PHllM9R9Vb7RW6lR9sRutFsqIEQhs5fYy0iCQhRIewiIGy9LO87NZzV_j78mckjtTcjMuIzG2sePd",
      category: "Sunscreen"
    }
  ]
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "analysis" | "routine" | "shop">("home");
  const [analysisData, setAnalysisData] = useState<SkinAnalysisData>(initialAnalysisData);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [selectedAnalysisType, setSelectedAnalysisType] = useState("default");

  // Run the skin analysis via our local backend Express API
  const handleStartAnalysis = async (imgBase64: string, type: string = "default") => {
    setIsAnalyzing(true);
    setSelectedAnalysisType(type);

    try {
      const response = await fetch("/api/analyze-skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imgBase64,
          skinIssuesType: type
        })
      });

      const res = await response.json();
      if (res.success && res.data) {
        setAnalysisData(res.data);
      }
    } catch (err) {
      console.error("Analysis API failed, falling back to rich simulation", err);
    } finally {
      // Small simulated delay to give a gorgeous sci-fi loading feel
      setTimeout(() => {
        setIsAnalyzing(false);
        setActiveTab("analysis");
      }, 1500);
    }
  };

  // Header Avatar based on active screen to match clinical aesthetics precisely
  const getHeaderAvatar = () => {
    switch (activeTab) {
      case "home":
        return "https://lh3.googleusercontent.com/aida-public/AB6AXuBByYHigc2iXNskCDn6gA30oMjgF3x4AudjN13XgvE46oKtaG7r01sYxQxVuhGW_Kpkvt_scgecNOQUXmxXAz7i6n3fNJTuKKak_Z_M5j3q65JFmlmB2LPsJ0abWA1LrT-N3vULzxqpQ6Zr04zT7h4hmqanngg_qXt-btyb2qy58zN-xo9QSL8CE91EVWzQ1G09AmbtanqkjlTqisbJCVt0jJYw3V8_TqPEXZgd0-h9ALnTOKxSgCNVwTOSXTGu00o501WXeZj0U5a_";
      case "analysis":
        return "https://lh3.googleusercontent.com/aida-public/AB6AXuCtjKGtI8dm7dDHVWgV7C3rTsAF9kApg3Qq4BzJ2DEgG9v-OFT3rGT4oB7cVbmH0jna0ALnSM0zV0TtYOmzOWaOsVN3DFwj_Rdv2XV7V2QXbrECt1RJmBsOs5SQvqIC1ajrZpP8MVqIYKKZGNht4mvseMsLAqaEv-VxicDusJGLSCcLC8Fuh0D8tAPcAH6RANBgf7SlMiaTmQQQgRDdaVJ41VYht9cqVkWjrjBSqbnZDY9JM7GuLXvfVYP5sXqDTtodWRxfZEc2LLto";
      case "routine":
        return "https://lh3.googleusercontent.com/aida-public/AB6AXuD7THvMZoL5O-hY3icH9FihN-r420WCBsKNcYHzAVrC6E1LU3kigYKjVRwDZT--Plmwj91W6MK-YEhytO-ICz5rXKWOYbapTScgosf9CE-2wQHybUg7VDz1FuF56JELl_zEhqhuVbIW7U3jbJX0PUhChU_3LlhAfcGQsowO-JT3uZOYiW6xhAbaawVPGUlYr4ZUZcbG6IU1vbgOOtV9CR5CnjYatLLLO0zbyYWpEW1RY-HjN9WJg3LrN75LXF0DM9c9MVRxzDSCY9VO";
      case "shop":
        return "https://lh3.googleusercontent.com/aida-public/AB6AXuDIMOWIN9St0JQFPboCgijAj5k-Rnsl4VIjGI4UB1PSzMtMA5HGjiXvOKTnTPJIC929YX9CbAblNUhEtfaujg_2oAnumidVb2LQ1OaqvPVq6ueAVs06eUtg3pJMtvjbL4dIOmokbiWWM4TqtMni8HUx3Jg5JBeK1OIOHbPyB9gFjQvb6a3jHhPZ-o2VUudxZCDaNLDXW0u_uE7xac6iNjn18A1YXSUOIBDpXC18v9Bg7L4ek7-72iZsBOUQ0W6eSIFYJdbgEbEkdUp8";
    }
  };

  return (
    <div className="bg-brand-bg text-neutral-800 font-sans min-h-screen pb-32">
      {/* Top Header App Bar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-100 shadow-sm">
        <div className="flex justify-between items-center px-6 py-4 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-primary text-3xl font-light">face_6</span>
            <h1 className="font-display font-extrabold text-2xl tracking-tight text-brand-primary">GLOW_LAB</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Real-time Cart Indicator under Shop tab */}
            {activeTab === "shop" && (
              <div className="relative cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center w-10 h-10 bg-neutral-50 rounded-full border border-neutral-100 shadow-sm">
                <ShoppingCart className="w-5 h-5 text-neutral-700" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-primary text-white text-[10px] font-display font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow">
                    {cartCount}
                  </span>
                )}
              </div>
            )}

            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-brand-primary-light hover:opacity-85 transition-all cursor-pointer shadow-md">
              <img className="w-full h-full object-cover" src={getHeaderAvatar()} alt="Skincare avatar portrait" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Stage with transition animations */}
      <main className="max-w-7xl mx-auto px-6 py-8 relative">
        <AnimatePresence mode="wait">
          {isAnalyzing ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
            >
              <div className="relative flex items-center justify-center">
                <RefreshCw className="w-16 h-16 text-brand-primary animate-spin" />
                <Sparkles className="w-6 h-6 text-brand-secondary absolute animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="font-display font-bold text-2xl text-neutral-900">Analyzing Epidermal Markers...</h3>
                <p className="font-sans text-sm text-neutral-500 max-w-sm">
                  Our advanced neural network is evaluating lipids, pH levels, and inflammatory areas. Please hold still...
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              {activeTab === "home" && (
                <HomeView
                  onStartAnalysis={handleStartAnalysis}
                  isLoading={isAnalyzing}
                  selectedAnalysisType={selectedAnalysisType}
                />
              )}
              {activeTab === "analysis" && (
                <AnalysisView
                  data={analysisData}
                  onGoToRoutine={() => setActiveTab("routine")}
                  onRescan={() => setActiveTab("home")}
                />
              )}
              {activeTab === "routine" && (
                <RoutineView
                  data={analysisData}
                  onGoToAnalysis={() => setActiveTab("analysis")}
                />
              )}
              {activeTab === "shop" && (
                <ShopView
                  data={analysisData}
                  cartCount={cartCount}
                  onAddToCart={(count) => setCartCount((prev) => prev + count)}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent Bottom Nav Bar matching clinical aesthetics perfectly */}
      <nav className="fixed bottom-0 left-0 w-full z-50 bg-white/95 backdrop-blur-md border-t border-neutral-100 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] px-4 pb-6 pt-3 flex justify-around items-center">
        {/* Home */}
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all cursor-pointer ${
            activeTab === "home"
              ? "bg-brand-primary-light/40 text-brand-primary rounded-full px-5 py-2 scale-95 shadow-sm border border-brand-primary-light/25 font-bold"
              : "text-neutral-500 hover:text-brand-primary"
          }`}
        >
          <span className="material-symbols-outlined">home_spark</span>
          <span className="font-display font-bold text-[9px] uppercase tracking-wider mt-1">Home</span>
        </button>

        {/* Analysis */}
        <button
          onClick={() => setActiveTab("analysis")}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all cursor-pointer ${
            activeTab === "analysis"
              ? "bg-brand-primary-light/40 text-brand-primary rounded-full px-5 py-2 scale-95 shadow-sm border border-brand-primary-light/25 font-bold"
              : "text-neutral-500 hover:text-brand-primary"
          }`}
        >
          <span className="material-symbols-outlined">biotech</span>
          <span className="font-display font-bold text-[9px] uppercase tracking-wider mt-1">Analysis</span>
        </button>

        {/* Routine */}
        <button
          onClick={() => setActiveTab("routine")}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all cursor-pointer ${
            activeTab === "routine"
              ? "bg-brand-primary-light/40 text-brand-primary rounded-full px-5 py-2 scale-95 shadow-sm border border-brand-primary-light/25 font-bold"
              : "text-neutral-500 hover:text-brand-primary"
          }`}
        >
          <span className="material-symbols-outlined">schedule</span>
          <span className="font-display font-bold text-[9px] uppercase tracking-wider mt-1">Routine</span>
        </button>

        {/* Shop */}
        <button
          onClick={() => setActiveTab("shop")}
          className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all cursor-pointer ${
            activeTab === "shop"
              ? "bg-brand-primary-light/40 text-brand-primary rounded-full px-5 py-2 scale-95 shadow-sm border border-brand-primary-light/25 font-bold"
              : "text-neutral-500 hover:text-brand-primary"
          }`}
        >
          <span className="material-symbols-outlined">shopping_bag</span>
          <span className="font-display font-bold text-[9px] uppercase tracking-wider mt-1">Shop</span>
        </button>
      </nav>
    </div>
  );
}
