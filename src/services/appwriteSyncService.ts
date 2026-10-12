import { appwriteDatabases, DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, QAZA_COLLECTION_ID } from '../lib/appwrite';
import { useTrackerStore, TrackerStatus, QazaSummaryState } from '../stores/useTrackerStore';
import { useAuthStore } from '../stores/useAuthStore';
import { Query } from 'appwrite';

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
    updatedAt: new Date().toISOString(),
  };

  try {
    // Attempt update first
    await appwriteDatabases.updateDocument(DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, docId, payload);
    return true;
  } catch (err: any) {
    if (err?.code === 404) {
      // Document does not exist yet; create it
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, PRAYER_LOGS_COLLECTION_ID, docId, payload);
        return true;
      } catch (createErr) {
        console.warn('Appwrite create prayer log note:', createErr);
        return false;
      }
    }
    console.warn('Appwrite update prayer log note:', err);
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
    fajr: summary.fajr || 0,
    zuhr: summary.zuhr || 0,
    asr: summary.asr || 0,
    maghrib: summary.maghrib || 0,
    isha: summary.isha || 0,
    witr: summary.witr || 0,
    dailyTarget: summary.dailyTarget || 1,
    totalCompleted: summary.totalCompleted || 0,
    updatedAt: new Date().toISOString(),
  };

  try {
    await appwriteDatabases.updateDocument(DATABASE_ID, QAZA_COLLECTION_ID, docId, payload);
    return true;
  } catch (err: any) {
    if (err?.code === 404) {
      try {
        await appwriteDatabases.createDocument(DATABASE_ID, QAZA_COLLECTION_ID, docId, payload);
        return true;
      } catch (createErr) {
        console.warn('Appwrite create qaza summary note:', createErr);
        return false;
      }
    }
    console.warn('Appwrite update qaza summary note:', err);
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
