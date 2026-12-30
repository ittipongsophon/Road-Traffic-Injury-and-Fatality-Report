import { Timestamp } from 'firebase/firestore';

export type ShiftCode = 'D' | 'M' | 'A';
export type GenderCode = 'M' | 'F';
export type OriginCode = 'mueang' | 'refer';
export type OutcomeCode = 'admit' | 'dc' | 'dead';
export type ErVehicleCode = 'pedestrian' | 'bicycle' | 'mc' | 'car' | 'pickup' | 'other';
export type SafetyMeasureCode = 'none' | 'helmet' | 'belt' | 'unknown';
export type AlcoholCode = 'yes' | 'no' | 'unknown';
export type TransportChannelCode = 'ems' | 'rescue' | 'self' | 'refer';
export type TimeSlotCode = '00_06' | '06_12' | '12_18' | '18_24';
export type TriageLevelCode = 'critical' | 'emergency' | 'urgent' | 'non_urgent';
export type InjuredRoleCode = 'pedestrian' | 'driver' | 'passenger' | 'unknown';
export type RoadTypeCode = 'highway' | 'urban' | 'rural' | 'unknown';
export type DetailedVehicleCode =
  | 'none'
  | 'bicycle'
  | 'tricycle'
  | 'mc'
  | 'motor_tricycle'
  | 'car_taxi'
  | 'pickup'
  | 'van'
  | 'bus_4wheel'
  | 'truck'
  | 'large_bus'
  | 'other'
  | 'unknown';
export type TransportByCode = 'self_relative' | 'police' | 'foundation' | 'bls' | 'fr' | 'als';
export type ReferStatusCode = 'none' | 'before_admit' | 'after_admit';
export type TreatmentOutcomeCode =
  | 'unknown'
  | 'recovered'
  | 'dead_scene'
  | 'dead_transit'
  | 'dead_er'
  | 'dead_refer'
  | 'dead_ward_24h'
  | 'dead_ward_30d';

export interface ErCampaignDay {
  day: number;
  dateCode: string;
  form1Label: string;
  form2Label: string;
  shortLabel: string;
}

export const ER_CAMPAIGN_DAYS: ErCampaignDay[] = [
  { day: 1, dateCode: '2569-12-29', form1Label: '29 ธันวาคม 2569', form2Label: '29/12/2569', shortLabel: '29 ธ.ค.' },
  { day: 2, dateCode: '2569-12-30', form1Label: '30 ธันวาคม 2569', form2Label: '30/12/2569', shortLabel: '30 ธ.ค.' },
  { day: 3, dateCode: '2569-12-31', form1Label: '31 ธันวาคม 2569', form2Label: '31/12/2569', shortLabel: '31 ธ.ค.' },
  { day: 4, dateCode: '2570-01-01', form1Label: '1 มกราคม 2570', form2Label: '1/1/2570', shortLabel: '1 ม.ค.' },
  { day: 5, dateCode: '2570-01-02', form1Label: '2 มกราคม 2570', form2Label: '2/1/2570', shortLabel: '2 ม.ค.' },
  { day: 6, dateCode: '2570-01-03', form1Label: '3 มกราคม 2570', form2Label: '3/1/2570', shortLabel: '3 ม.ค.' },
  { day: 7, dateCode: '2570-01-04', form1Label: '4 มกราคม 2570', form2Label: '4/1/2570', shortLabel: '4 ม.ค.' },
];

export const ER_SHIFTS: Array<{ code: ShiftCode; shortLabel: string; fullLabel: string; hours: string }> = [
  { code: 'D', shortLabel: 'ด', fullLabel: 'เวรดึก (ด)', hours: '00:00–08:00 น.' },
  { code: 'M', shortLabel: 'ช', fullLabel: 'เวรเช้า (ช)', hours: '08:00–16:00 น.' },
  { code: 'A', shortLabel: 'บ', fullLabel: 'เวรบ่าย (บ)', hours: '16:00–24:00 น.' },
];

export const VEHICLE_LABELS: Record<ErVehicleCode, string> = {
  pedestrian: 'เดินเท้า',
  bicycle: 'จักรยาน',
  mc: 'MC',
  car: 'เก๋ง',
  pickup: 'ปิกอัพ',
  other: 'อื่นๆ',
};

