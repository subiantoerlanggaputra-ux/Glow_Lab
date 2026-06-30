import React, { useState } from "react";
import { CheckCircle, SlidersHorizontal, ArrowUpDown, ShoppingBag, Sparkles, ShoppingCart } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SkinAnalysisData, ShopProduct } from "../types";

interface ShopViewProps {
  data: SkinAnalysisData;
  cartCount: number;
  onAddToCart: (count: number) => void;
}

export default function ShopView({ data, cartCount, onAddToCart }: ShopViewProps) {
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", "Serum", "Cleanser", "Moisturizer", "Sunscreen"];

  const handleBuyNow = (id: string) => {
    if (addedItems[id]) return;
    setAddedItems((prev) => ({ ...prev, [id]: true }));
    onAddToCart(1);
    
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleAddAll = () => {
    const unaddedCount = data.shopProducts.length;
    onAddToCart(unaddedCount);
    const newAdded: Record<string, boolean> = {};
    data.shopProducts.forEach((p) => {
      newAdded[p.id] = true;
    });
    setAddedItems(newAdded);

    setTimeout(() => {
      setAddedItems({});
    }, 2000);
  };

  const filteredProducts = selectedCategory === "All"
    ? data.shopProducts
    : data.shopProducts.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-10 animate-fade-in">
      
      {/* Header section */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="font-display font-bold text-xs text-brand-primary tracking-widest uppercase">
              AI RECOMMENDED CATALOG
            </span>
            <h2 className="font-display font-bold text-3xl text-neutral-900 leading-tight">Curated for Your Skin</h2>
            <p className="font-sans text-neutral-500 text-sm max-w-2xl leading-relaxed pt-1">
              Based on your recent analysis, we've identified <span className="font-semibold text-neutral-700">Cystic Acne</span> tendencies and <span className="font-semibold text-neutral-700">High Sebum</span> production. These selections focus on deep pore cleansing and anti-inflammatory care.
            </p>
          </div>

          <div className="flex gap-2">
            <span className="px-3 py-1.5 bg-brand-primary-light/45 text-brand-primary rounded-full font-display font-bold text-[9px] flex items-center gap-1.5 uppercase tracking-wider">
              <CheckCircle className="w-3 h-3" />
              CYSTIC ACNE
            </span>
            <span className="px-3 py-1.5 bg-brand-secondary-light/60 text-brand-secondary rounded-full font-display font-bold text-[9px] flex items-center gap-1.5 uppercase tracking-wider">
              <span className="material-symbols-outlined text-[10px] font-bold">water_drop</span>
              OILY T-ZONE
            </span>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full font-display font-semibold text-xs tracking-wide transition-all cursor-pointer whitespace-nowrap border ${
                selectedCategory === cat
                  ? "bg-brand-primary border-brand-primary text-white"
                  : "bg-white border-neutral-100 text-neutral-500 hover:text-brand-primary hover:border-brand-primary-light"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Product Cards */}
        {filteredProducts.map((p, idx) => {
          const isHero = idx === 0 && selectedCategory === "All"; // Match image 4 bento layout
          const isAdded = addedItems[p.id];

          return (
            <div
              key={p.id}
              className={`group bg-white rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.01)] border border-neutral-100 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-brand-primary-light ${
                isHero ? "lg:col-span-2 md:flex-row" : "flex-col"
              }`}
            >
              {/* Product Image Frame */}
              <div className={`relative overflow-hidden ${isHero ? "md:w-1/2 h-64 md:h-auto" : "h-52"}`}>
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  src={p.imageUrl}
                  alt={p.name}
                />
                <div className="absolute top-4 left-4 bg-brand-primary/95 text-white px-3 py-1 rounded-full font-display font-bold text-[9px] tracking-wider uppercase shadow-md">
                  MATCH SCORE: {p.matchScore}%
                </div>
              </div>

              {/* Product Content */}
              <div className={`p-6 flex flex-col justify-between ${isHero ? "md:w-1/2" : "flex-grow"}`}>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display font-bold text-xl text-neutral-900 mb-1 leading-tight">{p.name}</h3>
                    <p className="font-sans text-xs text-neutral-500 leading-relaxed">{p.desc}</p>
                  </div>

                  {/* Scientific Ingredients Breakdown */}
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-brand-primary text-base font-light pt-0.5">science</span>
                      <div>
                        <p className="font-display font-bold text-[9px] text-brand-primary uppercase tracking-wider">KEY INGREDIENTS</p>
                        <p className="text-xs text-neutral-700 font-sans leading-normal">{p.keyIngredients}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-brand-secondary text-base font-light pt-0.5">psychology</span>
                      <div>
                        <p className="font-display font-bold text-[9px] text-brand-secondary uppercase tracking-wider">WHY FOR YOU</p>
                        <p className="text-xs text-neutral-700 font-sans leading-relaxed">{p.whyForYou}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pricing & Buy Controls */}
                <div className="mt-6 flex items-center justify-between border-t border-neutral-50 pt-4">
                  <span className="text-xl font-display font-bold text-brand-primary">${p.price.toFixed(2)}</span>
                  
                  <button
                    onClick={() => handleBuyNow(p.id)}
                    className={`px-5 py-2.5 rounded-lg font-display font-semibold text-xs tracking-wider uppercase transition-all duration-300 active:scale-95 cursor-pointer ${
                      isAdded
                        ? "bg-brand-secondary text-white"
                        : "bg-brand-primary hover:bg-brand-primary/95 text-white"
                    }`}
                  >
                    {isAdded ? "Added ✓" : "Buy Now"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Skin Improvement graphic/banner */}
        <div className="lg:col-span-3 bg-brand-primary-light/10 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6 border border-brand-primary-light/25">
          <div className="sm:w-1/3 flex justify-center">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle className="text-brand-primary/10" cx="56" cy="56" r="48" fill="transparent" stroke="currentColor" strokeWidth="6" />
                <circle className="text-brand-primary transition-all duration-1000 ease-out" cx="56" cy="56" r="48" fill="transparent" stroke="currentColor" strokeDasharray="301.6" strokeDashoffset="90" strokeWidth="6" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-display font-bold text-brand-primary">70%</span>
                <span className="text-[8px] font-display font-bold text-neutral-400 uppercase tracking-wider">Potential</span>
              </div>
            </div>
          </div>

          <div className="sm:w-2/3 text-center sm:text-left space-y-4">
            <div className="space-y-1">
              <h4 className="font-display font-bold text-lg text-brand-primary">Expected Results in 14 Days</h4>
              <p className="font-sans text-xs text-neutral-500 leading-relaxed">
                Users with your specific skin profile saw a 70% reduction in cystic inflammation when using this curated trio of products consistently.
              </p>
            </div>
            
            <button
              onClick={handleAddAll}
              className="w-full sm:w-auto font-display font-bold text-xs text-white bg-brand-primary hover:bg-brand-primary/95 px-6 py-3 rounded-full hover:shadow transition-all active:scale-95 cursor-pointer uppercase tracking-wider"
            >
              Add Complete Routine to Cart
            </button>
          </div>
        </div>

      </div>

      {/* Filter Floating Buttons matching Screen 4 */}
      <div className="fixed bottom-24 right-6 flex flex-col gap-3 z-40">
        <button
          onClick={() => alert("Filtering items by matching clinical scores...")}
          className="w-12 h-12 bg-white shadow-lg rounded-full flex items-center justify-center text-brand-primary border border-neutral-100 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        <button
          onClick={() => alert("Sorting recommended products by suitabilities...")}
          className="w-12 h-12 bg-white shadow-lg rounded-full flex items-center justify-center text-brand-primary border border-neutral-100 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
