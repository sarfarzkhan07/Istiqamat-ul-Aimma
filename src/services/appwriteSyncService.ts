import {
  DATABASE_ID,
  PRAYER_LOGS_COLLECTION_ID,
  QAZA_COLLECTION_ID,
  USER_PROFILES_COLLECTION_ID,
  USERS_COLLECTION_ID,
  TASBEEH_COLLECTION_ID,
} from '../lib/appwrite';
import {
  useTrackerStore,
  isTombstoned,
  TrackerStatus,
  QazaSummaryState,
} from '../stores/useTrackerStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useLocationStore } from '../stores/useLocationStore';
import { calculateQazaBacklogFromBirthdate } from '../utils/qazaCalculator';
import { formatQazaDocId, isSeededQazaDoc } from '../utils/qazaProfile';

async function dbCall(body: any): Promise<any> {
  // In Node / Vitest environments without a live HTTP server, use appwriteDatabases directly
  if (typeof window === 'undefined' || process?.env?.NODE_ENV === 'test') {
    const { appwriteDatabases } = await import('../lib/appwrite');
    const dbId = body.databaseId || DATABASE_ID;
    if (body.op === 'get') {
      return await appwriteDatabases.getDocument(dbId, body.collectionId, body.documentId);
    }
    if (body.op === 'list') {
      return await appwriteDatabases.listDocuments(dbId, body.collectionId);
    }
    if (body.op === 'create') {
      return await appwriteDatabases.createDocument(dbId, body.collectionId, body.documentId, body.data);
    }
    if (body.op === 'update') {
      return await appwriteDatabases.updateDocument(dbId, body.collectionId, body.documentId, body.data);
    }
  }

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

async function upsertDocument(
  collectionId: string,
  documentId: string,
  data: Record<string, any>,
  userId: string
): Promise<boolean> {
  try {
    await dbCall({ op: 'update', collectionId, documentId, data });
    return true;
  } catch (err: any) {
    if (err?.isNotFound) {
      try {
        await dbCall({ op: 'create', collectionId, documentId, data, userId });
        return true;
      } catch (createErr: any) {
        console.warn(`[upsert] create ${collectionId} failed:`, createErr?.message);
        return false;
      }
    }
    console.warn(`[upsert] update ${collectionId} failed:`, err?.message);
    return false;
  }
}

export async function saveUserProfileToAppwrite(
  user: { $id: string; email: string; name?: string },
  extra?: { gender?: string; bulughDate?: string; birthdate?: string }
): Promise<boolean> {
  const docId = user.$id;

  const profilePayload: Record<string, any> = {
    userId: user.$id,
    name: user.name || '',
    email: user.email,
  };
  if (extra?.bulughDate) profilePayload.bulughDate = extra.bulughDate;
  if (extra?.birthdate) profilePayload.birthdate = extra.birthdate;
  if (extra?.gender) profilePayload.gender = extra.gender;

  await upsertDocument(USER_PROFILES_COLLECTION_ID, docId, profilePayload, user.$id);

  const settings = useSettingsStore.getState();
  const location = useLocationStore.getState();

  const usersTablePayload = {
    userId: user.$id,
    name: user.name || '',
    email: user.email,
    role: 'user',
    country: location.country || '',
    city: location.city || '',
    calculationMethod: settings.calculationMethod || 'Karachi',
    madhhab: settings.madhhab || 'hanafi',
  };

  await upsertDocument(USERS_COLLECTION_ID, docId, usersTablePayload, user.$id);

  return true;
}

export async function fetchUserProfileFromAppwrite(): Promise<{
  birthdate?: string;
  bulughDate?: string;
  gender?: string;
  balighAge?: number;
} | null> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return null;

  try {
    const doc = await dbCall({
      op: 'get',
      collectionId: USER_PROFILES_COLLECTION_ID,
      documentId: user.$id,
    });
    if (!doc) return null;

    const birthdate = typeof doc.birthdate === 'string' ? doc.birthdate.trim() : '';
    const bulughDate = typeof doc.bulughDate === 'string' ? doc.bulughDate.trim() : '';
    const gender = typeof doc.gender === 'string' ? doc.gender.trim().toLowerCase() : '';

    let balighAge: number | undefined;
    if (gender === 'female') balighAge = 8;
    else if (gender === 'male') balighAge = 15;
    else if (birthdate && bulughDate) {
      const birthYear = parseInt(birthdate.slice(0, 4), 10);
      const bulughYear = parseInt(bulughDate.slice(0, 4), 10);
      if (Number.isFinite(birthYear) && Number.isFinite(bulughYear)) {
        const diff = bulughYear - birthYear;
        if (diff === 8 || diff === 9) balighAge = 8;
        else if (diff === 15 || diff === 12) balighAge = diff;
      }
    }

    if (birthdate && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('user_birthdate_' + user.$id, birthdate);
        if (balighAge) localStorage.setItem('user_baligh_age_' + user.$id, String(balighAge));
      } catch {}
    }

    if (birthdate || balighAge) {
      useAuthStore.setState((prev) => ({
        birthdate: birthdate || prev.birthdate,
        balighAge: balighAge || prev.balighAge,
        isBirthdateModalOpen: birthdate ? false : prev.isBirthdateModalOpen,
      }));
    }

    return { birthdate, bulughDate, gender, balighAge };
  } catch {
    return null;
  }
}

