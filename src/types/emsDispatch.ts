import { Timestamp } from 'firebase/firestore';
import { ShiftCode } from './erReport';

export interface EmsDispatchCounts {
  buriramAlsTraumaOut: number;
  buriramAlsTraumaAdmit: number;
  buriramAlsNonTraumaOut: number;
  buriramAlsNonTraumaAdmit: number;
  blsTraumaOut: number;
  blsTraumaAdmit: number;
  blsNonTraumaOut: number;
  blsNonTraumaAdmit: number;
  frTraumaOut: number;
  frTraumaAdmit: number;
  frNonTraumaOut: number;
  frNonTraumaAdmit: number;
  communityAls: number;
  communityBls: number;
  communityFr: number;
  call1669: number;
  radioReceive: number;
  otherProvinceCall: number;
  otherIncidentCall: number;
  referAndWardCoord: number;
  totalCaseReports: number;
  coordCommunityRadio: number;
  coordRescueRadio: number;
  coordPhone: number;
  coordOtherPhone: number;
  prankCall: number;
  duplicateCall: number;
  fireIncident: number;
  drowningIncident: number;
  massCasualtyIncident: number;
}

export interface EmsDispatchReport extends EmsDispatchCounts {
  id: string;
  shiftId: string;
  campaignDay: number;
  reportDate: string;
  shiftCode: ShiftCode;
  summarizerName: string;
  visibility: 'agency';
  updatedByName: string;
  updatedByUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface EmsDispatchInput extends EmsDispatchCounts {
  summarizerName: string;
}

export const EMS_PAPER_SHIFTS: Array<{
  code: ShiftCode;
  shortLabel: string;
  fullLabel: string;
  hours: string;
}> = [
  { code: 'M', shortLabel: 'ช', fullLabel: 'เวรเช้า (ช)', hours: '08:00–16:00 น.' },
  { code: 'D', shortLabel: 'ด', fullLabel: 'เวรดึก (ด)', hours: '00:00–08:00 น.' },
  { code: 'A', shortLabel: 'บ', fullLabel: 'เวรบ่าย (บ)', hours: '16:00–24:00 น.' },
];

export const EMS_COUNT_KEYS: Array<keyof EmsDispatchCounts> = [
  'buriramAlsTraumaOut',
  'buriramAlsTraumaAdmit',
  'buriramAlsNonTraumaOut',
  'buriramAlsNonTraumaAdmit',
  'blsTraumaOut',
  'blsTraumaAdmit',
  'blsNonTraumaOut',
  'blsNonTraumaAdmit',
  'frTraumaOut',
  'frTraumaAdmit',
  'frNonTraumaOut',
  'frNonTraumaAdmit',
  'communityAls',
  'communityBls',
  'communityFr',
  'call1669',
  'radioReceive',
  'otherProvinceCall',
  'otherIncidentCall',
  'referAndWardCoord',
  'totalCaseReports',
  'coordCommunityRadio',
  'coordRescueRadio',
  'coordPhone',
  'coordOtherPhone',
  'prankCall',
  'duplicateCall',
  'fireIncident',
  'drowningIncident',
  'massCasualtyIncident',
];

export const EMS_CALL_STAT_ROWS: Array<{
  key: keyof EmsDispatchCounts;
  label: string;
}> = [
  { key: 'call1669', label: 'รับแจ้งเหตุผ่าน 1669' },
  { key: 'radioReceive', label: 'รับเหตุผ่านวิทยุสื่อสาร' },
  { key: 'otherProvinceCall', label: 'รับแจ้งเหตุจากต่างจังหวัด' },
  { key: 'otherIncidentCall', label: 'รับแจ้งเหตุอื่นๆ(รถเสีย,งูเข้าบ้าน)' },
  { key: 'referAndWardCoord', label: 'รับ refer + รับประสานจากตึก' },
  { key: 'totalCaseReports', label: 'รับรายงาน case ทั้งหมด' },
  { key: 'coordCommunityRadio', label: 'ประสานเหตุผ่าน รพช.(วิทยุ)' },
  { key: 'coordRescueRadio', label: 'ประสานเหตุผ่านกู้ชีพ(วิทยุ)' },
  { key: 'coordPhone', label: 'โทรประสานเหตุผ่านโทรศัพท์' },
  { key: 'coordOtherPhone', label: 'โทรประสานเหตุอื่นๆ' },
  { key: 'prankCall', label: 'โทรก่อกวน' },
  { key: 'duplicateCall', label: 'โทรแจ้งเหตุซ้ำ' },
  { key: 'fireIncident', label: 'เหตุเพลิงไหม้' },
  { key: 'drowningIncident', label: 'เหตุจมน้ำ' },
  { key: 'massCasualtyIncident', label: 'อุบัติเหตุหมู่' },
];

export function createEmptyEmsDispatchCounts(): EmsDispatchCounts {
  return {
    buriramAlsTraumaOut: 0,
    buriramAlsTraumaAdmit: 0,
    buriramAlsNonTraumaOut: 0,
    buriramAlsNonTraumaAdmit: 0,
    blsTraumaOut: 0,
    blsTraumaAdmit: 0,
    blsNonTraumaOut: 0,
    blsNonTraumaAdmit: 0,
    frTraumaOut: 0,
    frTraumaAdmit: 0,
    frNonTraumaOut: 0,
    frNonTraumaAdmit: 0,
    communityAls: 0,
    communityBls: 0,
    communityFr: 0,
    call1669: 0,
    radioReceive: 0,
    otherProvinceCall: 0,
    otherIncidentCall: 0,
    referAndWardCoord: 0,
    totalCaseReports: 0,
    coordCommunityRadio: 0,
    coordRescueRadio: 0,
    coordPhone: 0,
    coordOtherPhone: 0,
    prankCall: 0,
    duplicateCall: 0,
    fireIncident: 0,
    drowningIncident: 0,
    massCasualtyIncident: 0,
  };
}

export function sanitizeEmsDispatchCounts(input: EmsDispatchCounts): EmsDispatchCounts {
  const out = createEmptyEmsDispatchCounts();
  for (const key of EMS_COUNT_KEYS) {
    const val = Number(input[key]);
    out[key] = Number.isFinite(val) ? Math.max(0, Math.min(999, Math.round(val))) : 0;
  }
  return out;
}

export function sumEmsDispatchCounts(items: EmsDispatchCounts[]): EmsDispatchCounts {
  const total = createEmptyEmsDispatchCounts();
  for (const item of items) {
    for (const key of EMS_COUNT_KEYS) {
      total[key] += item[key] || 0;
    }
  }
  return total;
}

export function computeMueangEmsTotals(c: EmsDispatchCounts) {
  return {
    traumaOut: c.buriramAlsTraumaOut + c.blsTraumaOut + c.frTraumaOut,
    traumaAdmit: c.buriramAlsTraumaAdmit + c.blsTraumaAdmit + c.frTraumaAdmit,
    nonTraumaOut: c.buriramAlsNonTraumaOut + c.blsNonTraumaOut + c.frNonTraumaOut,
    nonTraumaAdmit: c.buriramAlsNonTraumaAdmit + c.blsNonTraumaAdmit + c.frNonTraumaAdmit,
  };
}

export function computeEmsUnitsGrandTotal(c: EmsDispatchCounts): number {
  const m = computeMueangEmsTotals(c);
  return m.traumaOut + m.nonTraumaOut + c.communityAls + c.communityBls + c.communityFr;
}

export function computeEmsCallStatTotal(c: EmsDispatchCounts): number {
  return EMS_CALL_STAT_ROWS.reduce((acc, row) => acc + (c[row.key] || 0), 0);
}
