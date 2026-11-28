import { DATABASE_ID, USERS_COLLECTION_ID } from '../lib/appwrite';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useLocationStore } from '../stores/useLocationStore';
import { useAuthStore } from '../stores/useAuthStore';

const DEFAULT_PREFS = {
  madhhab: 'hanafi',
  calculationMethod: 'Karachi',
  city: 'Delhi',
  country: 'India',
};

async function dbCall(body: any): Promise<any> {
  const res = await fetch('/api/appwrite-data', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, databaseId: DATABASE_ID }),
  });
  const json = await res.json();
  if (!res.ok) {
    const err: any = new Error(json?.error || 'DB call failed');
    err.type = json?.type;
    err.code = json?.code;
    err.isNotFound = json?.isNotFound;
    throw err;
  }
  return json.result;
}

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

  try {
    await dbCall({
      op: 'update',
      collectionId: USERS_COLLECTION_ID,
      documentId: user.$id,
      data: payload,
    });
    return true;
  } catch (err: any) {
    if (err?.isNotFound) {
      try {
        await dbCall({
          op: 'create',
          collectionId: USERS_COLLECTION_ID,
          documentId: user.$id,
          data: payload,
          userId: user.$id,
        });
        return true;
      } catch (createErr: any) {
        console.warn('pushPreferences create failed:', createErr?.message);
        return false;
      }
    }
    console.warn('pushPreferences update failed:', err?.message);
    return false;
  }
}

export async function pullPreferencesFromAppwrite(): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  try {
    const doc = await dbCall({
      op: 'get',
      collectionId: USERS_COLLECTION_ID,
      documentId: user.$id,
    });

    const cloudMadhhab = doc?.madhhab;
    const cloudCalculation = doc?.calculationMethod;
    const cloudCity = doc?.city;
    const cloudCountry = doc?.country;

    const settings = useSettingsStore.getState();
    const location = useLocationStore.getState();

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
      await pushPreferencesToAppwrite();
      return true;
    }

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
    if (err?.isNotFound) {
      await pushPreferencesToAppwrite();
      return true;
    }
    console.warn('pullPreferences failed:', err?.message);
    return false;
  }
}