export async function saveDailyPrayerToAppwrite(
  date: string,
  records: Record<string, TrackerStatus>,
  safarQaza: Record<string, boolean> = {}
): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  // A date the local migration purged must never be written back to the cloud.
  if (isTombstoned(date)) return false;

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

  return await upsertDocument(PRAYER_LOGS_COLLECTION_ID, docId, payload, user.$id);
}

export async function saveQazaSummaryToAppwrite(summary: QazaSummaryState): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  const docId = formatQazaDocId(user.$id);

  const payload = {
    userId: user.$id,
    fajr: Math.round(Number(summary.fajr) || 0),
    zuhr: Math.round(Number(summary.zuhr) || 0),
    asr: Math.round(Number(summary.asr) || 0),
    maghrib: Math.round(Number(summary.maghrib) || 0),
    isha: Math.round(Number(summary.isha) || 0),
    witr: Math.round(Number(summary.witr) || 0),
    dailyTarget: Math.round(Number(summary.dailyTarget) || 1),
    totalCompleted: Math.round(Number(summary.totalCompleted) || 0),
    updatedAt: new Date().toISOString(),
  };

  return await upsertDocument(QAZA_COLLECTION_ID, docId, payload, user.$id);
}

export async function fetchUserTrackerFromAppwrite(): Promise<boolean> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return false;

  try {
    const logsRes = await dbCall({
      op: 'list',
      collectionId: PRAYER_LOGS_COLLECTION_ID,
      queries: [
        ['equal', 'userId', user.$id],
        ['limit', 100],
        ['orderDesc', 'date'],
      ],
    });

    if (logsRes.documents?.length > 0) {
      const recordsByDate: Record<string, Record<string, TrackerStatus>> = {};
      const safarQazaByDate: Record<string, Record<string, boolean>> = {};

      for (const doc of logsRes.documents as any[]) {
        if (!doc.date) continue;

        // Never resurrect a day the local migration deliberately purged.
        if (isTombstoned(doc.date)) continue;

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

      useTrackerStore.setState((prev) => ({
        recordsByDate: { ...prev.recordsByDate, ...recordsByDate },
        safarQazaByDate: { ...prev.safarQazaByDate, ...safarQazaByDate },
      }));
    } else {
      useTrackerStore.setState({
        recordsByDate: {},
        safarQazaByDate: {},
      });
    }

    const qazaDocId = formatQazaDocId(user.$id);
    const fallbackInitFromBirthdate = async () => {
      const { birthdate: currentDob, balighAge: currentBalighAge } = useAuthStore.getState();
      if (currentDob) {
        const calc = calculateQazaBacklogFromBirthdate(currentDob, currentBalighAge || 15);
        const initializedSummary: QazaSummaryState = {
          ...calc.summary,
          dailyTarget: 3,
          totalCompleted: 0,
        };
        useTrackerStore.getState().setQazaCounts(initializedSummary);
        await saveQazaSummaryToAppwrite(useTrackerStore.getState().qazaSummary).catch(() => {});
        return;
      }
      useTrackerStore.getState().setQazaCounts({
        fajr: 0,
        zuhr: 0,
        asr: 0,
        maghrib: 0,
        isha: 0,
        witr: 0,
        dailyTarget: 3,
        totalCompleted: 0,
      });
    };

    try {
      const qazaDoc = await dbCall({
        op: 'get',
        collectionId: QAZA_COLLECTION_ID,
        documentId: qazaDocId,
      });

      // Accept server values without echoing a redundant write-back
      if (qazaDoc && !isSeededQazaDoc(qazaDoc)) {
        useTrackerStore.getState().hydrateQazaSummaryFromServer({
          fajr: qazaDoc.fajr ?? 0,
          zuhr: qazaDoc.zuhr ?? 0,
          asr: qazaDoc.asr ?? 0,
          maghrib: qazaDoc.maghrib ?? 0,
          isha: qazaDoc.isha ?? 0,
          witr: qazaDoc.witr ?? 0,
          dailyTarget: qazaDoc.dailyTarget ?? 3,
          totalCompleted: qazaDoc.totalCompleted ?? 0,
        });
      } else {
        await fallbackInitFromBirthdate();
      }
    } catch {
      // Document does not exist yet -> initialize from user's DOB if available, otherwise 0
      await fallbackInitFromBirthdate();
    }

    return true;
  } catch (err) {
    console.warn('fetchUserTracker note:', err);
    return false;
  }
}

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
  };

  return await upsertDocument(TASBEEH_COLLECTION_ID, docId, payload, user.$id);
}

