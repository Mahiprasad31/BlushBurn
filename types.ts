
export interface UserProfile {
  age: number;
  gender: string;
  weight: number;
  height: number;
  fitnessGoal: string;
  activityLevel: string;
  budgetLevel: 'Very Tight' | 'Moderate' | 'Flexible';
  dietaryPreference: string;
  culturalBackground: string;
  equipmentAvailable: string[];
  medicalConditions: string;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  notes: string;
  videoUrl: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface Meal {
  name: string;
  description: string;
  ingredients: string[];
  calories: number;
  protein: string;
  estCost: string;
}

export interface DietDay {
  day: string;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snacks: Meal;
  };
}

export interface FitnessPlan {
  workoutPlan: WorkoutDay[];
  dietPlan: DietDay[];
  generalAdvice: string;
  budgetTips: string[];
}

export interface UserProgress {
  // Key format: "dayIndex-category-itemId"
  // e.g., "0-workout-Pushups", "1-diet-breakfast"
  completedItems: string[];
}
