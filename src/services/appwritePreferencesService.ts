import { appwriteDatabases, DATABASE_ID, USERS_COLLECTION_ID } from '../lib/appwrite';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useLocationStore } from '../stores/useLocationStore';
import { useAuthStore } from '../stores/useAuthStore';
import { Permission, Role } from 'appwrite';

const DEFAULT_PREFS = {
  madhhab: 'hanafi',
  calculationMethod: 'Karachi',
  city: 'Delhi',
  country: 'India',
};

/**
 * Push current settings (madhhab, calculationMethod, city, country) to Appwrite.
 * Called from useSettingsStore setters, useLocationStore setters, and after login.
 * Silent on failure — preferences will retry on next change/login.
 */
export async function pushPreferencesToAppwrite(): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  const settings = useSettingsStore.getState();
  const location = useLocationStore.getState();

  const payload = {
    userId: user.$id,
    name: user.name || '',
    email: user.email,
    role: 'user',
    madhhab: settings.madhhab || DEFAULT_PREFS.madhhab,
    calculationMethod: settings.calculationMethod || DEFAULT_PREFS.calculationMethod,
    city: location.city || DEFAULT_PREFS.city,
    country: location.country || DEFAULT_PREFS.country,
  };

  const permissions = [
    Permission.read(Role.user(user.$id)),
    Permission.update(Role.user(user.$id)),
    Permission.delete(Role.user(user.$id)),
  ];

  try {
    await appwriteDatabases.updateDocument(
      DATABASE_ID,
      USERS_COLLECTION_ID,
      user.$id,
      payload
    );
    return true;
  } catch (err: any) {
    const isNotFound =
      err?.code === 404 ||
      err?.type === 'document_not_found' ||
      String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      try {
        await appwriteDatabases.createDocument(
          DATABASE_ID,
          USERS_COLLECTION_ID,
          user.$id,
          payload,
          permissions
        );
        return true;
      } catch (createErr: any) {
        console.warn('pushPreferencesToAppwrite create failed:', createErr?.message);
        return false;
      }
    }
    console.warn('pushPreferencesToAppwrite update failed:', err?.message);
    return false;
  }
}

/**
 * Fetch user preferences from Appwrite and hydrate the settings/location stores.
 * Called after login and after checkSession succeeds.
 *
 * Strategy: cloud wins if the document exists and has meaningful values.
 * If cloud document missing or has defaults while local has non-defaults (first-time
 * user who changed settings as guest), we push local to cloud instead.
 */
export async function pullPreferencesFromAppwrite(): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  try {
    const doc = (await appwriteDatabases.getDocument(
      DATABASE_ID,
      USERS_COLLECTION_ID,
      user.$id
    )) as any;

    const cloudMadhhab = doc?.madhhab;
    const cloudCalculation = doc?.calculationMethod;
    const cloudCity = doc?.city;
    const cloudCountry = doc?.country;

    const settings = useSettingsStore.getState();
    const location = useLocationStore.getState();

    // Detect "cloud has defaults, local has non-defaults" → guest edited settings first
    const cloudIsDefault =
      (!cloudMadhhab || cloudMadhhab === DEFAULT_PREFS.madhhab) &&
      (!cloudCalculation || cloudCalculation === DEFAULT_PREFS.calculationMethod) &&
      (!cloudCity || cloudCity === DEFAULT_PREFS.city) &&
      (!cloudCountry || cloudCountry === DEFAULT_PREFS.country);

    const localHasCustom =
      settings.madhhab !== DEFAULT_PREFS.madhhab ||
      settings.calculationMethod !== DEFAULT_PREFS.calculationMethod ||
      location.city !== DEFAULT_PREFS.city ||
      location.country !== DEFAULT_PREFS.country;

    if (cloudIsDefault && localHasCustom) {
      // First login after guest edits — push local to cloud
      await pushPreferencesToAppwrite();
      return true;
    }

    // Otherwise, cloud wins — hydrate stores
    if (cloudMadhhab && cloudMadhhab !== settings.madhhab) {
      settings.setMadhhab(cloudMadhhab);
    }
    if (cloudCalculation && cloudCalculation !== settings.calculationMethod) {
      settings.setCalculationMethod(cloudCalculation);
    }
    if (cloudCity && cloudCity !== location.city) {
      useLocationStore.setState({ city: cloudCity });
    }
    if (cloudCountry && cloudCountry !== location.country) {
      useLocationStore.setState({ country: cloudCountry });
    }

    return true;
  } catch (err: any) {
    // Document doesn't exist yet — create it from local state
    const isNotFound =
      err?.code === 404 ||
      err?.type === 'document_not_found' ||
      String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      await pushPreferencesToAppwrite();
      return true;
    }
    console.warn('pullPreferencesFromAppwrite failed:', err?.message);
    return false;
  }
}