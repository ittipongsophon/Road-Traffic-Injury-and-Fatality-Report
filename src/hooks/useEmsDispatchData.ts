import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { getErDateCodeForDay, getShiftId, ShiftCode } from '../types/erReport';
import {
  createEmptyEmsDispatchCounts,
  EmsDispatchInput,
  EmsDispatchReport,
  sanitizeEmsDispatchCounts,
} from '../types/emsDispatch';
import { FIELD_LIMITS, sanitizeText, UserProfile } from '../types/report';

export function useEmsDispatchData(
  authReady: boolean,
  uid: string | undefined,
  emailVerified: boolean,
  profile: UserProfile | null,
) {
  const [reports, setReports] = useState<EmsDispatchReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    if (!authReady) return;
    setLoading(true);

    const dispatchQuery =
      !uid || emailVerified
        ? query(collection(db, 'emsDispatchReports'), where('visibility', '==', 'agency'), limit(50))
        : query(collection(db, 'emsDispatchReports'), where('updatedByUid', '==', uid), limit(50));

    const unsubscribe = onSnapshot(
      dispatchQuery,
      (snap) => {
        setReports(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<EmsDispatchReport, 'id'>),
          })),
        );
        setLoading(false);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'emsDispatchReports');
        } catch (wrapped) {
          setFatalError(wrapped as Error);
        }
      },
    );

    return () => unsubscribe();
  }, [authReady, uid, emailVerified]);

  const dispatchMap = useMemo(() => {
    const map = new Map<string, EmsDispatchReport>();
    reports.forEach((r) => map.set(r.shiftId, r));
    return map;
  }, [reports]);

  const officerName = sanitizeText(
    profile?.displayName || 'เจ้าหน้าที่ศูนย์ 1669 รพ.บุรีรัมย์',
    FIELD_LIMITS.displayNameMax,
  );

  const saveEmsDispatchShift = async (
    campaignDay: number,
    shiftCode: ShiftCode,
    input: EmsDispatchInput,
  ) => {
    if (!uid) return;
    const reportDate = getErDateCodeForDay(campaignDay);
    const shiftId = getShiftId(reportDate, shiftCode);
    const counts = sanitizeEmsDispatchCounts(input);
    const summarizerName = sanitizeText(input.summarizerName || '', 60);
    const ref = doc(db, 'emsDispatchReports', shiftId);
    const path = `emsDispatchReports/${shiftId}`;

    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          ...counts,
          summarizerName,
          updatedByName: officerName,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          shiftId,
          campaignDay,
          reportDate,
          shiftCode,
          ...counts,
          summarizerName,
          visibility: 'agency',
          updatedByName: officerName,
          updatedByUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const clearEmsDispatchData = async (isAdminUser: boolean) => {
    if (!uid || reports.length === 0) return;
    const batch = writeBatch(db);
    const emptyCounts = createEmptyEmsDispatchCounts();

    for (const item of reports) {
      const ref = doc(db, 'emsDispatchReports', item.id);
      if (isAdminUser) {
        batch.delete(ref);
      } else {
        batch.update(ref, {
          ...emptyCounts,
          summarizerName: '',
          updatedByName: officerName,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        });
      }
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'emsDispatchReports');
    }
  };

  return {
    dispatchReports: reports,
    dispatchMap,
    loadingDispatch: loading,
    saveEmsDispatchShift,
    clearEmsDispatchData,
  };
}
