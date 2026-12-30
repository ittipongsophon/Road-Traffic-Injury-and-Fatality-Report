import { ER_CAMPAIGN_DAYS, getShiftId } from '../types/erReport';
import {
  computeEmsCallStatTotal,
  computeEmsUnitsGrandTotal,
  computeMueangEmsTotals,
  createEmptyEmsDispatchCounts,
  EMS_CALL_STAT_ROWS,
  EMS_PAPER_SHIFTS,
  EmsDispatchCounts,
  EmsDispatchReport,
  sumEmsDispatchCounts,
} from '../types/emsDispatch';

export interface EmsDailySeriesItem {
  day: number;
  dateCode: string;
  dateLabel: string;
  shortLabel: string;
  mueangTraumaOut: number;
  mueangNonTraumaOut: number;
  mueangOutTotal: number;
  mueangAdmitTotal: number;
  communityTotal: number;
  unitsTotal: number;
  call1669: number;
  callStatTotal: number;
  recordedShifts: number;
}

export interface EmsShiftSummaryItem {
  code: 'M' | 'D' | 'A';
  shortLabel: string;
  fullLabel: string;
  hours: string;
  recordedDays: number;
  mueangOutTotal: number;
  mueangAdmitTotal: number;
  communityTotal: number;
  unitsTotal: number;
  call1669: number;
  callStatTotal: number;
}

export interface EmsUnitLevelSummary {
  key: string;
  label: string;
  zone: 'อ.เมือง' | 'รพช.';
  totalOut: number;
  traumaOut: number;
  traumaAdmit: number;
  nonTraumaOut: number;
  nonTraumaAdmit: number;
  totalAdmit: number;
}

export interface EmsCallStatItem {
  key: keyof EmsDispatchCounts;
  label: string;
  count: number;
  category: 'receive' | 'coordinate' | 'quality' | 'special';
}

export interface EmsDispatchAnalytics {
  recordedShiftsCount: number;
  totalPossibleShifts: number;
  grand: EmsDispatchCounts;
  mueangTotals: {
    traumaOut: number;
    traumaAdmit: number;
    nonTraumaOut: number;
    nonTraumaAdmit: number;
    outTotal: number;
    admitTotal: number;
    admitRatePct: number;
  };
  communityTotals: {
    als: number;
    bls: number;
    fr: number;
    total: number;
  };
  unitsGrandTotal: number;
  callStatTotal: number;
  dailySeries: EmsDailySeriesItem[];
  shiftSeries: EmsShiftSummaryItem[];
  unitLevels: EmsUnitLevelSummary[];
  mueangUnits: EmsUnitLevelSummary[];
  callStatItems: EmsCallStatItem[];
  traumaVsNonTraumaPie: Array<{ name: string; value: number; count: number; empty: boolean }>;
  areaSharePie: Array<{ name: string; value: number; count: number; empty: boolean }>;
  summarizerStats: Array<{ name: string; count: number }>;
  specialIncidentsTotal: number;
  noiseCallsTotal: number;
}

const CALL_STAT_CATEGORIES: Record<
  keyof EmsDispatchCounts,
  'receive' | 'coordinate' | 'quality' | 'special'
> = {
  buriramAlsTraumaOut: 'receive',
  buriramAlsTraumaAdmit: 'receive',
  buriramAlsNonTraumaOut: 'receive',
  buriramAlsNonTraumaAdmit: 'receive',
  blsTraumaOut: 'receive',
  blsTraumaAdmit: 'receive',
  blsNonTraumaOut: 'receive',
  blsNonTraumaAdmit: 'receive',
  frTraumaOut: 'receive',
  frTraumaAdmit: 'receive',
  frNonTraumaOut: 'receive',
  frNonTraumaAdmit: 'receive',
  communityAls: 'receive',
  communityBls: 'receive',
  communityFr: 'receive',
  call1669: 'receive',
  radioReceive: 'receive',
  otherProvinceCall: 'receive',
  otherIncidentCall: 'receive',
  referAndWardCoord: 'receive',
  totalCaseReports: 'receive',
  coordCommunityRadio: 'coordinate',
  coordRescueRadio: 'coordinate',
  coordPhone: 'coordinate',
  coordOtherPhone: 'coordinate',
  prankCall: 'quality',
  duplicateCall: 'quality',
  fireIncident: 'special',
  drowningIncident: 'special',
  massCasualtyIncident: 'special',
};

