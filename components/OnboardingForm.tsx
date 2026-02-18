import React, { useState } from 'react';
import { UserProfile } from '../types';

interface Props {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
}

const OnboardingForm: React.FC<Props> = ({ onSubmit, isLoading }) => {
  const [step, setStep] = useState(1);
  // We use "any" for the initial state parts that might be empty strings during editing
  const [profile, setProfile] = useState<any>({
    age: 20,
    gender: 'Other',
    weight: 70,
    height: 175,
    fitnessGoal: 'Muscle Gain',
    activityLevel: 'Moderate',
    budgetLevel: 'Moderate',
    dietaryPreference: 'No Preference',
    culturalBackground: 'Global',
    equipmentAvailable: ['None (Bodyweight Only)'],
    medicalConditions: ''
  });

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Improved numeric handling: if the value is empty, don't force it to 0
    if (name === 'age' || name === 'weight' || name === 'height') {
      setProfile((prev: any) => ({
        ...prev,
        [name]: value === '' ? '' : Number(value)
      }));
    } else {
      setProfile((prev: any) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleEquipmentToggle = (item: string) => {
    setProfile((prev: any) => {
      const current = prev.equipmentAvailable;
      if (current.includes(item)) {
        return { ...prev, equipmentAvailable: current.filter((i: string) => i !== item) };
      } else {
        return { ...prev, equipmentAvailable: [...current, item] };
      }
    });
  };

  const handleSubmit = () => {
    // Sanitize state back to strictly matching UserProfile type
    const finalProfile: UserProfile = {
      ...profile,
      age: Number(profile.age) || 20,
      weight: Number(profile.weight) || 70,
      height: Number(profile.height) || 175,
    };
    onSubmit(finalProfile);
  };

  const equipmentOptions = [
    'None (Bodyweight Only)', 'Dumbbells', 'Resistance Bands', 'Full Gym Access', 'Pull-up Bar'
  ];

  const inputClasses = "w-full border-gray-300 border rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-300 focus:border-pink-400 outline-none transition-all bg-white text-gray-900 font-medium";

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 relative z-10">
      <div className="bg-white rounded-3xl shadow-xl shadow-pink-100/50 p-8 border border-pink-100">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-pink-500">Step {step} of 3</span>
            <div className="flex gap-1">
              {[1, 2, 3].map(s => (
                <div key={s} className={`h-1.5 w-8 rounded-full transition-all duration-300 ${s <= step ? 'bg-pink-400' : 'bg-pink-100'}`} />
              ))}
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            {step === 1 && "Basic Info"}
            {step === 2 && "Vibe Check: Goals"}
            {step === 3 && "Equipment & Health"}
          </h2>
          <p className="text-gray-500 mt-1">Tell BlushBurn how to help you glow up.</p>
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Age</label>
                <input 
                  type="number" 
                  name="age" 
                  value={profile.age} 
                  onChange={handleChange} 
                  className={inputClasses} 
                  placeholder="e.g. 20"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Gender</label>
                <select name="gender" value={profile.gender} onChange={handleChange} className={inputClasses}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Weight (kg)</label>
                <input 
                  type="number" 
                  name="weight" 
                  value={profile.weight} 
                  onChange={handleChange} 
                  className={inputClasses} 
                  placeholder="e.g. 70"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Height (cm)</label>
                <input 
                  type="number" 
                  name="height" 
                  value={profile.height} 
                  onChange={handleChange} 
                  className={inputClasses} 
                  placeholder="e.g. 175"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Cultural Food Style</label>
              <input type="text" name="culturalBackground" value={profile.culturalBackground} onChange={handleChange} placeholder="e.g. Indian, Mediterranean, East Asian..." className={inputClasses} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Primary Goal</label>
              <select name="fitnessGoal" value={profile.fitnessGoal} onChange={handleChange} className={inputClasses}>
                <option value="Fat Loss">Fat Loss</option>
                <option value="Muscle Gain">Muscle Gain</option>
                <option value="Glow & Toning">Glow & Toning</option>
                <option value="Flexibility">Flexibility</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Diet Style</label>
              <select name="dietaryPreference" value={profile.dietaryPreference} onChange={handleChange} className={inputClasses}>
                <option value="No Preference">No Preference</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="High Protein">High Protein</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Budget Flexibility</label>
              <div className="grid grid-cols-3 gap-2">
                {['Very Tight', 'Moderate', 'Flexible'].map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setProfile((p: any) => ({ ...p, budgetLevel: lvl as any }))}
                    className={`py-3 px-2 rounded-xl text-sm font-medium border transition-all ${profile.budgetLevel === lvl ? 'bg-pink-400 border-pink-500 text-white shadow-md' : 'border-gray-300 text-gray-600 hover:border-pink-300 bg-white'}`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Access to Equipment</label>
              <div className="flex flex-wrap gap-2">
                {equipmentOptions.map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleEquipmentToggle(opt)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${profile.equipmentAvailable.includes(opt) ? 'bg-pink-400 text-white border-pink-400 shadow-sm' : 'bg-white text-gray-600 border-gray-300 hover:border-pink-200'}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Medical Notes</label>
              <textarea name="medicalConditions" value={profile.medicalConditions} onChange={handleChange} placeholder="Any injuries or dietary restrictions we should know?" className={`${inputClasses} h-24 font-normal`} />
            </div>
          </div>
        )}

        <div className="mt-10 flex gap-4">
          {step > 1 && (
            <button onClick={prevStep} className="flex-1 py-4 px-6 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-pink-50 transition-all">
              Back
            </button>
          )}
          {step < 3 ? (
            <button onClick={nextStep} className="flex-1 py-4 px-6 bg-pink-400 text-white font-bold rounded-2xl hover:bg-pink-500 transition-all shadow-lg shadow-pink-200">
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className={`flex-1 py-4 px-6 bg-gray-900 text-white font-bold rounded-2xl transition-all shadow-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black active:scale-[0.98]'}`}
            >
              {isLoading ? 'Crafting Routine...' : 'Burn & Glow'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingForm;