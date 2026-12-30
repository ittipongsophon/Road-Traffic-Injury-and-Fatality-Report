import {
  buildForm2DailyRow,
  createEmptyShiftCounts,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  ErPatientCase,
  ErShiftReport,
  getShiftId,
  getShiftPatientTotal,
  ShiftCode,
  sumShiftCounts,
  TREATMENT_OUTCOME_LABELS,
  TreatmentOutcomeCode,
} from '../types/erReport';
import {
  computeEmsCallStatTotal,
  computeEmsUnitsGrandTotal,
  computeMueangEmsTotals,
  createEmptyEmsDispatchCounts,
  EmsDispatchReport,
} from '../types/emsDispatch';
import { NY2569_SUMMARY_METRICS } from '../data/ny2569Data';
import { buildEmsDispatchAnalytics, EmsDispatchAnalytics } from './emsDispatchStats';

export interface EdCombinedDailyItem {
  day: number;
  dateCode: string;
  dateLabel: string;
  shortLabel: string;
  erPatients: number;
  erMueang: number;
  erRefer: number;
  erAdmit: number;
  erDc: number;
  erDead: number;
  emsUnitsOut: number;
  emsMueangOut: number;
  emsCommunityOut: number;
  call1669: number;
  callStatTotal: number;
}

export interface EdCombinedShiftItem {
  code: ShiftCode;
  shortLabel: string;
  fullLabel: string;
  hours: string;
  erRecordedDays: number;
  erPatients: number;
  erAdmit: number;
  erDead: number;
  emsRecordedDays: number;
  emsUnitsOut: number;
  emsMueangAdmit: number;
  call1669: number;
}

export interface EdCombinedAnalytics {
  er: {
    recordedShiftsCount: number;
    totalPossibleShifts: number;
    recordedCasesCount: number;
    totalPatients: number;
    totalInjured: number;
    injuredMale: number;
    injuredFemale: number;
    totalDead: number;
    deadMale: number;
    deadFemale: number;
    mueangDeadMale: number;
    mueangDeadFemale: number;
    mueangDeadTotal: number;
    referDeadTotal: number;
    fatalOutcomeBreakdown: Array<{ key: TreatmentOutcomeCode; label: string; count: number }>;
    ny2569TotalDead: number;
    mueangTotal: number;
    referTotal: number;
    totalAdmit: number;
    totalDc: number;
    admitRatePct: number;
    alcoholYes: number;
    measureNone: number;
    criticalCount: number;
    emergencyCount: number;
    vehicleMC: number;
    vehicleTotal: number;
    ny2569TotalPatients: number;
    diffFrom2569: number;
    diffFrom2569Pct: number;
  };
  ems: EmsDispatchAnalytics;
  dailySeries: EdCombinedDailyItem[];
  shiftSeries: EdCombinedShiftItem[];
  totalDepartmentTouchpoints: number;
}

