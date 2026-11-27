import { appwriteDatabases, DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, QAZA_COLLECTION_ID, USER_PROFILES_COLLECTION_ID, USERS_COLLECTION_ID, TASBEEH_COLLECTION_ID } from '../lib/appwrite';
import { useTrackerStore, TrackerStatus, QazaSummaryState } from '../stores/useTrackerStore';
import { useAuthStore } from '../stores/useAuthStore';
import { Query, Permission, Role } from 'appwrite';

/**
 * Saves or updates a user profile document in Appwrite Database
 */
export async function saveUserProfileToAppwrite(
  user: { $id: string; email: string; name?: string },
  extra?: { gender?: string; bulughDate?: string; birthdate?: string }
): Promise<boolean> {
  const docId = user.$id;
  const permissions = [
    Permission.read(Role.user(user.$id)),
    Permission.update(Role.user(user.$id)),
    Permission.delete(Role.user(user.$id)),
  ];

  // 1. Sync to user_profiles (6ad8f3400025628037d3)
  const profilePayload = {
    userId: user.$id,
    name: user.name || '',
    email: user.email,
    bulughDate: extra?.bulughDate || '',
    birthdate: extra?.birthdate || '',
    gender: extra?.gender || '',
  };

  try {
    await appwriteDatabases.updateDocument(DATABASE_ID, USER_PROFILES_COLLECTION_ID, docId, profilePayload);
    console.log('✅ user_profiles updated in Appwrite Database');
  } catch (err: any) {
    const isNotFound = err?.code === 404 || err?.type === 'document_not_found' || String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, USER_PROFILES_COLLECTION_ID, docId, profilePayload, permissions);
        console.log('✅ user_profiles created in Appwrite Database for:', user.email);
      } catch (createErr: any) {
        console.error('❌ Appwrite create user_profiles error:', createErr?.message || createErr);
      }
    }
  }

  // 2. Also sync to users table (6ace27570014be452006)
  const usersTablePayload = {
    userId: user.$id,
    name: user.name || '',
    email: user.email,
    role: 'user',
    country: '',
    city: '',
    calculationMethod: 'Karachi',
    madhhab: 'Hanafi',
  };

  try {
    await appwriteDatabases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, docId, usersTablePayload);
    console.log('✅ users table updated in Appwrite Database');
  } catch (err: any) {
    const isNotFound = err?.code === 404 || err?.type === 'document_not_found' || String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, USERS_COLLECTION_ID, docId, usersTablePayload, permissions);
        console.log('✅ users table created in Appwrite Database for:', user.email);
      } catch (createErr: any) {
        console.error('❌ Appwrite create users table error:', createErr?.message || createErr);
      }
    }
  }

  return true;
}

/**
 * Saves or updates a single day's prayer statuses in Appwrite Cloud
 */
export async function saveDailyPrayerToAppwrite(
  date: string,
  records: Record<string, TrackerStatus>,
  safarQaza: Record<string, boolean> = {}
): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  const docId = `${user.$id}_${date}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);

  const payload = {
    userId: user.$id,
    date,
    fajr: records.fajr || 'NONE',
    zuhr: records.zuhr || 'NONE',
    asr: records.asr || 'NONE',
    maghrib: records.maghrib || 'NONE',
    isha: records.isha || 'NONE',
    safarQazaFlags: JSON.stringify(safarQaza),
  };

  const permissions = [
    Permission.read(Role.user(user.$id)),
    Permission.update(Role.user(user.$id)),
    Permission.delete(Role.user(user.$id)),
  ];

  try {
    // Attempt update first
    await appwriteDatabases.updateDocument(DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, docId, payload);
    return true;
  } catch (err: any) {
    const isNotFound = err?.code === 404 || err?.type === 'document_not_found' || String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, docId, payload, permissions);
        return true;
      } catch (createErr: any) {
        console.error('❌ Appwrite create prayer log error:', createErr?.message || createErr);
        return false;
      }
    }
    console.error('❌ Appwrite update prayer log error:', err?.message || err);
    return false;
  }
}

/**
 * Saves or updates user's Qaza summary in Appwrite Cloud
 */
export async function saveQazaSummaryToAppwrite(summary: QazaSummaryState): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  const docId = `qaza_${user.$id}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);

  const payload = {
    userId: user.$id,
    fajr: Math.round(Number(summary.fajr) || 0),
    zuhr: Math.round(Number(summary.zuhr) || 0),
    asr: Math.round(Number(summary.asr) || 0),
    maghrib: Math.round(Number(summary.maghrib) || 0),
    isha: Math.round(Number(summary.isha) || 0),
    witr: Math.round(Number(summary.witr) || 0),
    dailyTarget: Math.round(Number(summary.dailyTarget) || 1),
  };

  const permissions = [
    Permission.read(Role.user(user.$id)),
    Permission.update(Role.user(user.$id)),
    Permission.delete(Role.user(user.$id)),
  ];

  try {
    await appwriteDatabases.updateDocument(DATABASE_ID, QAZA_COLLECTION_ID, docId, payload);
    return true;
  } catch (err: any) {
    const isNotFound = err?.code === 404 || err?.type === 'document_not_found' || String(err?.message || '').toLowerCase().includes('not be found');
    if (isNotFound) {
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, QAZA_COLLECTION_ID, docId, payload, permissions);
        return true;
      } catch (createErr: any) {
        console.error('❌ Appwrite create qaza summary error:', createErr?.message || createErr);
        return false;
      }
    }
    console.error('❌ Appwrite update qaza summary error:', err?.message || err);
    return false;
  }
}