export function buildEmsDispatchAnalytics(
  dispatchMap: Map<string, EmsDispatchReport>,
): EmsDispatchAnalytics {
  const allShiftReports: EmsDispatchReport[] = [];

  const dailySeries: EmsDailySeriesItem[] = ER_CAMPAIGN_DAYS.map((day) => {
    const dayCountsList: EmsDispatchCounts[] = [];
    let recordedShifts = 0;

    for (const shift of EMS_PAPER_SHIFTS) {
      const report = dispatchMap.get(getShiftId(day.dateCode, shift.code));
      if (report) {
        recordedShifts += 1;
        allShiftReports.push(report);
        dayCountsList.push(report);
      } else {
        dayCountsList.push(createEmptyEmsDispatchCounts());
      }
    }

    const daySum = sumEmsDispatchCounts(dayCountsList);
    const m = computeMueangEmsTotals(daySum);
    const mueangOutTotal = m.traumaOut + m.nonTraumaOut;
    const mueangAdmitTotal = m.traumaAdmit + m.nonTraumaAdmit;
    const communityTotal = daySum.communityAls + daySum.communityBls + daySum.communityFr;

    return {
      day: day.day,
      dateCode: day.dateCode,
      dateLabel: day.form2Label,
      shortLabel: day.shortLabel,
      mueangTraumaOut: m.traumaOut,
      mueangNonTraumaOut: m.nonTraumaOut,
      mueangOutTotal,
      mueangAdmitTotal,
      communityTotal,
      unitsTotal: mueangOutTotal + communityTotal,
      call1669: daySum.call1669,
      callStatTotal: computeEmsCallStatTotal(daySum),
      recordedShifts,
    };
  });

  const grand = sumEmsDispatchCounts(allShiftReports);
  const mGrand = computeMueangEmsTotals(grand);
  const mueangOutTotal = mGrand.traumaOut + mGrand.nonTraumaOut;
  const mueangAdmitTotal = mGrand.traumaAdmit + mGrand.nonTraumaAdmit;
  const admitRatePct = mueangOutTotal > 0 ? (mueangAdmitTotal / mueangOutTotal) * 100 : 0;

  const communityTotals = {
    als: grand.communityAls,
    bls: grand.communityBls,
    fr: grand.communityFr,
    total: grand.communityAls + grand.communityBls + grand.communityFr,
  };

  const unitsGrandTotal = computeEmsUnitsGrandTotal(grand);
  const callStatTotal = computeEmsCallStatTotal(grand);

  const shiftSeries: EmsShiftSummaryItem[] = EMS_PAPER_SHIFTS.map((shift) => {
    const items: EmsDispatchCounts[] = [];
    let recordedDays = 0;

    for (const day of ER_CAMPAIGN_DAYS) {
      const report = dispatchMap.get(getShiftId(day.dateCode, shift.code));
      if (report) {
        recordedDays += 1;
        items.push(report);
      }
    }

    const sSum = sumEmsDispatchCounts(items);
    const m = computeMueangEmsTotals(sSum);
    const mOut = m.traumaOut + m.nonTraumaOut;
    const mAdmit = m.traumaAdmit + m.nonTraumaAdmit;
    const comm = sSum.communityAls + sSum.communityBls + sSum.communityFr;

    return {
      code: shift.code,
      shortLabel: shift.shortLabel,
      fullLabel: shift.fullLabel,
      hours: shift.hours,
      recordedDays,
      mueangOutTotal: mOut,
      mueangAdmitTotal: mAdmit,
      communityTotal: comm,
      unitsTotal: mOut + comm,
      call1669: sSum.call1669,
      callStatTotal: computeEmsCallStatTotal(sSum),
    };
  });

  const mueangUnits: EmsUnitLevelSummary[] = [
    {
      key: 'buriramAls',
      label: 'รพ.บุรีรัมย์ ALS',
      zone: 'อ.เมือง',
      traumaOut: grand.buriramAlsTraumaOut,
      traumaAdmit: grand.buriramAlsTraumaAdmit,
      nonTraumaOut: grand.buriramAlsNonTraumaOut,
      nonTraumaAdmit: grand.buriramAlsNonTraumaAdmit,
      totalOut: grand.buriramAlsTraumaOut + grand.buriramAlsNonTraumaOut,
      totalAdmit: grand.buriramAlsTraumaAdmit + grand.buriramAlsNonTraumaAdmit,
    },
    {
      key: 'bls',
      label: 'หน่วยกู้ชีพ BLS',
      zone: 'อ.เมือง',
      traumaOut: grand.blsTraumaOut,
      traumaAdmit: grand.blsTraumaAdmit,
      nonTraumaOut: grand.blsNonTraumaOut,
      nonTraumaAdmit: grand.blsNonTraumaAdmit,
      totalOut: grand.blsTraumaOut + grand.blsNonTraumaOut,
      totalAdmit: grand.blsTraumaAdmit + grand.blsNonTraumaAdmit,
    },
    {
      key: 'fr',
      label: 'หน่วยกู้ชีพ FR',
      zone: 'อ.เมือง',
      traumaOut: grand.frTraumaOut,
      traumaAdmit: grand.frTraumaAdmit,
      nonTraumaOut: grand.frNonTraumaOut,
      nonTraumaAdmit: grand.frNonTraumaAdmit,
      totalOut: grand.frTraumaOut + grand.frNonTraumaOut,
      totalAdmit: grand.frTraumaAdmit + grand.frNonTraumaAdmit,
    },
  ];

  const unitLevels: EmsUnitLevelSummary[] = [
    ...mueangUnits,
    {
      key: 'communityAls',
      label: 'รพช. ALS',
      zone: 'รพช.',
      traumaOut: 0,
      traumaAdmit: 0,
      nonTraumaOut: 0,
      nonTraumaAdmit: 0,
      totalOut: grand.communityAls,
      totalAdmit: 0,
    },
    {
      key: 'communityBls',
      label: 'รพช. BLS',
      zone: 'รพช.',
      traumaOut: 0,
      traumaAdmit: 0,
      nonTraumaOut: 0,
      nonTraumaAdmit: 0,
      totalOut: grand.communityBls,
      totalAdmit: 0,
    },
    {
      key: 'communityFr',
      label: 'รพช. FR',
      zone: 'รพช.',
      traumaOut: 0,
      traumaAdmit: 0,
      nonTraumaOut: 0,
      nonTraumaAdmit: 0,
      totalOut: grand.communityFr,
      totalAdmit: 0,
    },
  ];

  const callStatItems: EmsCallStatItem[] = EMS_CALL_STAT_ROWS.map((row) => ({
    key: row.key,
    label: row.label,
    count: grand[row.key] || 0,
    category: CALL_STAT_CATEGORIES[row.key],
  }));

  const traumaVsNonTraumaPie =
    mueangOutTotal === 0
      ? [{ name: 'ยังไม่มีข้อมูล', value: 1, count: 0, empty: true }]
      : [
          { name: 'Trauma (T)', value: mGrand.traumaOut, count: mGrand.traumaOut, empty: false },
          {
            name: 'Non-Trauma (N)',
            value: mGrand.nonTraumaOut,
            count: mGrand.nonTraumaOut,
            empty: false,
          },
        ].filter((item) => item.value > 0);

  const areaSharePie =
    unitsGrandTotal === 0
      ? [{ name: 'ยังไม่มีข้อมูล', value: 1, count: 0, empty: true }]
      : [
          { name: 'อำเภอเมือง', value: mueangOutTotal, count: mueangOutTotal, empty: false },
          { name: 'เครือข่าย รพช.', value: communityTotals.total, count: communityTotals.total, empty: false },
        ].filter((item) => item.value > 0);

  const summarizerMap = new Map<string, number>();
  for (const r of allShiftReports) {
    const cleanName = (r.summarizerName || '').trim();
    if (cleanName) {
      summarizerMap.set(cleanName, (summarizerMap.get(cleanName) || 0) + 1);
    }
  }
  const summarizerStats = Array.from(summarizerMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  return {
    recordedShiftsCount: allShiftReports.length,
    totalPossibleShifts: ER_CAMPAIGN_DAYS.length * EMS_PAPER_SHIFTS.length,
    grand,
    mueangTotals: {
      traumaOut: mGrand.traumaOut,
      traumaAdmit: mGrand.traumaAdmit,
      nonTraumaOut: mGrand.nonTraumaOut,
      nonTraumaAdmit: mGrand.nonTraumaAdmit,
      outTotal: mueangOutTotal,
      admitTotal: mueangAdmitTotal,
      admitRatePct,
    },
    communityTotals,
    unitsGrandTotal,
    callStatTotal,
    dailySeries,
    shiftSeries,
    unitLevels,
    mueangUnits,
    callStatItems,
    traumaVsNonTraumaPie,
    areaSharePie,
    summarizerStats,
    specialIncidentsTotal:
      grand.fireIncident + grand.drowningIncident + grand.massCasualtyIncident,
    noiseCallsTotal: grand.prankCall + grand.duplicateCall,
  };
}