export function buildEdCombinedAnalytics(
  shifts: ErShiftReport[],
  shiftMap: Map<string, ErShiftReport>,
  cases: ErPatientCase[],
  dispatchMap: Map<string, EmsDispatchReport>,
): EdCombinedAnalytics {
  const erSum = sumShiftCounts(shifts);
  const ems = buildEmsDispatchAnalytics(dispatchMap);

  const injuredMale = erSum.injuredMale;
  const injuredFemale = erSum.injuredFemale;
  const totalInjured = injuredMale + injuredFemale;
  const deadMale = erSum.deadMale;
  const deadFemale = erSum.deadFemale;
  const totalDead = deadMale + deadFemale;
  const mueangDeadMale = erSum.mueangDeadMale;
  const mueangDeadFemale = erSum.mueangDeadFemale;
  const mueangDeadTotal = mueangDeadMale + mueangDeadFemale;
  const referDeadTotal = erSum.referDead;
  const totalPatients = totalInjured + totalDead;

  const fatalOutcomeKeys: TreatmentOutcomeCode[] = [
    'dead_scene',
    'dead_transit',
    'dead_er',
    'dead_refer',
    'dead_ward_24h',
    'dead_ward_30d',
  ];
  const fatalOutcomeBreakdown = fatalOutcomeKeys.map((key) => ({
    key,
    label: TREATMENT_OUTCOME_LABELS[key],
    count: cases.filter((c) => c.treatmentOutcome === key).length,
  }));

  const mueangTotal =
    erSum.mueangInjuredMale +
    erSum.mueangInjuredFemale +
    erSum.mueangDeadMale +
    erSum.mueangDeadFemale;
  const referTotal = erSum.referMale + erSum.referFemale;

  const totalAdmit = erSum.admitMueangMale + erSum.admitMueangFemale + erSum.referAdmit;
  const totalDc = erSum.dcMueangMale + erSum.dcMueangFemale + erSum.referDc;
  const admitRatePct = totalPatients > 0 ? (totalAdmit / totalPatients) * 100 : 0;

  const vehicleTotal =
    erSum.vehiclePedestrian +
    erSum.vehicleBicycle +
    erSum.vehicleMC +
    erSum.vehicleCar +
    erSum.vehiclePickup +
    erSum.vehicleOther;

  const criticalCount = cases.filter((c) => c.triageLevel === 'critical').length;
  const emergencyCount = cases.filter((c) => c.triageLevel === 'emergency').length;

  const ny2569TotalPatients = NY2569_SUMMARY_METRICS.totalPatients;
  const diffFrom2569 = totalPatients - ny2569TotalPatients;
  const diffFrom2569Pct =
    ny2569TotalPatients > 0 ? (diffFrom2569 / ny2569TotalPatients) * 100 : 0;

  const dailySeries: EdCombinedDailyItem[] = ER_CAMPAIGN_DAYS.map((day, idx) => {
    const erRow = buildForm2DailyRow(day, shiftMap);
    const emsDay = ems.dailySeries[idx];

    return {
      day: day.day,
      dateCode: day.dateCode,
      dateLabel: day.form2Label,
      shortLabel: day.shortLabel,
      erPatients: erRow.shiftTotal,
      erMueang: erRow.mueangCount,
      erRefer: erRow.referCount,
      erAdmit: erRow.admit,
      erDc: erRow.dc,
      erDead: erRow.dead,
      emsUnitsOut: emsDay.unitsTotal,
      emsMueangOut: emsDay.mueangOutTotal,
      emsCommunityOut: emsDay.communityTotal,
      call1669: emsDay.call1669,
      callStatTotal: emsDay.callStatTotal,
    };
  });

  const shiftSeries: EdCombinedShiftItem[] = ER_SHIFTS.map((shift) => {
    let erRecordedDays = 0;
    let erPatients = 0;
    let erAdmit = 0;
    let erDead = 0;

    let emsRecordedDays = 0;
    let emsUnitsOut = 0;
    let emsMueangAdmit = 0;
    let call1669 = 0;

    for (const day of ER_CAMPAIGN_DAYS) {
      const sid = getShiftId(day.dateCode, shift.code);
      const erShift = shiftMap.get(sid);
      if (erShift) {
        erRecordedDays += 1;
        erPatients += getShiftPatientTotal(erShift);
        erAdmit += erShift.admitMueangMale + erShift.admitMueangFemale + erShift.referAdmit;
        erDead += erShift.deadMale + erShift.deadFemale;
      } else {
        const empty = createEmptyShiftCounts();
        erPatients += getShiftPatientTotal(empty);
      }

      const emsShift = dispatchMap.get(sid);
      if (emsShift) {
        emsRecordedDays += 1;
        emsUnitsOut += computeEmsUnitsGrandTotal(emsShift);
        const m = computeMueangEmsTotals(emsShift);
        emsMueangAdmit += m.traumaAdmit + m.nonTraumaAdmit;
        call1669 += emsShift.call1669 || 0;
      } else {
        const emptyEms = createEmptyEmsDispatchCounts();
        emsUnitsOut += computeEmsUnitsGrandTotal(emptyEms);
        call1669 += computeEmsCallStatTotal(emptyEms) * 0;
      }
    }

    return {
      code: shift.code,
      shortLabel: shift.shortLabel,
      fullLabel: shift.fullLabel,
      hours: shift.hours,
      erRecordedDays,
      erPatients,
      erAdmit,
      erDead,
      emsRecordedDays,
      emsUnitsOut,
      emsMueangAdmit,
      call1669,
    };
  });

  return {
    er: {
      recordedShiftsCount: shifts.length,
      totalPossibleShifts: ER_CAMPAIGN_DAYS.length * ER_SHIFTS.length,
      recordedCasesCount: cases.length,
      totalPatients,
      totalInjured,
      injuredMale,
      injuredFemale,
      totalDead,
      deadMale,
      deadFemale,
      mueangDeadMale,
      mueangDeadFemale,
      mueangDeadTotal,
      referDeadTotal,
      fatalOutcomeBreakdown,
      ny2569TotalDead: NY2569_SUMMARY_METRICS.totalDead,
      mueangTotal,
      referTotal,
      totalAdmit,
      totalDc,
      admitRatePct,
      alcoholYes: erSum.alcoholYes,
      measureNone: erSum.measureNone,
      criticalCount,
      emergencyCount,
      vehicleMC: erSum.vehicleMC,
      vehicleTotal,
      ny2569TotalPatients,
      diffFrom2569,
      diffFrom2569Pct,
    },
    ems,
    dailySeries,
    shiftSeries,
    totalDepartmentTouchpoints: totalPatients + ems.unitsGrandTotal + ems.grand.call1669,
  };
}
