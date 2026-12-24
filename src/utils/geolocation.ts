/**
 * BROWSER GEOLOCATION UTILITY
 * ==============================================================================
 * Privacy-preserving, high-accuracy geolocation lookup with reverse geocoding,
 * permission querying, accuracy reporting, and graceful error handling.
 * ==============================================================================
 */

import { LocationInfo } from '../core/prayerEngine/types.js';
import { reverseGeocodeCoordinates, findNearestKnownCity } from './reverseGeocoding.js';
import { getSystemTimezone } from './timezone.js';

export interface CentralLocationData extends LocationInfo {
  accuracy: number | null;
  locality?: string;
  district?: string;
  state?: string;
  displayName: string;
  timestamp: number;
  isLowAccuracy: boolean;
}

export interface GeolocationResult {
  success: boolean;
  location?: LocationInfo;
  data?: CentralLocationData;
  accuracyMeters?: number;
  isLowAccuracy?: boolean;
  errorCode?: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNSUPPORTED';
  errorMessage?: string;
}

/**
 * Checks browser permission state for geolocation
 */
export async function checkGeolocationPermission(): Promise<
  'prompt' | 'granted' | 'denied' | 'unsupported'
> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return 'unsupported';
  }

  if (!navigator.permissions || !navigator.permissions.query) {
    return 'prompt';
  }

  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state as 'prompt' | 'granted' | 'denied';
  } catch {
    return 'prompt';
  }
}

/**
 * Computes great-circle distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

/**
 * Requests fresh, high-accuracy GPS position with robust fallback and reverse geocoded human name
 */
export async function requestCurrentAutoLocation(options?: {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  silent?: boolean;
}): Promise<GeolocationResult> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      success: false,
      errorCode: 'UNSUPPORTED',
      errorMessage: 'Geolocation is not supported by your browser.',
    };
  }

  const timeout = options?.timeout ?? 10000;
  const maxAge = options?.maximumAge ?? 60000;
  const silent = Boolean(options?.silent);
  const preferHighAccuracy = options?.enableHighAccuracy ?? true;

  // Helper to run getCurrentPosition as a promise
  const tryGetPosition = (highAccuracy: boolean, t: number): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: highAccuracy,
        timeout: t,
        maximumAge: maxAge,
      });
    });
  };

  let position: GeolocationPosition | null = null;
  let isPermissionDenied = false;

  // Tier 1: Attempt with high accuracy (GPS)
  try {
    position = await tryGetPosition(preferHighAccuracy, timeout);
  } catch (err: any) {
    if (err && err.code === 1) {
      // PERMISSION_DENIED
      isPermissionDenied = true;
    } else if (preferHighAccuracy) {
      // If high-accuracy timed out or hardware unavailable, fallback to standard Wi-Fi/network location
      try {
        position = await tryGetPosition(false, 10000);
      } catch (fallbackErr: any) {
        if (fallbackErr && fallbackErr.code === 1) {
          isPermissionDenied = true;
        }
      }
    }
  }

  // Tier 2: For explicit user requests only, fallback to IP location if GPS failed
  if (!position) {
    if (!silent) {
      const ipResult = await tryNetworkIpLocation();
      if (ipResult) {
        const centralData: CentralLocationData = {
          city: ipResult.city || 'Current Location',
          country: ipResult.country || '',
          state: ipResult.state,
          displayName: ipResult.displayName || `${ipResult.city}, ${ipResult.country}`,
          latitude: ipResult.latitude,
          longitude: ipResult.longitude,
          accuracy: 1000,
          timezone: ipResult.timezone || getSystemTimezone() || 'Asia/Kolkata',
          timestamp: Date.now(),
          isAutoDetected: true,
          isLowAccuracy: true,
        };

        return {
          success: true,
          data: centralData,
          location: {
            city: ipResult.city || 'Current Location',
            country: ipResult.country || '',
            latitude: ipResult.latitude,
            longitude: ipResult.longitude,
            timezone: ipResult.timezone || getSystemTimezone() || 'Asia/Kolkata',
            isAutoDetected: true,
          },
          accuracyMeters: 1000,
          isLowAccuracy: true,
        };
      }
    }

    if (isPermissionDenied) {
      return {
        success: false,
        errorCode: 'PERMISSION_DENIED',
        errorMessage: 'Location permission was denied. Please allow location access in your browser or select your city manually.',
      };
    }

    return {
      success: false,
      errorCode: 'TIMEOUT',
      errorMessage: 'Unable to acquire GPS location. Please check your connection and click to retry, or select manually.',
    };
  }

  const lat = position.coords.latitude;
  const lng = position.coords.longitude;
  const accuracy = position.coords.accuracy ? Math.round(position.coords.accuracy) : null;
  const isLow = accuracy !== null && accuracy > 200;

  // Perform reverse geocoding with graceful fallback
  let geocode;
  try {
    geocode = await reverseGeocodeCoordinates(lat, lng);
  } catch {
    const nearest = findNearestKnownCity(lat, lng);
    geocode = {
      city: nearest?.city || 'Current Location',
      country: nearest?.country || '',
      displayName: nearest ? `${nearest.city}, ${nearest.country}` : `Location (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`,
      timezone: getSystemTimezone() || 'UTC',
      source: 'fallback' as const,
    };
  }

  const tz = geocode.timezone || getSystemTimezone() || 'UTC';

  const centralData: CentralLocationData = {
    city: geocode.city || 'Current Location',
    country: geocode.country || '',
    locality: geocode.locality,
    district: geocode.district,
    state: geocode.state,
    displayName: geocode.displayName || `${geocode.city}, ${geocode.country}`,
    latitude: lat,
    longitude: lng,
    accuracy,
    timezone: tz,
    timestamp: Date.now(),
    isAutoDetected: true,
    isLowAccuracy: isLow,
  };

  return {
    success: true,
    data: centralData,
    location: {
      city: geocode.city,
      country: geocode.country,
      latitude: lat,
      longitude: lng,
      timezone: tz,
      isAutoDetected: true,
    },
    accuracyMeters: accuracy || undefined,
    isLowAccuracy: isLow,
  };
}