export async function resetTasbeehInAppwrite(
  dhikrName: string = 'SubhanAllahi wa bihamdihi',
  target: number = 100
): Promise<boolean> {
  return await saveTasbeehToAppwrite(0, dhikrName, target);
}

export async function fetchUserTasbeehFromAppwrite(
  _dhikrName?: string
): Promise<{ count: number; target?: number; dhikrName?: string } | null> {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user) return null;

  const docId = `tasbeeh_${user.$id}`.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);

  try {
    const doc = await dbCall({
      op: 'get',
      collectionId: TASBEEH_COLLECTION_ID,
      documentId: docId,
    });
    if (doc && typeof doc.count === 'number') {
      return { count: doc.count, target: doc.target, dhikrName: doc.dhikrName };
    }
  } catch {
    try {
      const res = await dbCall({
        op: 'list',
        collectionId: TASBEEH_COLLECTION_ID,
        queries: [['equal', 'userId', user.$id], ['limit', 1]],
      });
      if (res.documents?.length > 0) {
        const first = res.documents[0];
        return { count: first.count ?? 0, target: first.target, dhikrName: first.dhikrName };
      }
    } catch {}
  }

  return null;
}

export async function saveUserBirthdateToAppwrite(
  userId: string,
  birthdate: string,
  balighAge: number = 15
): Promise<boolean> {
  try {
    // DST-proof local calendar Bulugh calculation
    const { bulughDate: bulughDateStr } = calculateQazaBacklogFromBirthdate(birthdate, balighAge);

    const gender = balighAge === 8 ? 'female' : 'male';

    await upsertDocument(
      USER_PROFILES_COLLECTION_ID,
      userId,
      { userId, birthdate, bulughDate: bulughDateStr, gender },
      userId
    );

    return true;
  } catch (err: any) {
    console.warn('saveUserBirthdateToAppwrite:', err?.message);
    return false;
  }
}