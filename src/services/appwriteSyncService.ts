import { appwriteDatabases, DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, QAZA_COLLECTION_ID, USER_PROFILES_COLLECTION_ID, USERS_COLLECTION_ID } from '../lib/appwrite';
import { useTrackerStore, TrackerStatus, QazaSummaryState } from '../stores/useTrackerStore';
import { useAuthStore } from '../stores/useAuthStore';
import { Query, Permission, Role } from 'appwrite';

/**
 * Saves or updates a user profile document in Appwrite Database
 */
export async function saveUserProfileToAppwrite(
  user: { $id: string; email: string; name?: string },
  extra?: { gender?: string; bulughDate?: string }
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