/**
 * Fallback network IP geolocation when hardware GPS is unavailable or blocked
 */
async function tryNetworkIpLocation(): Promise<{
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
  displayName?: string;
  timezone?: string;
} | null> {
  // Attempt 1: FreeIpApi (Fast, free, reliable CORS support worldwide)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://freeipapi.com/api/json', { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const city = data.cityName || '';
        const state = data.regionName || '';
        const country = data.countryName || '';
        const displayName = [city, state, country].filter(Boolean).join(', ');
        return {
          latitude: data.latitude,
          longitude: data.longitude,
          city,
          state,
          country,
          displayName: displayName || `${city}, ${country}`,
          timezone: data.timeZone || getSystemTimezone(),
        };
      }
    }
  } catch {
    // Continue to next fallback
  }

  // Attempt 2: ipapi.co (Free, client-side)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const city = data.city || '';
        const state = data.region || '';
        const country = data.country_name || '';
        const displayName = [city, state, country].filter(Boolean).join(', ');
        return {
          latitude: data.latitude,
          longitude: data.longitude,
          city,
          state,
          country,
          displayName: displayName || `${city}, ${country}`,
          timezone: data.timezone || getSystemTimezone(),
        };
      }
    }
  } catch {
    // Continue to next fallback
  }

  // Attempt 3: ipwho.is
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://ipwho.is/', { signal: controller.signal });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (data && data.success && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        const city = data.city || '';
        const state = data.region || '';
        const country = data.country || '';
        const displayName = [city, state, country].filter(Boolean).join(', ');
        return {
          latitude: data.latitude,
          longitude: data.longitude,
          city,
          state,
          country,
          displayName: displayName || `${city}, ${country}`,
          timezone: data.timezone?.id || getSystemTimezone(),
        };
      }
    }
  } catch {
    // Ignore network fallback failures
  }

  return null;
}

/**
 * Backward compatibility wrappers
 */
export async function requestCurrentLocation(options?: {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}): Promise<GeolocationResult> {
  return requestCurrentAutoLocation(options);
}

export async function requestHighAccuracyLocation(): Promise<GeolocationResult> {
  return requestCurrentAutoLocation({
    enableHighAccuracy: true,
    timeout: 12000,
    maximumAge: 0,
  });
}

export { findNearestKnownCity };