/**
 * Pulls all saved prayer records and Qaza counters from Appwrite for the logged-in user
 */
export async function fetchUserTrackerFromAppwrite(): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  try {
    // 1. Fetch recent prayer records (up to 100 days)
    const logsRes = await appwriteDatabases.listDocuments(
      DATABASE_ID,
      PRAYER_LOGS_COLLECTION_ID,
      [Query.equal('userId', user.$id), Query.limit(100), Query.orderDesc('date')]
    );

    if (logsRes.documents.length > 0) {
      const recordsByDate: Record<string, Record<string, TrackerStatus>> = {};
      const safarQazaByDate: Record<string, Record<string, boolean>> = {};

      for (const doc of logsRes.documents as any[]) {
        if (doc.date) {
          recordsByDate[doc.date] = {
            fajr: doc.fajr || 'NONE',
            zuhr: doc.zuhr || 'NONE',
            asr: doc.asr || 'NONE',
            maghrib: doc.maghrib || 'NONE',
            isha: doc.isha || 'NONE',
          };

          if (doc.safarQazaFlags) {
            try {
              safarQazaByDate[doc.date] = JSON.parse(doc.safarQazaFlags);
            } catch {}
          }
        }
      }

      // Merge with local store
      useTrackerStore.setState((prev) => ({
        recordsByDate: { ...prev.recordsByDate, ...recordsByDate },
        safarQazaByDate: { ...prev.safarQazaByDate, ...safarQazaByDate },
      }));
    }

    // 2. Fetch Qaza summary
    const docId = `qaza_${user.$id}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);
    try {
      const qazaDoc = (await appwriteDatabases.getDocument(
        DATABASE_ID,
        QAZA_COLLECTION_ID,
        docId
      )) as any;

      if (qazaDoc) {
        useTrackerStore.getState().setQazaCounts({
          fajr: qazaDoc.fajr ?? 0,
          zuhr: qazaDoc.zuhr ?? 0,
          asr: qazaDoc.asr ?? 0,
          maghrib: qazaDoc.maghrib ?? 0,
          isha: qazaDoc.isha ?? 0,
          witr: qazaDoc.witr ?? 0,
          dailyTarget: qazaDoc.dailyTarget ?? 3,
          totalCompleted: qazaDoc.totalCompleted ?? 0,
        });
      }
    } catch {}

    return true;
  } catch (err) {
    console.warn('Appwrite fetchUserTracker note:', err);
    return false;
  }
}

/**
 * Saves or updates user's tasbeeh count in Appwrite Cloud (debounced by caller)
 * Collection: tasbeeh (or configured TASBEEH_COLLECTION_ID)
 * Fields: userId, count, target (optional), dhikrName, updatedAt
 */
export async function saveTasbeehToAppwrite(
  count: number,
  dhikrName: string = 'SubhanAllahi wa bihamdihi',
  target: number = 100
): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  const docId = `tasbeeh_${user.$id}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);
  const payload = {
    userId: user.$id,
    count: Math.max(0, Math.round(Number(count) || 0)),
    target: Math.max(0, Math.round(Number(target) || 0)),
    dhikrName,
    updatedAt: new Date().toISOString(),
  };

  const permissions = [
    Permission.read(Role.user(user.$id)),
    Permission.update(Role.user(user.$id)),
    Permission.delete(Role.user(user.$id)),
  ];

  try {
    await appwriteDatabases.updateDocument(DATABASE_ID, TASBEEH_COLLECTION_ID, docId, payload);
    return true;
  } catch (err: any) {
    const isNotFound =
      err?.code === 404 ||
      err?.type === 'document_not_found' ||
      String(err?.message || '').toLowerCase().includes('not be found') ||
      String(err?.message || '').toLowerCase().includes('could not be found');
    if (isNotFound) {
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, TASBEEH_COLLECTION_ID, docId, payload, permissions);
        return true;
      } catch (createErr: any) {
        console.warn('Appwrite create tasbeeh document note:', createErr?.message || createErr);
        return false;
      }
    }
    console.warn('Appwrite update tasbeeh document note:', err?.message || err);
    return false;
  }
}

