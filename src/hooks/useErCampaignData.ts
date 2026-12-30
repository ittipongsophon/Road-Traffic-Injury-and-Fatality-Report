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
import {
  applyPatientCaseDelta,
  createEmptyShiftCounts,
  ErPatientCase,
  ErShiftReport,
  ErSummaryNote,
  generateErCaseCode,
  getErDateCodeForDay,
  getShiftId,
  PatientCaseInput,
  sanitizeShiftCounts,
  ShiftCode,
  ShiftCounts,
} from '../types/erReport';
import { FIELD_LIMITS, sanitizeText, UserProfile } from '../types/report';

const SUMMARY_NOTE_ID = 'ny2570';

function getMillis(val: unknown): number {
  if (!val || typeof val !== 'object') return 0;
  if ('toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function useErCampaignData(
  authReady: boolean,
  uid: string | undefined,
  emailVerified: boolean,
  profile: UserProfile | null,
) {
  const [shifts, setShifts] = useState<ErShiftReport[]>([]);
  const [cases, setCases] = useState<ErPatientCase[]>([]);
  const [summaryNote, setSummaryNote] = useState<ErSummaryNote | null>(null);
  const [loadingShifts, setLoadingShifts] = useState(true);
  const [loadingCases, setLoadingCases] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    if (!authReady) {
      return;
    }

    setLoadingShifts(true);
    setLoadingCases(true);

    const unsubscribes: Array<() => void> = [];

    const shiftQuery =
      !uid || emailVerified
        ? query(collection(db, 'erShiftReports'), where('visibility', '==', 'agency'), limit(50))
        : query(collection(db, 'erShiftReports'), where('updatedByUid', '==', uid), limit(50));

    unsubscribes.push(
      onSnapshot(
        shiftQuery,
        (snap) => {
          setShifts(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ErShiftReport, 'id'>),
            })),
          );
          setLoadingShifts(false);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'erShiftReports');
          } catch (wrapped) {
            setFatalError(wrapped as Error);
          }
        },
      ),
    );

    const casesQuery =
      !uid || emailVerified
        ? query(collection(db, 'erPatientCases'), where('visibility', '==', 'agency'), limit(200))
        : query(collection(db, 'erPatientCases'), where('reporterUid', '==', uid), limit(200));

    unsubscribes.push(
      onSnapshot(
        casesQuery,
        (snap) => {
          const list = snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ErPatientCase, 'id'>),
            }))
            .sort((a, b) => {
              if (b.campaignDay !== a.campaignDay) return b.campaignDay - a.campaignDay;
              return getMillis(b.createdAt) - getMillis(a.createdAt);
            });
          setCases(list);
          setLoadingCases(false);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'erPatientCases');
          } catch (wrapped) {
            setFatalError(wrapped as Error);
          }
        },
      ),
    );

    const noteQuery =
      !uid || emailVerified
        ? query(collection(db, 'erSummaryNotes'), where('visibility', '==', 'agency'), limit(5))
        : query(collection(db, 'erSummaryNotes'), where('updatedByUid', '==', uid), limit(5));

    unsubscribes.push(
      onSnapshot(
        noteQuery,
        (snap) => {
          const found = snap.docs.find((d) => d.id === SUMMARY_NOTE_ID);
          setSummaryNote(found ? (found.data() as ErSummaryNote) : null);
        },
        (error) => {
          try {
            handleFirestoreError(error, OperationType.LIST, 'erSummaryNotes');
          } catch (wrapped) {
            setFatalError(wrapped as Error);
          }
        },
      ),
    );

    return () => {
      unsubscribes.forEach((u) => u());
    };
  }, [authReady, uid, emailVerified]);

  const shiftMap = useMemo(() => {
    const map = new Map<string, ErShiftReport>();
    shifts.forEach((s) => map.set(s.shiftId, s));
    return map;
  }, [shifts]);

  const officerName = sanitizeText(
    profile?.displayName || 'เจ้าหน้าที่ห้องฉุกเฉิน รพ.บุรีรัมย์',
    FIELD_LIMITS.displayNameMax,
  );

  const saveShiftReport = async (
    campaignDay: number,
    shiftCode: ShiftCode,
    rawCounts: ShiftCounts,
  ) => {
    if (!uid) return;
    const reportDate = getErDateCodeForDay(campaignDay);
    const shiftId = getShiftId(reportDate, shiftCode);
    const counts = sanitizeShiftCounts(rawCounts);
    const ref = doc(db, 'erShiftReports', shiftId);
    const path = `erShiftReports/${shiftId}`;

    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          ...counts,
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

  const addPatientCase = async (input: PatientCaseInput) => {
    if (!uid) return;
    const reportDate = getErDateCodeForDay(input.campaignDay);
    const shiftId = getShiftId(reportDate, input.shiftCode);
    const shiftRef = doc(db, 'erShiftReports', shiftId);
    const caseRef = doc(collection(db, 'erPatientCases'));

    try {
      const existingShiftSnap = await getDoc(shiftRef);
      const currentCounts = existingShiftSnap.exists()
        ? (existingShiftSnap.data() as ShiftCounts)
        : createEmptyShiftCounts();
      const updatedCounts = sanitizeShiftCounts(applyPatientCaseDelta(currentCounts, input, 1));

      const batch = writeBatch(db);
      const casePayload: Record<string, unknown> = {
        caseCode: generateErCaseCode(input.campaignDay, input.shiftCode),
        campaignDay: input.campaignDay,
        reportDate,
        shiftCode: input.shiftCode,
        gender: input.gender,
        origin: input.origin,
        outcome: input.outcome,
        vehicle: input.vehicle,
        safetyMeasure: input.safetyMeasure,
        alcohol: input.alcohol,
        transportChannel: input.transportChannel,
        timeSlot: input.timeSlot,
        triageLevel: input.triageLevel,
        injuredRole: input.injuredRole,
        roadType: input.roadType,
        injuredVehicleDetail: input.injuredVehicleDetail,
        counterpartVehicle: input.counterpartVehicle,
        transportBy: input.transportBy,
        referStatus: input.referStatus,
        treatmentOutcome: input.treatmentOutcome,
        note: sanitizeText(input.note, 300),
        visibility: 'agency',
        reporterName: officerName,
        reporterUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const cleanTime = (input.incidentTime || '').trim();
      if (/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(cleanTime)) {
        casePayload.incidentTime = cleanTime;
      }

      if (typeof input.age === 'number' && Number.isFinite(input.age)) {
        const clampedAge = Math.max(0, Math.min(120, Math.round(input.age)));
        casePayload.age = clampedAge;
      }

      const cleanReferDest = sanitizeText(input.referDestination || '', 100);
      if (input.referStatus !== 'none' && cleanReferDest) {
        casePayload.referDestination = cleanReferDest;
      }

      if (typeof input.treatmentDays === 'number' && Number.isFinite(input.treatmentDays)) {
        const clampedDays = Math.max(0, Math.min(365, Math.round(input.treatmentDays)));
        casePayload.treatmentDays = clampedDays;
      }

      batch.set(caseRef, casePayload);

      if (existingShiftSnap.exists()) {
        batch.update(shiftRef, {
          ...updatedCounts,
          updatedByName: officerName,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(shiftRef, {
          shiftId,
          campaignDay: input.campaignDay,
          reportDate,
          shiftCode: input.shiftCode,
          ...updatedCounts,
          visibility: 'agency',
          updatedByName: officerName,
          updatedByUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'erPatientCases/erShiftReports');
    }
  };

  const deletePatientCase = async (patientCase: ErPatientCase) => {
    if (!uid) return;
    const shiftId = getShiftId(patientCase.reportDate, patientCase.shiftCode);
    const shiftRef = doc(db, 'erShiftReports', shiftId);
    const caseRef = doc(db, 'erPatientCases', patientCase.id);

    try {
      const existingShiftSnap = await getDoc(shiftRef);
      const batch = writeBatch(db);
      batch.delete(caseRef);

      if (existingShiftSnap.exists()) {
        const currentCounts = existingShiftSnap.data() as ShiftCounts;
        const decremented = sanitizeShiftCounts(
          applyPatientCaseDelta(currentCounts, patientCase, -1),
        );
        batch.update(shiftRef, {
          ...decremented,
          updatedByName: officerName,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `erPatientCases/${patientCase.id}`);
    }
  };

  const saveSummaryRemarks = async (remarks: string) => {
    if (!uid) return;
    const clean = remarks.trim().slice(0, 1000);
    const ref = doc(db, 'erSummaryNotes', SUMMARY_NOTE_ID);
    const path = `erSummaryNotes/${SUMMARY_NOTE_ID}`;

    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          remarks: clean,
          updatedByName: officerName,
          updatedByUid: uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          noteId: SUMMARY_NOTE_ID,
          remarks: clean,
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

  const clearAll2570Data = async (isAdminUser: boolean) => {
    if (!uid || clearing) return;
    setClearing(true);
    try {
      const batch = writeBatch(db);
      const emptyCounts = createEmptyShiftCounts();

      for (const shift of shifts) {
        const ref = doc(db, 'erShiftReports', shift.id);
        if (isAdminUser) {
          batch.delete(ref);
        } else {
          batch.update(ref, {
            ...emptyCounts,
            updatedByName: officerName,
            updatedByUid: uid,
            updatedAt: serverTimestamp(),
          });
        }
      }

      for (const item of cases) {
        if (isAdminUser || item.reporterUid === uid) {
          batch.delete(doc(db, 'erPatientCases', item.id));
        }
      }

      if (summaryNote) {
        const noteRef = doc(db, 'erSummaryNotes', SUMMARY_NOTE_ID);
        if (isAdminUser) {
          batch.delete(noteRef);
        } else {
          batch.update(noteRef, {
            remarks: '',
            updatedByName: officerName,
            updatedByUid: uid,
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'erShiftReports/erPatientCases/erSummaryNotes');
    } finally {
      setClearing(false);
    }
  };

  return {
    shifts,
    shiftMap,
    cases,
    summaryNote,
    loading: loadingShifts || loadingCases,
    clearing,
    saveShiftReport,
    addPatientCase,
    deletePatientCase,
    saveSummaryRemarks,
    clearAll2570Data,
  };
}
