export interface PrimaryConcern {
  title: string;
  desc: string;
}

export interface Hotspot {
  id: string;
  title: string;
  top: number;
  left: number;
  color: "primary" | "secondary" | "error";
}

export interface MedicalInsight {
  id: string;
  title: string;
  desc: string;
  suggestion: string;
  icon: string;
}

export interface RoutineStep {
  step: string;
  title: string;
  desc: string;
  ingredient?: string;
  tags?: string[];
  suitability: number;
  icon: string;
  imageUrl: string;
}

export interface IngredientToAvoid {
  name: string;
  reason: string;
}

export interface ShopProduct {
  id: string;
  name: string;
  desc: string;
  price: number;
  matchScore: number;
  keyIngredients: string;
  whyForYou: string;
  imageUrl: string;
  category: string;
}

export interface SkinAnalysisData {
  clarityScore: number;
  skinScore: number;
  skinType: string;
  skinTypeDesc: string;
  badges: string[];
  acneSeverity: string;
  acneSeverityLevel: number;
  acneSeverityDesc: string;
  primaryConcerns: PrimaryConcern[];
  hotspots: Hotspot[];
  insights: MedicalInsight[];
  morningRoutine: RoutineStep[];
  eveningRoutine: RoutineStep[];
  ingredientsToAvoid: IngredientToAvoid[];
  shopProducts: ShopProduct[];
}