/**
 * Resets user's tasbeeh count to 0 in Appwrite Cloud
 */
export async function resetTasbeehInAppwrite(
  dhikrName: string = 'SubhanAllahi wa bihamdihi',
  target: number = 100
): Promise<boolean> {
  return await saveTasbeehToAppwrite(0, dhikrName, target);
}

/**
 * Fetches latest tasbeeh count from Appwrite Cloud for logged in user
 */
export async function fetchUserTasbeehFromAppwrite(
  dhikrName?: string
): Promise<{ count: number; target?: number; dhikrName?: string } | null> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return null;

  const docId = `tasbeeh_${user.$id}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);

  try {
    const doc = (await appwriteDatabases.getDocument(
      DATABASE_ID,
      TASBEEH_COLLECTION_ID,
      docId
    )) as any;

    if (doc && typeof doc.count === 'number') {
      return {
        count: doc.count,
        target: doc.target,
        dhikrName: doc.dhikrName,
      };
    }
  } catch (err: any) {
    try {
      const res = await appwriteDatabases.listDocuments(
        DATABASE_ID,
        TASBEEH_COLLECTION_ID,
        [Query.equal('userId', user.$id), Query.limit(1)]
      );
      if (res.documents.length > 0) {
        const firstDoc = res.documents[0] as any;
        return {
          count: firstDoc.count ?? 0,
          target: firstDoc.target,
          dhikrName: firstDoc.dhikrName,
        };
      }
    } catch {
      // safe fallback
    }
  }

  return null;
}

/**
 * Persists birthdate and baligh age to Appwrite Preferences and User Profile
 */
export async function saveUserBirthdateToAppwrite(
  userId: string,
  birthdate: string,
  balighAge: number = 15
): Promise<boolean> {
  try {
    const { appwriteAccount } = await import('../lib/appwrite');
    try {
      const current = await appwriteAccount.get();
      await appwriteAccount.updatePrefs({
        ...(current.prefs || {}),
        birthdate,
        balighAge,
      });
      console.log('✅ Birthdate successfully saved to Appwrite user prefs');
    } catch (e: any) {
      console.warn('Appwrite account updatePrefs note:', e?.message || e);
    }

    try {
      const birthDateObj = new Date(birthdate);
      const bulughDateObj = new Date(birthDateObj);
      bulughDateObj.setFullYear(bulughDateObj.getFullYear() + balighAge);
      const bulughDateStr = bulughDateObj.toISOString().split('T')[0];

      await appwriteDatabases.updateDocument(
        DATABASE_ID,
        USER_PROFILES_COLLECTION_ID,
        userId,
        {
          birthdate,
          bulughDate: bulughDateStr,
        }
      );
      console.log('✅ Birthdate successfully synced to user_profiles collection');
    } catch (docErr: any) {
      // document might not exist yet or collections in sandbox
    }

    return true;
  } catch (err: any) {
    console.warn('saveUserBirthdateToAppwrite warning:', err?.message || err);
    return false;
  }
}