export const SAFETY_LABELS: Record<SafetyMeasureCode, string> = {
  none: 'ไม่ใส่/ไม่คาด',
  helmet: 'ใส่หมวก',
  belt: 'เข็มขัด',
  unknown: 'ไม่ทราบ',
};

export const ALCOHOL_LABELS: Record<AlcoholCode, string> = {
  yes: 'ดื่ม',
  no: 'ไม่ดื่ม',
  unknown: 'ไม่ทราบ',
};

export const OUTCOME_LABELS: Record<OutcomeCode, string> = {
  admit: 'Admit',
  dc: 'D/C',
  dead: 'DEAD',
};

export const ORIGIN_LABELS: Record<OriginCode, string> = {
  mueang: 'อำเภอเมือง',
  refer: 'Refer จาก รพช',
};

export const TRANSPORT_LABELS: Record<TransportChannelCode, string> = {
  ems: 'รถพยาบาล EMS',
  rescue: 'หน่วยกู้ชีพ / กู้ภัย',
  self: 'มาโรงพยาบาลเอง',
  refer: 'Refer จาก รพ.อื่น',
};

export const TIME_SLOT_LABELS: Record<TimeSlotCode, string> = {
  '00_06': '00.00–06.00 น.',
  '06_12': '06.00–12.00 น.',
  '12_18': '12.00–18.00 น.',
  '18_24': '18.00–24.00 น.',
};

export const TRIAGE_LABELS: Record<TriageLevelCode, string> = {
  critical: 'Critical',
  emergency: 'Emergency',
  urgent: 'Urgent',
  non_urgent: 'Non-urgent',
};

export const INJURED_ROLE_LABELS: Record<InjuredRoleCode, string> = {
  pedestrian: 'เดินเท้า',
  driver: 'ผู้ขับขี่',
  passenger: 'โดยสาร',
  unknown: 'ไม่ทราบ',
};

export const ROAD_TYPE_LABELS: Record<RoadTypeCode, string> = {
  highway: 'ทางหลวง',
  urban: 'ในเมือง',
  rural: 'ชนบท',
  unknown: 'ไม่ทราบ',
};

export const DETAILED_VEHICLE_LABELS: Record<DetailedVehicleCode, string> = {
  none: 'ไม่มี',
  bicycle: 'จักรยาน',
  tricycle: 'สามล้อถีบ',
  mc: 'จักรยานยนต์',
  motor_tricycle: 'สามล้อเครื่อง',
  car_taxi: 'รถเก๋ง / แท็กซี่',
  pickup: 'ปิกอัพ',
  van: 'รถตู้',
  bus_4wheel: 'รถโดยสาร 4 ล้อ',
  truck: 'รถบรรทุก',
  large_bus: 'รถโดยสารใหญ่ / รถเมล์',
  other: 'อื่น ๆ',
  unknown: 'ไม่ทราบ',
};

export const TRANSPORT_BY_LABELS: Record<TransportByCode, string> = {
  self_relative: 'ผู้ประสบเหตุ/ญาติ',
  police: 'เจ้าหน้าที่ตำรวจ',
  foundation: 'มูลนิธิ/อาสาสมัคร',
  bls: 'หน่วยพื้นฐาน',
  fr: 'หน่วย FR',
  als: 'หน่วยขั้นสูง',
};

export const REFER_STATUS_LABELS: Record<ReferStatusCode, string> = {
  none: 'ไม่ส่งต่อ',
  before_admit: 'ส่งต่อก่อน Admit',
  after_admit: 'ส่งต่อหลัง Admit',
};

export const TREATMENT_OUTCOME_LABELS: Record<TreatmentOutcomeCode, string> = {
  unknown: 'ยังไม่ทราบผล',
  recovered: 'ทุเลา / หาย',
  dead_scene: 'ตายที่เกิดเหตุ',
  dead_transit: 'ตายระหว่างนำส่ง',
  dead_er: 'ตายที่ห้องฉุกเฉิน',
  dead_refer: 'ตายระหว่างส่งต่อ',
  dead_ward_24h: 'ตายในตึกภายใน 24 ชม.',
  dead_ward_30d: 'ตายในตึกหลัง 24 ชม. (30 วัน)',
};

