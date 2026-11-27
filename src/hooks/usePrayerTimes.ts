/**
 * REACTIVE PRAYER TIMES HOOK
 * ==============================================================================
 * Connects the pure Prayer Calculation Engine with UI state, centralized location
 * store, real-time next-prayer countdown ticks, and date navigation.
 * ==============================================================================
 */

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore.js';
import { useLocationStore } from '../stores/useLocationStore.js';
import { calculatePrayerTimes, calculateMonthlyPrayerTimes } from '../core/prayerEngine/prayerEngine.js';
import { DailyPrayerTimesResult, LocationInfo, CalculatedPrayerSlot } from '../core/prayerEngine/types.js';
import {
  getMidnightRolloverDelay,
  getMaghribRolloverDelay,
} from '../utils/hijriCalendar.js';

export function usePrayerTimes(initialDate: Date = new Date()) {
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [now, setNow] = useState<Date>(new Date());
  const lastDateKeyRef = useRef<string>(
    `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}`
  );

  const { madhhab, calculationMethod, highLatitudeRule, timeFormat } = useSettingsStore();
  const {
    latitude,
    longitude,
    timezone,
    city,
    country,
    displayName,
    isAutoDetected,
    status: locationStatus,
    errorMessage: locationError,
    detectLocation: centralDetectLocation,
    setManualLocation,
  } = useLocationStore();

  const isDetectingLocation = locationStatus === 'detecting';

  const locationInfo: LocationInfo = useMemo(() => ({
    city,
    country,
    latitude,
    longitude,
    timezone,
    isAutoDetected,
  }), [city, country, latitude, longitude, timezone, isAutoDetected]);

  // Tick timer every second for real-time countdown & check date rollover
  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date();
      setNow(current);

      const currentDateKey = `${current.getFullYear()}-${current.getMonth()}-${current.getDate()}`;
      if (currentDateKey !== lastDateKeyRef.current) {
        lastDateKeyRef.current = currentDateKey;
        setSelectedDate((prev) => {
          const prevKey = `${prev.getFullYear()}-${prev.getMonth()}-${prev.getDate()}`;
          return prevKey !== currentDateKey ? current : prev;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dedicated Maghrib sunset & midnight rollover timers
  useEffect(() => {
    let maghribTimeoutId: any;
    let midnightTimeoutId: any;

    const scheduleMaghribUpdate = () => {
      const delay = getMaghribRolloverDelay({ latitude, longitude }, timezone);
      maghribTimeoutId = setTimeout(() => {
        const freshNow = new Date();
        setNow(freshNow);
        scheduleMaghribUpdate();
      }, delay);
    };

    const scheduleMidnightUpdate = () => {
      const delay = getMidnightRolloverDelay();
      midnightTimeoutId = setTimeout(() => {
        const freshNow = new Date();
        setNow(freshNow);
        setSelectedDate(freshNow);
        scheduleMidnightUpdate();
      }, delay);
    };

    scheduleMaghribUpdate();
    scheduleMidnightUpdate();

    return () => {
      if (maghribTimeoutId) clearTimeout(maghribTimeoutId);
      if (midnightTimeoutId) clearTimeout(midnightTimeoutId);
    };
  }, [latitude, longitude, timezone]);


  // Recalculate daily prayer times whenever date, location, or options change
  const timetable = useMemo<DailyPrayerTimesResult>(() => {
    const isSelectedToday = selectedDate.toDateString() === now.toDateString();
    const calculationDate = isSelectedToday ? now : selectedDate;

    return calculatePrayerTimes({
      date: calculationDate,
      latitude,
      longitude,
      timezone,
      options: {
        madhhab,
        calculationMethod,
        highLatitudeRule,
        timeFormat,
      },
    });
  }, [
    selectedDate,
    now,
    latitude,
    longitude,
    timezone,
    madhhab,
    calculationMethod,
    highLatitudeRule,
    timeFormat,
  ]);

  // Compute live next prayer and countdown based on `now`
  const liveCountdown = useMemo(() => {
    // Generate today's timetable to accurately calculate live next prayer regardless of selectedDate
    const todayTimetable = calculatePrayerTimes({
      date: now,
      latitude,
      longitude,
      timezone,
      options: {
        madhhab,
        calculationMethod,
        highLatitudeRule,
        timeFormat,
      },
    });

    const fardPrayers = todayTimetable.prayers.filter((p) => p.isFard && p.key !== 'jumuah');
    let current = fardPrayers[0];
    let next: CalculatedPrayerSlot | undefined;

    for (let i = 0; i < fardPrayers.length; i++) {
      const p = fardPrayers[i];
      if (now >= p.date) {
        current = p;
      } else if (!next) {
        next = p;
      }
    }

    let diffMs = 0;
    if (next) {
      diffMs = next.date.getTime() - now.getTime();
    } else {
      // All prayers today have passed -> next prayer is Fajr tomorrow
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowTimetable = calculatePrayerTimes({
        date: tomorrow,
        latitude,
        longitude,
        timezone,
        options: {
          madhhab,
          calculationMethod,
          highLatitudeRule,
          timeFormat,
        },
      });
      const tomorrowFajr = tomorrowTimetable.prayers.find((p) => p.key === 'fajr');
      next = tomorrowFajr || fardPrayers[0];
      diffMs = next.date.getTime() - now.getTime();
    }

    const diffSeconds = Math.max(0, Math.floor(Math.max(0, diffMs) / 1000));
    const h = Math.floor(diffSeconds / 3600);
    const m = Math.floor((diffSeconds % 3600) / 60);
    const s = diffSeconds % 60;
    const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0');
    const formatted = `${pad(h)}:${pad(m)}:${pad(s)}`;

    return {
      currentPrayer: current,
      nextPrayer: next,
      timeToNextPrayerFormatted: formatted,
      timeToNextPrayerSeconds: diffSeconds,
    };
  }, [now, latitude, longitude, timezone, madhhab, calculationMethod, highLatitudeRule, timeFormat]);

  // Request browser geolocation via central store
  const detectLocation = useCallback(async () => {
    return centralDetectLocation({ force: true });
  }, [centralDetectLocation]);

  // Manually select a city from the global database
  const selectCity = useCallback(
    (cityObj: LocationInfo) => {
      setManualLocation(cityObj);
    },
    [setManualLocation]
  );

  // Helper to fetch monthly grid
  const getMonthlyTimetable = useCallback(
    (year: number, month: number) => {
      return calculateMonthlyPrayerTimes({
        year,
        month,
        latitude,
        longitude,
        timezone,
        options: {
          madhhab,
          calculationMethod,
          highLatitudeRule,
          timeFormat,
        },
      });
    },
    [latitude, longitude, timezone, madhhab, calculationMethod, highLatitudeRule, timeFormat]
  );

  return {
    selectedDate,
    setSelectedDate,
    timetable: {
      ...timetable,
      location: locationInfo,
      currentPrayer: liveCountdown.currentPrayer,
      nextPrayer: liveCountdown.nextPrayer,
      timeToNextPrayerFormatted: liveCountdown.timeToNextPrayerFormatted,
      timeToNextPrayerSeconds: liveCountdown.timeToNextPrayerSeconds,
    },
    displayName,
    isDetectingLocation,
    locationError,
    detectLocation,
    selectCity,
    getMonthlyTimetable,
  };
}

