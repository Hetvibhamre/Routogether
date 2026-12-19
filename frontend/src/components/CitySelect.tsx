import React from 'react';
import { MapPin } from 'lucide-react';

export const INDIAN_CITIES = [
  'Ahmedabad', 'Bengaluru', 'Bhopal', 'Bhubaneswar', 'Chennai', 
  'Delhi', 'Goa', 'Guwahati', 'Hyderabad', 'Indore', 
  'Jaipur', 'Kochi', 'Kolkata', 'Lucknow', 'Mumbai', 
  'Nagpur', 'Patna', 'Pune', 'Surat', 'Varanasi'
];

interface CitySelectProps {
  label: string;
  value: string;
  onChange: (city: string) => void;
  excludeCity?: string;
  placeholder?: string;
  required?: boolean;
}

export const CitySelect: React.FC<CitySelectProps> = ({
  label,
  value,
  onChange,
  excludeCity,
  placeholder = 'Select city',
  required = false
}) => {
  const filteredCities = excludeCity
    ? INDIAN_CITIES.filter((c) => c.toLowerCase() !== excludeCity.toLowerCase())
    : INDIAN_CITIES;

  return (
    <div className="w-full">
      <label className="block text-xs font-semibold text-brand-charcoal dark:text-slate-300 uppercase tracking-wider mb-1.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <MapPin className="w-4 h-4 text-brand-teal" />
        </div>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="w-full pl-9 pr-8 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-brand-midnight dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-saffron focus:border-transparent transition shadow-sm appearance-none cursor-pointer"
        >
          <option value="">{placeholder}</option>
          {filteredCities.map((city) => (
            <option key={city} value={city} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
              {city}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>
    </div>
  );
};
