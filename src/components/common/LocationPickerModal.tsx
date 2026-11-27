import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MapPin, Navigation, X, RefreshCw, Check, Globe, ChevronDown, Search } from 'lucide-react';
import { useLocationStore } from '../../stores/useLocationStore.js';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface CityItem {
  city: string;
  country: string;
  state?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export const COMPREHENSIVE_CITIES: CityItem[] = [
  // ==========================================
  // INDIA (Major Cities across all States)
  // ==========================================
  { city: 'Delhi', country: 'India', state: 'Delhi', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata' },
  { city: 'Mumbai', country: 'India', state: 'Maharashtra', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata' },
  { city: 'Patna', country: 'India', state: 'Bihar', latitude: 25.5941, longitude: 85.1376, timezone: 'Asia/Kolkata' },
  { city: 'Gaya', country: 'India', state: 'Bihar', latitude: 24.7955, longitude: 85.0002, timezone: 'Asia/Kolkata' },
  { city: 'Muzaffarpur', country: 'India', state: 'Bihar', latitude: 26.1209, longitude: 85.3647, timezone: 'Asia/Kolkata' },
  { city: 'Bhagalpur', country: 'India', state: 'Bihar', latitude: 25.2425, longitude: 86.9842, timezone: 'Asia/Kolkata' },
  { city: 'Darbhanga', country: 'India', state: 'Bihar', latitude: 26.1542, longitude: 85.8918, timezone: 'Asia/Kolkata' },
  { city: 'Purnia', country: 'India', state: 'Bihar', latitude: 25.7771, longitude: 87.4753, timezone: 'Asia/Kolkata' },
  { city: 'Bihar Sharif', country: 'India', state: 'Bihar', latitude: 25.1982, longitude: 85.5149, timezone: 'Asia/Kolkata' },
  { city: 'Kolkata', country: 'India', state: 'West Bengal', latitude: 22.5726, longitude: 88.3639, timezone: 'Asia/Kolkata' },
  { city: 'Howrah', country: 'India', state: 'West Bengal', latitude: 22.5958, longitude: 88.2636, timezone: 'Asia/Kolkata' },
  { city: 'Asansol', country: 'India', state: 'West Bengal', latitude: 23.6739, longitude: 86.9524, timezone: 'Asia/Kolkata' },
  { city: 'Hyderabad', country: 'India', state: 'Telangana', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' },
  { city: 'Warangal', country: 'India', state: 'Telangana', latitude: 17.9689, longitude: 79.5941, timezone: 'Asia/Kolkata' },
  { city: 'Bengaluru', country: 'India', state: 'Karnataka', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata' },
  { city: 'Mysuru', country: 'India', state: 'Karnataka', latitude: 12.2958, longitude: 76.6394, timezone: 'Asia/Kolkata' },
  { city: 'Mangaluru', country: 'India', state: 'Karnataka', latitude: 12.9141, longitude: 74.856, timezone: 'Asia/Kolkata' },
  { city: 'Hubballi', country: 'India', state: 'Karnataka', latitude: 15.3647, longitude: 75.124, timezone: 'Asia/Kolkata' },
  { city: 'Chennai', country: 'India', state: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata' },
  { city: 'Madurai', country: 'India', state: 'Tamil Nadu', latitude: 9.9252, longitude: 78.1198, timezone: 'Asia/Kolkata' },
  { city: 'Coimbatore', country: 'India', state: 'Tamil Nadu', latitude: 11.0168, longitude: 76.9558, timezone: 'Asia/Kolkata' },
  { city: 'Lucknow', country: 'India', state: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462, timezone: 'Asia/Kolkata' },
  { city: 'Kanpur', country: 'India', state: 'Uttar Pradesh', latitude: 26.4499, longitude: 80.3319, timezone: 'Asia/Kolkata' },
  { city: 'Agra', country: 'India', state: 'Uttar Pradesh', latitude: 27.1767, longitude: 78.0081, timezone: 'Asia/Kolkata' },
  { city: 'Varanasi', country: 'India', state: 'Uttar Pradesh', latitude: 25.3176, longitude: 82.9739, timezone: 'Asia/Kolkata' },
  { city: 'Bareilly', country: 'India', state: 'Uttar Pradesh', latitude: 28.367, longitude: 79.4304, timezone: 'Asia/Kolkata' },
  { city: 'Aligarh', country: 'India', state: 'Uttar Pradesh', latitude: 27.8974, longitude: 78.088, timezone: 'Asia/Kolkata' },
  { city: 'Meerut', country: 'India', state: 'Uttar Pradesh', latitude: 28.9845, longitude: 77.7064, timezone: 'Asia/Kolkata' },
  { city: 'Gorakhpur', country: 'India', state: 'Uttar Pradesh', latitude: 26.7606, longitude: 83.3732, timezone: 'Asia/Kolkata' },
  { city: 'Prayagraj (Allahabad)', country: 'India', state: 'Uttar Pradesh', latitude: 25.4358, longitude: 81.8463, timezone: 'Asia/Kolkata' },
  { city: 'Moradabad', country: 'India', state: 'Uttar Pradesh', latitude: 28.8356, longitude: 78.7747, timezone: 'Asia/Kolkata' },
  { city: 'Saharanpur', country: 'India', state: 'Uttar Pradesh', latitude: 29.964, longitude: 77.546, timezone: 'Asia/Kolkata' },
  { city: 'Firozabad', country: 'India', state: 'Uttar Pradesh', latitude: 27.1591, longitude: 78.3957, timezone: 'Asia/Kolkata' },
  { city: 'Jhansi', country: 'India', state: 'Uttar Pradesh', latitude: 25.4484, longitude: 78.5685, timezone: 'Asia/Kolkata' },
  { city: 'Ahmedabad', country: 'India', state: 'Gujarat', latitude: 23.0225, longitude: 72.5714, timezone: 'Asia/Kolkata' },
  { city: 'Surat', country: 'India', state: 'Gujarat', latitude: 21.1702, longitude: 72.8311, timezone: 'Asia/Kolkata' },
  { city: 'Vadodara', country: 'India', state: 'Gujarat', latitude: 22.3072, longitude: 73.1812, timezone: 'Asia/Kolkata' },
  { city: 'Rajkot', country: 'India', state: 'Gujarat', latitude: 22.3039, longitude: 70.8022, timezone: 'Asia/Kolkata' },
  { city: 'Srinagar', country: 'India', state: 'Jammu and Kashmir', latitude: 34.0837, longitude: 74.7973, timezone: 'Asia/Kolkata' },
  { city: 'Jammu', country: 'India', state: 'Jammu and Kashmir', latitude: 32.7266, longitude: 74.857, timezone: 'Asia/Kolkata' },
  { city: 'Anantnag', country: 'India', state: 'Jammu and Kashmir', latitude: 33.7311, longitude: 75.1524, timezone: 'Asia/Kolkata' },
  { city: 'Dehradun', country: 'India', state: 'Uttarakhand', latitude: 30.3165, longitude: 78.0322, timezone: 'Asia/Kolkata' },
  { city: 'Haridwar', country: 'India', state: 'Uttarakhand', latitude: 29.9457, longitude: 78.1642, timezone: 'Asia/Kolkata' },
  { city: 'Roorkee', country: 'India', state: 'Uttarakhand', latitude: 29.8543, longitude: 77.888, timezone: 'Asia/Kolkata' },
  { city: 'Bhopal', country: 'India', state: 'Madhya Pradesh', latitude: 23.2599, longitude: 77.4126, timezone: 'Asia/Kolkata' },
  { city: 'Indore', country: 'India', state: 'Madhya Pradesh', latitude: 22.7196, longitude: 75.8577, timezone: 'Asia/Kolkata' },
  { city: 'Gwalior', country: 'India', state: 'Madhya Pradesh', latitude: 26.2183, longitude: 78.1828, timezone: 'Asia/Kolkata' },
  { city: 'Jabalpur', country: 'India', state: 'Madhya Pradesh', latitude: 23.1815, longitude: 79.9864, timezone: 'Asia/Kolkata' },
  { city: 'Jaipur', country: 'India', state: 'Rajasthan', latitude: 26.9124, longitude: 75.7873, timezone: 'Asia/Kolkata' },
  { city: 'Ajmer', country: 'India', state: 'Rajasthan', latitude: 26.4499, longitude: 74.6399, timezone: 'Asia/Kolkata' },
  { city: 'Jodhpur', country: 'India', state: 'Rajasthan', latitude: 26.2389, longitude: 73.0243, timezone: 'Asia/Kolkata' },
  { city: 'Kota', country: 'India', state: 'Rajasthan', latitude: 25.2138, longitude: 75.8648, timezone: 'Asia/Kolkata' },
  { city: 'Chandigarh', country: 'India', state: 'Punjab / Haryana', latitude: 30.7333, longitude: 76.7794, timezone: 'Asia/Kolkata' },
  { city: 'Ludhiana', country: 'India', state: 'Punjab', latitude: 30.901, longitude: 75.8573, timezone: 'Asia/Kolkata' },
  { city: 'Amritsar', country: 'India', state: 'Punjab', latitude: 31.634, longitude: 74.8723, timezone: 'Asia/Kolkata' },
  { city: 'Ranchi', country: 'India', state: 'Jharkhand', latitude: 23.3441, longitude: 85.3096, timezone: 'Asia/Kolkata' },
  { city: 'Jamshedpur', country: 'India', state: 'Jharkhand', latitude: 22.8046, longitude: 86.2029, timezone: 'Asia/Kolkata' },
  { city: 'Dhanbad', country: 'India', state: 'Jharkhand', latitude: 23.7957, longitude: 86.4304, timezone: 'Asia/Kolkata' },
  { city: 'Raipur', country: 'India', state: 'Chhattisgarh', latitude: 21.2514, longitude: 81.6296, timezone: 'Asia/Kolkata' },
  { city: 'Bilaspur', country: 'India', state: 'Chhattisgarh', latitude: 22.0797, longitude: 82.1409, timezone: 'Asia/Kolkata' },
  { city: 'Pune', country: 'India', state: 'Maharashtra', latitude: 18.5204, longitude: 73.8567, timezone: 'Asia/Kolkata' },
  { city: 'Nagpur', country: 'India', state: 'Maharashtra', latitude: 21.1458, longitude: 79.0882, timezone: 'Asia/Kolkata' },
  { city: 'Aurangabad (Chhatrapati Sambhajinagar)', country: 'India', state: 'Maharashtra', latitude: 19.8762, longitude: 75.3433, timezone: 'Asia/Kolkata' },
  { city: 'Malegaon', country: 'India', state: 'Maharashtra', latitude: 20.5539, longitude: 74.5288, timezone: 'Asia/Kolkata' },
  { city: 'Nashik', country: 'India', state: 'Maharashtra', latitude: 19.9975, longitude: 73.7898, timezone: 'Asia/Kolkata' },
  { city: 'Guwahati', country: 'India', state: 'Assam', latitude: 26.1445, longitude: 91.7362, timezone: 'Asia/Kolkata' },
  { city: 'Thiruvananthapuram', country: 'India', state: 'Kerala', latitude: 8.5241, longitude: 76.9366, timezone: 'Asia/Kolkata' },
  { city: 'Kozhikode (Calicut)', country: 'India', state: 'Kerala', latitude: 11.2588, longitude: 75.7804, timezone: 'Asia/Kolkata' },
  { city: 'Kochi', country: 'India', state: 'Kerala', latitude: 9.9312, longitude: 76.2673, timezone: 'Asia/Kolkata' },
  { city: 'Bhubaneswar', country: 'India', state: 'Odisha', latitude: 20.2961, longitude: 85.8245, timezone: 'Asia/Kolkata' },
  { city: 'Cuttack', country: 'India', state: 'Odisha', latitude: 20.4625, longitude: 85.8828, timezone: 'Asia/Kolkata' },
  { city: 'Panaji', country: 'India', state: 'Goa', latitude: 15.4909, longitude: 73.8278, timezone: 'Asia/Kolkata' },

  // ==========================================
  // SAUDI ARABIA
  // ==========================================
  { city: 'Makkah', country: 'Saudi Arabia', state: 'Makkah Province', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh' },
  { city: 'Madinah', country: 'Saudi Arabia', state: 'Madinah Province', latitude: 24.4672, longitude: 39.6111, timezone: 'Asia/Riyadh' },
  { city: 'Riyadh', country: 'Saudi Arabia', state: 'Riyadh Province', latitude: 24.7136, longitude: 46.6753, timezone: 'Asia/Riyadh' },
  { city: 'Jeddah', country: 'Saudi Arabia', state: 'Makkah Province', latitude: 21.4858, longitude: 39.1925, timezone: 'Asia/Riyadh' },
  { city: 'Dammam', country: 'Saudi Arabia', state: 'Eastern Province', latitude: 26.4207, longitude: 50.0888, timezone: 'Asia/Riyadh' },
  { city: 'Taif', country: 'Saudi Arabia', state: 'Makkah Province', latitude: 21.2854, longitude: 40.4222, timezone: 'Asia/Riyadh' },
  { city: 'Tabuk', country: 'Saudi Arabia', state: 'Tabuk Province', latitude: 28.3835, longitude: 36.5662, timezone: 'Asia/Riyadh' },
  { city: 'Khobar', country: 'Saudi Arabia', state: 'Eastern Province', latitude: 26.2172, longitude: 50.1971, timezone: 'Asia/Riyadh' },
  { city: 'Abha', country: 'Saudi Arabia', state: 'Asir Province', latitude: 18.2164, longitude: 42.5053, timezone: 'Asia/Riyadh' },
  { city: 'Buraidah', country: 'Saudi Arabia', state: 'Al-Qassim', latitude: 26.326, longitude: 43.975, timezone: 'Asia/Riyadh' },
  { city: 'Yanbu', country: 'Saudi Arabia', state: 'Madinah Province', latitude: 24.0891, longitude: 38.0637, timezone: 'Asia/Riyadh' },

  // ==========================================
  // PAKISTAN
  // ==========================================
  { city: 'Karachi', country: 'Pakistan', state: 'Sindh', latitude: 24.8607, longitude: 67.0011, timezone: 'Asia/Karachi' },
  { city: 'Lahore', country: 'Pakistan', state: 'Punjab', latitude: 31.5497, longitude: 74.3436, timezone: 'Asia/Karachi' },
  { city: 'Islamabad', country: 'Pakistan', state: 'ICT', latitude: 33.6844, longitude: 73.0479, timezone: 'Asia/Karachi' },
  { city: 'Rawalpindi', country: 'Pakistan', state: 'Punjab', latitude: 33.5651, longitude: 73.0169, timezone: 'Asia/Karachi' },
  { city: 'Faisalabad', country: 'Pakistan', state: 'Punjab', latitude: 31.4504, longitude: 73.135, timezone: 'Asia/Karachi' },
  { city: 'Multan', country: 'Pakistan', state: 'Punjab', latitude: 30.1575, longitude: 71.5249, timezone: 'Asia/Karachi' },
  { city: 'Peshawar', country: 'Pakistan', state: 'Khyber Pakhtunkhwa', latitude: 34.0151, longitude: 71.5249, timezone: 'Asia/Karachi' },
  { city: 'Quetta', country: 'Pakistan', state: 'Balochistan', latitude: 30.1798, longitude: 66.975, timezone: 'Asia/Karachi' },
  { city: 'Sialkot', country: 'Pakistan', state: 'Punjab', latitude: 32.4945, longitude: 74.5229, timezone: 'Asia/Karachi' },
  { city: 'Gujranwala', country: 'Pakistan', state: 'Punjab', latitude: 32.1877, longitude: 74.1945, timezone: 'Asia/Karachi' },
  { city: 'Hyderabad', country: 'Pakistan', state: 'Sindh', latitude: 25.396, longitude: 68.3578, timezone: 'Asia/Karachi' },
  { city: 'Bahawalpur', country: 'Pakistan', state: 'Punjab', latitude: 29.3956, longitude: 71.6836, timezone: 'Asia/Karachi' },

  // ==========================================
  // UNITED ARAB EMIRATES
  // ==========================================
  { city: 'Dubai', country: 'United Arab Emirates', state: 'Dubai', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
  { city: 'Abu Dhabi', country: 'United Arab Emirates', state: 'Abu Dhabi', latitude: 24.4539, longitude: 54.3773, timezone: 'Asia/Dubai' },
  { city: 'Sharjah', country: 'United Arab Emirates', state: 'Sharjah', latitude: 25.3463, longitude: 55.4209, timezone: 'Asia/Dubai' },
  { city: 'Ajman', country: 'United Arab Emirates', state: 'Ajman', latitude: 25.4052, longitude: 55.5136, timezone: 'Asia/Dubai' },
  { city: 'Ras Al Khaimah', country: 'United Arab Emirates', state: 'Ras Al Khaimah', latitude: 25.7895, longitude: 55.9432, timezone: 'Asia/Dubai' },
  { city: 'Al Ain', country: 'United Arab Emirates', state: 'Abu Dhabi', latitude: 24.2075, longitude: 55.7447, timezone: 'Asia/Dubai' },
  { city: 'Fujairah', country: 'United Arab Emirates', state: 'Fujairah', latitude: 25.1288, longitude: 56.3265, timezone: 'Asia/Dubai' },

  // ==========================================
  // UNITED KINGDOM
  // ==========================================
  { city: 'London', country: 'United Kingdom', state: 'England', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London' },
  { city: 'Birmingham', country: 'United Kingdom', state: 'England', latitude: 52.4862, longitude: -1.8904, timezone: 'Europe/London' },
  { city: 'Manchester', country: 'United Kingdom', state: 'England', latitude: 53.4808, longitude: -2.2426, timezone: 'Europe/London' },
  { city: 'Leeds', country: 'United Kingdom', state: 'England', latitude: 53.8008, longitude: -1.5491, timezone: 'Europe/London' },
  { city: 'Glasgow', country: 'United Kingdom', state: 'Scotland', latitude: 55.8642, longitude: -4.2518, timezone: 'Europe/London' },
  { city: 'Bradford', country: 'United Kingdom', state: 'England', latitude: 53.796, longitude: -1.7594, timezone: 'Europe/London' },
  { city: 'Leicester', country: 'United Kingdom', state: 'England', latitude: 52.6369, longitude: -1.1398, timezone: 'Europe/London' },
  { city: 'Sheffield', country: 'United Kingdom', state: 'England', latitude: 53.3811, longitude: -1.4701, timezone: 'Europe/London' },

  // ==========================================
  // UNITED STATES
  // ==========================================
  { city: 'New York', country: 'United States', state: 'New York', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
  { city: 'Chicago', country: 'United States', state: 'Illinois', latitude: 41.8781, longitude: -87.6298, timezone: 'America/Chicago' },
  { city: 'Los Angeles', country: 'United States', state: 'California', latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles' },
  { city: 'Houston', country: 'United States', state: 'Texas', latitude: 29.7604, longitude: -95.3698, timezone: 'America/Chicago' },
  { city: 'Dallas', country: 'United States', state: 'Texas', latitude: 32.7767, longitude: -96.797, timezone: 'America/Chicago' },
  { city: 'Philadelphia', country: 'United States', state: 'Pennsylvania', latitude: 39.9526, longitude: -75.1652, timezone: 'America/New_York' },
  { city: 'Washington D.C.', country: 'United States', state: 'DC', latitude: 38.9072, longitude: -77.0369, timezone: 'America/New_York' },
  { city: 'Atlanta', country: 'United States', state: 'Georgia', latitude: 33.749, longitude: -84.388, timezone: 'America/New_York' },
  { city: 'Detroit', country: 'United States', state: 'Michigan', latitude: 42.3314, longitude: -83.0458, timezone: 'America/Detroit' },
  { city: 'San Francisco', country: 'United States', state: 'California', latitude: 37.7749, longitude: -122.4194, timezone: 'America/Los_Angeles' },

  // ==========================================
  // CANADA
  // ==========================================
  { city: 'Toronto', country: 'Canada', state: 'Ontario', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto' },
  { city: 'Montreal', country: 'Canada', state: 'Quebec', latitude: 45.5017, longitude: -73.5673, timezone: 'America/Toronto' },
  { city: 'Vancouver', country: 'Canada', state: 'British Columbia', latitude: 49.2827, longitude: -123.1207, timezone: 'America/Vancouver' },
  { city: 'Calgary', country: 'Canada', state: 'Alberta', latitude: 51.0447, longitude: -114.0719, timezone: 'America/Edmonton' },
  { city: 'Ottawa', country: 'Canada', state: 'Ontario', latitude: 45.4215, longitude: -75.6972, timezone: 'America/Toronto' },
  { city: 'Edmonton', country: 'Canada', state: 'Alberta', latitude: 53.5461, longitude: -113.4938, timezone: 'America/Edmonton' },
  { city: 'Mississauga', country: 'Canada', state: 'Ontario', latitude: 43.589, longitude: -79.6441, timezone: 'America/Toronto' },

  // ==========================================
  // TURKEY
  // ==========================================
  { city: 'Istanbul', country: 'Turkey', state: 'Marmara', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul' },
  { city: 'Ankara', country: 'Turkey', state: 'Central Anatolia', latitude: 39.9334, longitude: 32.8597, timezone: 'Europe/Istanbul' },
  { city: 'Izmir', country: 'Turkey', state: 'Aegean', latitude: 38.4237, longitude: 27.1428, timezone: 'Europe/Istanbul' },
  { city: 'Bursa', country: 'Turkey', state: 'Marmara', latitude: 40.1885, longitude: 29.061, timezone: 'Europe/Istanbul' },
  { city: 'Konya', country: 'Turkey', state: 'Central Anatolia', latitude: 37.8746, longitude: 32.4932, timezone: 'Europe/Istanbul' },
  { city: 'Antalya', country: 'Turkey', state: 'Mediterranean', latitude: 36.8969, longitude: 30.7133, timezone: 'Europe/Istanbul' },
  { city: 'Gaziantep', country: 'Turkey', state: 'Southeastern Anatolia', latitude: 37.0662, longitude: 37.3833, timezone: 'Europe/Istanbul' },

  // ==========================================
  // BANGLADESH
  // ==========================================
  { city: 'Dhaka', country: 'Bangladesh', state: 'Dhaka Division', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka' },
  { city: 'Chittagong', country: 'Bangladesh', state: 'Chittagong Division', latitude: 22.3569, longitude: 91.7832, timezone: 'Asia/Dhaka' },
  { city: 'Sylhet', country: 'Bangladesh', state: 'Sylhet Division', latitude: 24.8949, longitude: 91.8687, timezone: 'Asia/Dhaka' },
  { city: 'Rajshahi', country: 'Bangladesh', state: 'Rajshahi Division', latitude: 24.3745, longitude: 88.6042, timezone: 'Asia/Dhaka' },
  { city: 'Khulna', country: 'Bangladesh', state: 'Khulna Division', latitude: 22.8456, longitude: 89.5403, timezone: 'Asia/Dhaka' },
  { city: 'Comilla', country: 'Bangladesh', state: 'Chittagong Division', latitude: 23.4607, longitude: 91.1809, timezone: 'Asia/Dhaka' },

  // ==========================================
  // EGYPT
  // ==========================================
  { city: 'Cairo', country: 'Egypt', state: 'Cairo Governorate', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo' },
  { city: 'Alexandria', country: 'Egypt', state: 'Alexandria Governorate', latitude: 31.2001, longitude: 29.9187, timezone: 'Africa/Cairo' },
  { city: 'Giza', country: 'Egypt', state: 'Giza Governorate', latitude: 30.0131, longitude: 31.2089, timezone: 'Africa/Cairo' },
  { city: 'Port Said', country: 'Egypt', state: 'Port Said Governorate', latitude: 31.2653, longitude: 32.3019, timezone: 'Africa/Cairo' },
  { city: 'Luxor', country: 'Egypt', state: 'Luxor Governorate', latitude: 25.6872, longitude: 32.6396, timezone: 'Africa/Cairo' },
  { city: 'Aswan', country: 'Egypt', state: 'Aswan Governorate', latitude: 24.0889, longitude: 32.8998, timezone: 'Africa/Cairo' },

  // ==========================================
  // PALESTINE
  // ==========================================
  { city: 'Jerusalem (Al-Quds)', country: 'Palestine', state: 'Jerusalem Governorate', latitude: 31.7683, longitude: 35.2137, timezone: 'Asia/Jerusalem' },
  { city: 'Gaza', country: 'Palestine', state: 'Gaza Strip', latitude: 31.5017, longitude: 34.4668, timezone: 'Asia/Gaza' },
  { city: 'Ramallah', country: 'Palestine', state: 'West Bank', latitude: 31.9038, longitude: 35.2034, timezone: 'Asia/Hebron' },
  { city: 'Hebron (Al-Khalil)', country: 'Palestine', state: 'West Bank', latitude: 31.5326, longitude: 35.0998, timezone: 'Asia/Hebron' },

  // ==========================================
  // OTHER GLOBAL CITIES
  // ==========================================
  { city: 'Doha', country: 'Qatar', state: 'Ad-Dawhah', latitude: 25.2854, longitude: 51.531, timezone: 'Asia/Qatar' },
  { city: 'Kuwait City', country: 'Kuwait', state: 'Al Asimah', latitude: 29.3759, longitude: 47.9774, timezone: 'Asia/Kuwait' },
  { city: 'Muscat', country: 'Oman', state: 'Muscat Governorate', latitude: 23.588, longitude: 58.3829, timezone: 'Asia/Muscat' },
  { city: 'Manama', country: 'Bahrain', state: 'Capital Governorate', latitude: 26.2285, longitude: 50.586, timezone: 'Asia/Bahrain' },
  { city: 'Jakarta', country: 'Indonesia', state: 'DKI Jakarta', latitude: -6.2088, longitude: 106.8456, timezone: 'Asia/Jakarta' },
  { city: 'Kuala Lumpur', country: 'Malaysia', state: 'Federal Territory', latitude: 3.139, longitude: 101.6869, timezone: 'Asia/Kuala_Lumpur' },
  { city: 'Paris', country: 'France', state: 'Île-de-France', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris' },
  { city: 'Berlin', country: 'Germany', state: 'Berlin', latitude: 52.52, longitude: 13.405, timezone: 'Europe/Berlin' },
  { city: 'Sydney', country: 'Australia', state: 'New South Wales', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
  { city: 'Melbourne', country: 'Australia', state: 'Victoria', latitude: -37.8136, longitude: 144.9631, timezone: 'Australia/Melbourne' },
  { city: 'Oslo', country: 'Norway', state: 'Oslo', latitude: 59.9139, longitude: 10.7522, timezone: 'Europe/Oslo' },
];

export const COUNTRIES_LIST = [
  // Primary & South Asian / Middle Eastern / Islamic Nations
  { id: 'India', name: 'India', flag: '🇮🇳' },
  { id: 'Saudi Arabia', name: 'Saudi Arabia', flag: '🇸🇦' },
  { id: 'Pakistan', name: 'Pakistan', flag: '🇵🇰' },
  { id: 'United Arab Emirates', name: 'United Arab Emirates (UAE)', flag: '🇦🇪' },
  { id: 'Bangladesh', name: 'Bangladesh', flag: '🇧🇩' },
  { id: 'Turkey', name: 'Turkey', flag: '🇹🇷' },
  { id: 'Egypt', name: 'Egypt', flag: '🇪🇬' },
  { id: 'Palestine', name: 'Palestine', flag: '🇵🇸' },
  { id: 'Qatar', name: 'Qatar', flag: '🇶🇦' },
  { id: 'Kuwait', name: 'Kuwait', flag: '🇰🇼' },
  { id: 'Oman', name: 'Oman', flag: '🇴🇲' },
  { id: 'Bahrain', name: 'Bahrain', flag: '🇧🇭' },
  { id: 'Yemen', name: 'Yemen', flag: '🇾🇪' },
  { id: 'Iraq', name: 'Iraq', flag: '🇮🇶' },
  { id: 'Iran', name: 'Iran', flag: '🇮🇷' },
  { id: 'Jordan', name: 'Jordan', flag: '🇯🇴' },
  { id: 'Lebanon', name: 'Lebanon', flag: '🇱🇧' },
  { id: 'Syria', name: 'Syria', flag: '🇸🇾' },
  { id: 'Afghanistan', name: 'Afghanistan', flag: '🇦🇫' },
  { id: 'Morocco', name: 'Morocco', flag: '🇲🇦' },
  { id: 'Algeria', name: 'Algeria', flag: '🇩🇿' },
  { id: 'Tunisia', name: 'Tunisia', flag: '🇹🇳' },
  { id: 'Libya', name: 'Libya', flag: '🇱🇾' },
  { id: 'Sudan', name: 'Sudan', flag: '🇸🇩' },
  { id: 'Somalia', name: 'Somalia', flag: '🇸🇴' },
  { id: 'Indonesia', name: 'Indonesia', flag: '🇮🇩' },
  { id: 'Malaysia', name: 'Malaysia', flag: '🇲🇾' },
  { id: 'Brunei', name: 'Brunei', flag: '🇧🇳' },
  { id: 'Singapore', name: 'Singapore', flag: '🇸🇬' },
  { id: 'Maldives', name: 'Maldives', flag: '🇲🇻' },
  { id: 'Sri Lanka', name: 'Sri Lanka', flag: '🇱🇰' },
  { id: 'Nepal', name: 'Nepal', flag: '🇳🇵' },
  { id: 'Uzbekistan', name: 'Uzbekistan', flag: '🇺🇿' },
  { id: 'Kazakhstan', name: 'Kazakhstan', flag: '🇰🇿' },
  { id: 'Kyrgyzstan', name: 'Kyrgyzstan', flag: '🇰🇬' },
  { id: 'Tajikistan', name: 'Tajikistan', flag: '🇹🇯' },
  { id: 'Turkmenistan', name: 'Turkmenistan', flag: '🇹🇲' },
  { id: 'Azerbaijan', name: 'Azerbaijan', flag: '🇦🇿' },
  { id: 'Nigeria', name: 'Nigeria', flag: '🇳🇬' },
  { id: 'South Africa', name: 'South Africa', flag: '🇿🇦' },
  { id: 'Kenya', name: 'Kenya', flag: '🇰🇪' },
  { id: 'Tanzania', name: 'Tanzania', flag: '🇹🇿' },
  { id: 'Uganda', name: 'Uganda', flag: '🇺🇬' },
  { id: 'Ghana', name: 'Ghana', flag: '🇬🇭' },
  { id: 'Senegal', name: 'Senegal', flag: '🇸🇳' },
  { id: 'Mali', name: 'Mali', flag: '🇲🇱' },
  { id: 'Niger', name: 'Niger', flag: '🇳🇪' },
  { id: 'Ethiopia', name: 'Ethiopia', flag: '🇪🇹' },
  { id: 'Mauritania', name: 'Mauritania', flag: '🇲🇷' },
  { id: 'Djibouti', name: 'Djibouti', flag: '🇩🇯' },
  { id: 'Chad', name: 'Chad', flag: '🇹🇩' },
  { id: 'Cameroon', name: 'Cameroon', flag: '🇨🇲' },
  { id: 'Ivory Coast', name: 'Ivory Coast', flag: '🇨🇮' },
  { id: 'United Kingdom', name: 'United Kingdom (UK)', flag: '🇬🇧' },
  { id: 'United States', name: 'United States (USA)', flag: '🇺🇸' },
  { id: 'Canada', name: 'Canada', flag: '🇨🇦' },
  { id: 'Australia', name: 'Australia', flag: '🇦🇺' },
  { id: 'New Zealand', name: 'New Zealand', flag: '🇳🇿' },
  { id: 'Germany', name: 'Germany', flag: '🇩🇪' },
  { id: 'France', name: 'France', flag: '🇫🇷' },
  { id: 'Italy', name: 'Italy', flag: '🇮🇹' },
  { id: 'Spain', name: 'Spain', flag: '🇪🇸' },
  { id: 'Netherlands', name: 'Netherlands', flag: '🇳🇱' },
  { id: 'Belgium', name: 'Belgium', flag: '🇧🇪' },
  { id: 'Switzerland', name: 'Switzerland', flag: '🇨🇭' },
  { id: 'Sweden', name: 'Sweden', flag: '🇸🇪' },
  { id: 'Norway', name: 'Norway', flag: '🇳🇴' },
  { id: 'Denmark', name: 'Denmark', flag: '🇩🇰' },
  { id: 'Finland', name: 'Finland', flag: '🇫🇮' },
  { id: 'Ireland', name: 'Ireland', flag: '🇮🇪' },
  { id: 'Austria', name: 'Austria', flag: '🇦🇹' },
  { id: 'Russia', name: 'Russia', flag: '🇷🇺' },
  { id: 'Bosnia and Herzegovina', name: 'Bosnia and Herzegovina', flag: '🇧🇦' },
  { id: 'Albania', name: 'Albania', flag: '🇦🇱' },
  { id: 'Kosovo', name: 'Kosovo', flag: '🇽🇰' },
  { id: 'North Macedonia', name: 'North Macedonia', flag: '🇲🇰' },
  { id: 'Japan', name: 'Japan', flag: '🇯🇵' },
  { id: 'South Korea', name: 'South Korea', flag: '🇰🇷' },
  { id: 'China', name: 'China', flag: '🇨🇳' },
  { id: 'Thailand', name: 'Thailand', flag: '🇹🇭' },
  { id: 'Philippines', name: 'Philippines', flag: '🇵🇭' },
  { id: 'Vietnam', name: 'Vietnam', flag: '🇻🇳' },
  { id: 'Brazil', name: 'Brazil', flag: '🇧🇷' },
  { id: 'Argentina', name: 'Argentina', flag: '🇦🇷' },
  { id: 'Mexico', name: 'Mexico', flag: '🇲🇽' },
  { id: 'Guyana', name: 'Guyana', flag: '🇬🇾' },
  { id: 'Suriname', name: 'Suriname', flag: '🇸🇷' },
  { id: 'Fiji', name: 'Fiji', flag: '🇫🇯' },
  { id: 'Portugal', name: 'Portugal', flag: '🇵🇹' },
  { id: 'Poland', name: 'Poland', flag: '🇵🇱' },
  { id: 'Greece', name: 'Greece', flag: '🇬🇷' },
];

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    city: currentCity,
    country: currentCountry,
    status,
    detectLocation,
    setManualLocation,
  } = useLocationStore();

  const [selectedCountry, setSelectedCountry] = useState<string>('India');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const countrySearchInputRef = useRef<HTMLInputElement>(null);

  const isDetecting = status === 'detecting';

  // Format concise current location (e.g., "Mumbai, India")
  const activeLocationLabel = currentCity
    ? currentCountry
      ? `${currentCity}, ${currentCountry}`
      : currentCity
    : 'Not Set';

  // Count registered places per country
  const cityCountByCountry = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of COMPREHENSIVE_CITIES) {
      map[c.country] = (map[c.country] || 0) + 1;
    }
    return map;
  }, []);

  // Filtered countries for the dropdown search
  const filteredCountriesList = useMemo(() => {
    const q = countrySearchQuery.toLowerCase().trim();
    if (!q) return COUNTRIES_LIST;
    return COUNTRIES_LIST.filter(
      (c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
  }, [countrySearchQuery]);

  // Selected country details
  const selectedCountryObj = useMemo(() => {
    return COUNTRIES_LIST.find((c) => c.id === selectedCountry) || COUNTRIES_LIST[0];
  }, [selectedCountry]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCountryDropdownOpen(false);
        setCountrySearchQuery('');
      }
    };
    if (isCountryDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCountryDropdownOpen]);

  // Filter cities strictly by selected country
  const filteredCities = useMemo(() => {
    return COMPREHENSIVE_CITIES.filter((c) => {
      return c.country.toLowerCase() === selectedCountry.toLowerCase();
    });
  }, [selectedCountry]);

  if (!isOpen) return null;

  const handleSelectCity = (c: CityItem) => {
    setManualLocation({
      city: c.city,
      country: c.country,
      state: c.state,
      latitude: c.latitude,
      longitude: c.longitude,
      timezone: c.timezone,
      displayName: c.state ? `${c.city}, ${c.state}, ${c.country}` : `${c.city}, ${c.country}`,
    });
    onClose();
  };

  const handleAutoLocate = async () => {
    const ok = await detectLocation({ force: true });
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-4)',
        animation: 'fadeIn 0.2s ease',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: '82vh',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '16px',
          border: '1px solid var(--border-default)',
          boxShadow: '0 16px 36px -8px rgba(0, 0, 0, 0.28), 0 2px 8px rgba(0, 0, 0, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                backgroundColor: 'rgba(126, 156, 142, 0.14)',
                color: '#7E9C8E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(126, 156, 142, 0.25)',
                flexShrink: 0,
              }}
            >
              <MapPin size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Select City & Country
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Current:</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: '#7E9C8E',
                    backgroundColor: 'rgba(126, 156, 142, 0.12)',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    border: '1px solid rgba(126, 156, 142, 0.25)',
                  }}
                >
                  <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                  {activeLocationLabel}
                </span>
              </div>
            </div>
          </div>

          <button onClick={onClose} className="btn-icon btn-icon-sm" aria-label="Close" style={{ width: 28, height: 28 }}>
            <X size={16} />
          </button>
        </div>

        {/* Country Selector Dropdown & Compact Auto GPS Button Row */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            padding: '12px 18px',
            alignItems: 'center',
            borderBottom: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            position: 'relative',
            zIndex: 30,
          }}
        >
          {/* Country Dropdown Container */}
          <div ref={dropdownRef} style={{ position: 'relative', flex: 1 }}>
            <button
              type="button"
              onClick={() => setIsCountryDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isCountryDropdownOpen}
              style={{
                width: '100%',
                height: 44,
                padding: '0 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: '12px',
                border: isCountryDropdownOpen ? '1.5px solid #7E9C8E' : '1.5px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface-elevated)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                boxShadow: isCountryDropdownOpen ? '0 0 0 3px rgba(126, 156, 142, 0.18)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{selectedCountryObj.flag}</span>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Country
                  </div>
                  <div style={{ fontSize: '0.90rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                    {selectedCountryObj.name}
                  </div>
                </div>
              </div>
              <ChevronDown
                size={17}
                style={{
                  color: '#7E9C8E',
                  transform: isCountryDropdownOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            </button>

            {/* Luxurious Dropdown Menu */}
            {isCountryDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  maxHeight: 340,
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: '16px',
                  border: '1px solid rgba(126, 156, 142, 0.35)',
                  boxShadow: '0 20px 45px -8px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(126, 156, 142, 0.15)',
                  zIndex: 100,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
              >
                {/* Search country inside dropdown */}
                <div
                  style={{
                    padding: '10px 12px 8px',
                    borderBottom: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                  }}
                >
                  <div style={{ position: 'relative' }}>
                    <Search
                      size={14}
                      style={{
                        position: 'absolute',
                        left: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--text-muted)',
                      }}
                    />
                    <input
                      ref={countrySearchInputRef}
                      type="text"
                      placeholder="Type country name..."
                      value={countrySearchQuery}
                      onChange={(e) => setCountrySearchQuery(e.target.value)}
                      className="input"
                      style={{
                        width: '100%',
                        height: 34,
                        paddingLeft: 32,
                        fontSize: '0.82rem',
                        borderRadius: '8px',
                      }}
                      autoFocus
                    />
                  </div>
                </div>

                <div
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.67rem',
                    fontWeight: 700,
                    color: '#7E9C8E',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>Countries List</span>
                  <span style={{ color: 'var(--text-muted)' }}>{filteredCountriesList.length} Available</span>
                </div>

                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    maxHeight: 250,
                    scrollbarWidth: 'thin',
                  }}
                >
                {filteredCountriesList.map((country) => {
                  const isSelected = selectedCountry === country.id;
                  const count = cityCountByCountry[country.id] || 1;

                  return (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => {
                        setSelectedCountry(country.id);
                        setIsCountryDropdownOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 12px',
                        borderRadius: '11px',
                        border: isSelected ? '1px solid rgba(126, 156, 142, 0.35)' : '1px solid transparent',
                        backgroundColor: isSelected ? 'rgba(126, 156, 142, 0.16)' : 'transparent',
                        color: isSelected ? '#7E9C8E' : 'var(--text-primary)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.14s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'var(--bg-surface-elevated)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '8px',
                            backgroundColor: isSelected ? 'rgba(126, 156, 142, 0.22)' : 'rgba(0,0,0,0.04)',
                            border: isSelected ? '1px solid rgba(126, 156, 142, 0.4)' : '1px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem',
                            flexShrink: 0,
                          }}
                        >
                          {country.flag}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem', color: isSelected ? '#7E9C8E' : 'var(--text-primary)' }}>
                            {country.name}
                          </div>
                          <div style={{ fontSize: '0.70rem', color: 'var(--text-muted)', marginTop: 1 }}>
                            {count} {count === 1 ? 'place' : 'places'}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            color: '#7E9C8E',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            backgroundColor: 'rgba(126, 156, 142, 0.14)',
                            padding: '3px 8px',
                            borderRadius: '9999px',
                            border: '1px solid rgba(126, 156, 142, 0.3)',
                          }}
                        >
                          <Check size={13} strokeWidth={2.5} />
                          <span>Selected</span>
                        </div>
                      )}
                    </button>
                  );
                })}
                {filteredCountriesList.length === 0 && (
                  <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    No country found matching "{countrySearchQuery}"
                  </div>
                )}
                </div>
              </div>
            )}
          </div>

          {/* Compact Auto GPS Button */}
          <button
            type="button"
            onClick={handleAutoLocate}
            disabled={isDetecting}
            title="Auto-detect high-accuracy GPS location"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 44,
              padding: '0 14px',
              borderRadius: '12px',
              border: '1px solid rgba(126, 156, 142, 0.4)',
              backgroundColor: isDetecting ? 'rgba(126, 156, 142, 0.22)' : 'rgba(126, 156, 142, 0.12)',
              color: '#7E9C8E',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: isDetecting ? 'wait' : 'pointer',
              flexShrink: 0,
              transition: 'all 0.18s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {isDetecting ? <RefreshCw size={14} className="animate-spin" /> : <Navigation size={14} />}
            <span>{isDetecting ? 'Locating...' : 'Auto GPS'}</span>
          </button>
        </div>

        {/* City List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px 18px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
          }}
        >
          {filteredCities.map((c) => {
            const isCurrent =
              c.city.toLowerCase() === currentCity.toLowerCase() &&
              c.country.toLowerCase() === (currentCountry || '').toLowerCase();

            return (
              <button
                key={`${c.city}-${c.country}-${c.latitude}`}
                type="button"
                onClick={() => handleSelectCity(c)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: isCurrent
                    ? '1.5px solid #7E9C8E'
                    : '1px solid var(--border-subtle)',
                  backgroundColor: isCurrent
                    ? 'rgba(126, 156, 142, 0.12)'
                    : 'var(--bg-surface-elevated)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isCurrent ? 'rgba(126, 156, 142, 0.2)' : 'rgba(0,0,0,0.04)',
                      color: isCurrent ? '#7E9C8E' : 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    <MapPin size={14} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                        {c.city}
                      </span>
                      {c.state && (
                        <span
                          style={{
                            fontSize: '0.67rem',
                            padding: '1px 6px',
                            borderRadius: '9999px',
                            backgroundColor: 'rgba(126, 156, 142, 0.12)',
                            color: '#7E9C8E',
                            fontWeight: 700,
                          }}
                        >
                          {c.state}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: 1 }}>
                      {c.state ? `${c.state}, ${c.country}` : c.country}
                    </div>
                  </div>
                </div>

                {isCurrent ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      color: '#7E9C8E',
                      fontWeight: 700,
                      fontSize: '0.74rem',
                      flexShrink: 0,
                      marginLeft: 8,
                    }}
                  >
                    <Check size={15} />
                    <span>Active</span>
                  </div>
                ) : (
                  <span
                    style={{
                      fontSize: '0.70rem',
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                      marginLeft: 8,
                    }}
                  >
                    {c.latitude > 0 ? `${c.latitude.toFixed(1)}°N` : `${Math.abs(c.latitude).toFixed(1)}°S`}
                  </span>
                )}
              </button>
            );
          })}

          {filteredCities.length === 0 && (
            <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
              <Globe size={28} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
              <p style={{ margin: 0, fontSize: '0.88rem' }}>
                No cities found for {selectedCountryObj.name}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
