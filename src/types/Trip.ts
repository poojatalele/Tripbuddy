// Trip data model types for the Travel Buddy app

// Represents a single expense item within a trip
export type Expense = {
  id: string;
  description: string;
  category: string; // Food, Travel, Stay, Other
  amount: number;
};

// Represents a day's itinerary with activities
export type ItineraryDay = {
  date: string; // ISO date string (YYYY-MM-DD)
  activities: string[];
};

// Main Trip data model
export type Trip = {
  id: string;
  name: string;
  startDate: string; // ISO string
  endDate: string;   // ISO string
  itinerary: ItineraryDay[];
  expenses: Expense[];
  images: string[]; // Image URIs from ImagePicker
};

// Navigation param types for type-safe navigation
export type RootStackParamList = {
  TripList: undefined;
  CreateTrip: undefined;
  TripSummary: { tripId: string };
  ItineraryPlanner: { tripId: string };
  ExpenseTracker: { tripId: string };
  TripGallery: { tripId: string };
  WebView: { url: string; title: string };
};
