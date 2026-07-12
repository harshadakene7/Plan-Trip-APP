export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  role: 'user' | 'admin';
}

export interface Activity {
  title: string;
  description: string;
  cost: number;
  location: string;
  time: string;
}

export interface Hotel {
  name: string;
  rating: number;
  pricePerNight: number;
  amenities: string[];
  location: string;
  description: string;
  bookingUrl: string;
}

export interface DayItinerary {
  dayNumber: number;
  theme: string;
  activities: {
    breakfast: Activity;
    morning: Activity;
    lunch: Activity;
    afternoon: Activity;
    evening: Activity;
    dinner: Activity;
  };
  hotelRecommendation: Hotel;
  estimatedCost: number;
}

export interface BudgetBreakdown {
  accommodation: number;
  food: number;
  transportation: number;
  activities: number;
  shopping: number;
  miscellaneous: number;
  total: number;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  rainChance: number;
  packingAdvice: string;
  forecast: { day: string; temp: number; condition: string }[];
}

export interface Itinerary {
  summary: string;
  bestTimeToVisit: string;
  travelTips: string[];
  safetyTips: string[];
  packingSuggestions: string[];
  emergencyNumbers: {
    police: string;
    medical: string;
    embassy: string;
  };
  days: DayItinerary[];
}

export interface Trip {
  id: string;
  userId: string;
  destination: string;
  country: string;
  startDate: string;
  endDate: string;
  budgetLimit: number;
  currency: string;
  days: number;
  travelers: number;
  travelStyle: string;
  interests: string[];
  transportation: string;
  hotelType: string;
  notes: string;
  createdAt: string;
  itinerary: Itinerary;
  weather: WeatherData;
  budgetBreakdown: BudgetBreakdown;
  isBookmarked?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface Review {
  id: string;
  tripId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalTrips: number;
  totalApiCalls: number;
  feedbackCount: number;
  tripsByStyle: { style: string; count: number }[];
  tripsByDestination: { destination: string; count: number }[];
}