export function mapDetailedVehicleToFormVehicle(detail: DetailedVehicleCode): ErVehicleCode {
  if (detail === 'none') return 'pedestrian';
  if (detail === 'bicycle' || detail === 'tricycle') return 'bicycle';
  if (detail === 'mc' || detail === 'motor_tricycle') return 'mc';
  if (detail === 'car_taxi') return 'car';
  if (detail === 'pickup') return 'pickup';
  return 'other';
}

export function mapTransportByToChannel(
  transportBy: TransportByCode,
  origin: OriginCode,
): TransportChannelCode {
  if (origin === 'refer') return 'refer';
  if (transportBy === 'als' || transportBy === 'bls') return 'ems';
  if (transportBy === 'fr' || transportBy === 'foundation' || transportBy === 'police') {
    return 'rescue';
  }
  return 'self';
}

export function deriveTimeSlotFromTime(timeStr: string): TimeSlotCode | null {
  const match = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(timeStr.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  if (hour < 6) return '00_06';
  if (hour < 12) return '06_12';
  if (hour < 18) return '12_18';
  return '18_24';
}

export interface ShiftCounts {
  injuredMale: number;
  injuredFemale: number;
  deadMale: number;
  deadFemale: number;
  mueangInjuredMale: number;
  mueangInjuredFemale: number;
  mueangDeadMale: number;
  mueangDeadFemale: number;
  admitMueangMale: number;
  admitMueangFemale: number;
  dcMueangMale: number;
  dcMueangFemale: number;
  referMale: number;
  referFemale: number;
  referAdmit: number;
  referDc: number;
  referDead: number;
  vehiclePedestrian: number;
  vehicleBicycle: number;
  vehicleMC: number;
  vehicleCar: number;
  vehiclePickup: number;
  vehicleOther: number;
  measureNone: number;
  measureHelmet: number;
  measureBelt: number;
  measureUnknown: number;
  alcoholYes: number;
  alcoholNo: number;
  alcoholUnknown: number;
}

export interface ErShiftReport extends ShiftCounts {
  id: string;
  shiftId: string;
  campaignDay: number;
  reportDate: string;
  shiftCode: ShiftCode;
  visibility: 'agency';
  updatedByName: string;
  updatedByUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ErPatientCase {
  id: string;
  caseCode: string;
  campaignDay: number;
  reportDate: string;
  shiftCode: ShiftCode;
  gender: GenderCode;
  origin: OriginCode;
  outcome: OutcomeCode;
  vehicle: ErVehicleCode;
  safetyMeasure: SafetyMeasureCode;
  alcohol: AlcoholCode;
  transportChannel?: TransportChannelCode;
  timeSlot?: TimeSlotCode;
  triageLevel?: TriageLevelCode;
  incidentTime?: string;
  age?: number;
  injuredRole?: InjuredRoleCode;
  roadType?: RoadTypeCode;
  injuredVehicleDetail?: DetailedVehicleCode;
  counterpartVehicle?: DetailedVehicleCode;
  transportBy?: TransportByCode;
  referStatus?: ReferStatusCode;
  referDestination?: string;
  treatmentOutcome?: TreatmentOutcomeCode;
  treatmentDays?: number;
  note: string;
  visibility: 'agency';
  reporterName: string;
  reporterUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ErSummaryNote {
  noteId: string;
  remarks: string;
  visibility: 'agency';
  updatedByName: string;
  updatedByUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PatientCaseInput {
  campaignDay: number;
  shiftCode: ShiftCode;
  gender: GenderCode;
  origin: OriginCode;
  outcome: OutcomeCode;
  vehicle: ErVehicleCode;
  safetyMeasure: SafetyMeasureCode;
  alcohol: AlcoholCode;
  transportChannel: TransportChannelCode;
  timeSlot: TimeSlotCode;
  triageLevel: TriageLevelCode;
  incidentTime?: string;
  age?: number;
  injuredRole: InjuredRoleCode;
  roadType: RoadTypeCode;
  injuredVehicleDetail: DetailedVehicleCode;
  counterpartVehicle: DetailedVehicleCode;
  transportBy: TransportByCode;
  referStatus: ReferStatusCode;
  referDestination?: string;
  treatmentOutcome: TreatmentOutcomeCode;
  treatmentDays?: number;
  note: string;
}

export const COUNT_KEYS: Array<keyof ShiftCounts> = [
  'injuredMale',
  'injuredFemale',
  'deadMale',
  'deadFemale',
  'mueangInjuredMale',
  'mueangInjuredFemale',
  'mueangDeadMale',
  'mueangDeadFemale',
  'admitMueangMale',
  'admitMueangFemale',
  'dcMueangMale',
  'dcMueangFemale',
  'referMale',
  'referFemale',
  'referAdmit',
  'referDc',
  'referDead',
  'vehiclePedestrian',
  'vehicleBicycle',
  'vehicleMC',
  'vehicleCar',
  'vehiclePickup',
  'vehicleOther',
  'measureNone',
  'measureHelmet',
  'measureBelt',
  'measureUnknown',
  'alcoholYes',
  'alcoholNo',
  'alcoholUnknown',
];

export function createEmptyShiftCounts(): ShiftCounts {
  return {
    injuredMale: 0,
    injuredFemale: 0,
    deadMale: 0,
    deadFemale: 0,
    mueangInjuredMale: 0,
    mueangInjuredFemale: 0,
    mueangDeadMale: 0,
    mueangDeadFemale: 0,
    admitMueangMale: 0,
    admitMueangFemale: 0,
    dcMueangMale: 0,
    dcMueangFemale: 0,
    referMale: 0,
    referFemale: 0,
    referAdmit: 0,
    referDc: 0,
    referDead: 0,
    vehiclePedestrian: 0,
    vehicleBicycle: 0,
    vehicleMC: 0,
    vehicleCar: 0,
    vehiclePickup: 0,
    vehicleOther: 0,
    measureNone: 0,
    measureHelmet: 0,
    measureBelt: 0,
    measureUnknown: 0,
    alcoholYes: 0,
    alcoholNo: 0,
    alcoholUnknown: 0,
  };
}

export function sanitizeShiftCounts(input: ShiftCounts): ShiftCounts {
  const out = createEmptyShiftCounts();
  for (const key of COUNT_KEYS) {
    const val = Number(input[key]);
    out[key] = Number.isFinite(val) ? Math.max(0, Math.min(999, Math.round(val))) : 0;
  }
  return out;
}

export function sumShiftCounts(items: ShiftCounts[]): ShiftCounts {
  const total = createEmptyShiftCounts();
  for (const item of items) {
    for (const key of COUNT_KEYS) {
      total[key] += item[key] || 0;
    }
  }
  return total;
}

export function getShiftVehicleTotal(c: ShiftCounts): number {
  return (
    c.vehiclePedestrian +
    c.vehicleBicycle +
    c.vehicleMC +
    c.vehicleCar +
    c.vehiclePickup +
    c.vehicleOther
  );
}

export function getShiftPatientTotal(c: ShiftCounts): number {
  return c.injuredMale + c.injuredFemale + c.deadMale + c.deadFemale;
}

export function getShiftId(dateCode: string, shiftCode: ShiftCode): string {
  return `${dateCode}_${shiftCode}`;
}

export function getErDateCodeForDay(day: number): string {
  return ER_CAMPAIGN_DAYS.find((d) => d.day === day)?.dateCode ?? '2569-12-29';
}

export function generateErCaseCode(day: number, shift: ShiftCode): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ER70-D${day}${shift}-${suffix}`;
}

export function applyPatientCaseDelta(
  base: ShiftCounts,
  item: Pick<PatientCaseInput, 'gender' | 'origin' | 'outcome' | 'vehicle' | 'safetyMeasure' | 'alcohol'>,
  delta: 1 | -1,
): ShiftCounts {
  const next: ShiftCounts = { ...base };
  const add = (key: keyof ShiftCounts) => {
    next[key] = Math.max(0, Math.min(999, (next[key] || 0) + delta));
  };

  const isMale = item.gender === 'M';

  // Injured vs Dead (overall)
  if (item.outcome === 'dead') {
    add(isMale ? 'deadMale' : 'deadFemale');
  } else {
    add(isMale ? 'injuredMale' : 'injuredFemale');
  }

  // Origin: อำเภอเมือง vs Refer จาก รพช
  if (item.origin === 'mueang') {
    if (item.outcome === 'dead') {
      add(isMale ? 'mueangDeadMale' : 'mueangDeadFemale');
    } else {
      add(isMale ? 'mueangInjuredMale' : 'mueangInjuredFemale');
      if (item.outcome === 'admit') {
        add(isMale ? 'admitMueangMale' : 'admitMueangFemale');
      } else {
        add(isMale ? 'dcMueangMale' : 'dcMueangFemale');
      }
    }
  } else {
    add(isMale ? 'referMale' : 'referFemale');
    if (item.outcome === 'admit') add('referAdmit');
    else if (item.outcome === 'dc') add('referDc');
    else add('referDead');
  }

  // Vehicle
  if (item.vehicle === 'pedestrian') add('vehiclePedestrian');
  else if (item.vehicle === 'bicycle') add('vehicleBicycle');
  else if (item.vehicle === 'mc') add('vehicleMC');
  else if (item.vehicle === 'car') add('vehicleCar');
  else if (item.vehicle === 'pickup') add('vehiclePickup');
  else add('vehicleOther');

  // Safety measure
  if (item.safetyMeasure === 'none') add('measureNone');
  else if (item.safetyMeasure === 'helmet') add('measureHelmet');
  else if (item.safetyMeasure === 'belt') add('measureBelt');
  else add('measureUnknown');

  // Alcohol
  if (item.alcohol === 'yes') add('alcoholYes');
  else if (item.alcohol === 'no') add('alcoholNo');
  else add('alcoholUnknown');

  return next;
}

export interface Form2DailyRow {
  day: ErCampaignDay;
  mueangCount: number;
  referCount: number;
  injuredTotal: number;
  shiftD: number;
  shiftM: number;
  shiftA: number;
  shiftTotal: number;
  admit: number;
  dc: number;
  dead: number;
  statusTotal: number;
  vehiclePedestrian: number;
  vehicleBicycle: number;
  vehicleMC: number;
  vehicleCar: number;
  vehiclePickup: number;
  vehicleOther: number;
  vehicleTotal: number;
}

export function buildForm2DailyRow(
  day: ErCampaignDay,
  shiftMap: Map<string, ErShiftReport>,
): Form2DailyRow {
  const sD = shiftMap.get(getShiftId(day.dateCode, 'D')) || createEmptyShiftCounts();
  const sM = shiftMap.get(getShiftId(day.dateCode, 'M')) || createEmptyShiftCounts();
  const sA = shiftMap.get(getShiftId(day.dateCode, 'A')) || createEmptyShiftCounts();
  const total = sumShiftCounts([sD, sM, sA]);

  const mueangCount =
    total.mueangInjuredMale +
    total.mueangInjuredFemale +
    total.mueangDeadMale +
    total.mueangDeadFemale;
  const referCount = total.referMale + total.referFemale;
  const injuredTotal = mueangCount + referCount;

  const shiftD = getShiftPatientTotal(sD);
  const shiftM = getShiftPatientTotal(sM);
  const shiftA = getShiftPatientTotal(sA);
  const shiftTotal = shiftD + shiftM + shiftA;

  const admit = total.admitMueangMale + total.admitMueangFemale + total.referAdmit;
  const dc = total.dcMueangMale + total.dcMueangFemale + total.referDc;
  const dead = total.deadMale + total.deadFemale;
  const statusTotal = admit + dc + dead;

  const vehicleTotal = getShiftVehicleTotal(total);

  return {
    day,
    mueangCount,
    referCount,
    injuredTotal,
    shiftD,
    shiftM,
    shiftA,
    shiftTotal,
    admit,
    dc,
    dead,
    statusTotal,
    vehiclePedestrian: total.vehiclePedestrian,
    vehicleBicycle: total.vehicleBicycle,
    vehicleMC: total.vehicleMC,
    vehicleCar: total.vehicleCar,
    vehiclePickup: total.vehiclePickup,
    vehicleOther: total.vehicleOther,
    vehicleTotal,
  };
}

