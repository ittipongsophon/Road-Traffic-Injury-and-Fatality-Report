import {
  ErCampaignDay,
  ErShiftReport,
  Form2DailyRow,
  getShiftId,
  ShiftCode,
  ShiftCounts,
  sumShiftCounts,
} from '../types/erReport';
import { assetUrl } from '../lib/assets';

export const NY2569_PDF_PATH = assetUrl(
  'assets/aistudio/________________________________________b6c7c7cf.pdf',
);

export const NY2569_SOURCE_IMAGES: Array<{
  id: string;
  src: string;
  title: string;
  caption: string;
}> = [
  {
    id: 'form2-summary',
    src: assetUrl('assets/aistudio/Screenshot_2026-12-28_112632_16304cc5.png'),
    title: 'ตารางสรุปยอดจำนวนผู้ป่วยอุบัติเหตุจราจร ปีใหม่ 2569 (ตารางที่ 2)',
    caption:
      'ระหว่างวันที่ 30 ธันวาคม 2568 - 5 มกราคม 2569 · รวม 151 ราย (อ.เมือง 114, Refer 37 · Admit 74, D/C 74, DEAD 3)',
  },
  {
    id: 'form1-full',
    src: assetUrl('assets/aistudio/Screenshot_2026-12-28_112440_252af458.png'),
    title: 'ตารางสรุปจำนวนผู้ป่วยรายเวร ปีใหม่ 2569 ฉบับเต็ม (ตารางที่ 1)',
    caption:
      'แสดงรายละเอียดครบทุกคอลัมน์ 7 วัน 3 เวร (ด/ช/บ) รวมพาหนะ มาตรการป้องกัน และประวัติการดื่มสุรา',
  },
  {
    id: 'form1-detail',
    src: assetUrl('assets/aistudio/Screenshot_2026-12-28_112558_cf51adba.png'),
    title: 'ตารางสรุปยอดผู้ป่วยรายเวร ปีใหม่ 2569 (ขยายส่วนข้อมูลผู้บาดเจ็บ/เสียชีวิต/Refer)',
    caption:
      'แสดงรายละเอียดแยกรายเวร ช/ญ สำหรับจำนวนผู้บาดเจ็บ เสียชีวิต อำเภอเมือง Admit เมือง D/C เมือง และ Refer จาก รพช.',
  },
];

export const NY2569_DAYS: ErCampaignDay[] = [
  { day: 1, dateCode: '2568-12-30', form1Label: '30 ธันวาคม 2568', form2Label: '30/12/2568', shortLabel: '30 ธ.ค. 68' },
  { day: 2, dateCode: '2568-12-31', form1Label: '31 ธันวาคม 2568', form2Label: '31/12/2568', shortLabel: '31 ธ.ค. 68' },
  { day: 3, dateCode: '2569-01-01', form1Label: '1 มกราคม 2569', form2Label: '1/1/2569', shortLabel: '1 ม.ค. 69' },
  { day: 4, dateCode: '2569-01-02', form1Label: '2 มกราคม 2569', form2Label: '2/1/2569', shortLabel: '2 ม.ค. 69' },
  { day: 5, dateCode: '2569-01-03', form1Label: '3 มกราคม 2569', form2Label: '3/1/2569', shortLabel: '3 ม.ค. 69' },
  { day: 6, dateCode: '2569-01-04', form1Label: '4 มกราคม 2569', form2Label: '4/1/2569', shortLabel: '4 ม.ค. 69' },
  { day: 7, dateCode: '2569-01-05', form1Label: '5 มกราคม 2569', form2Label: '5/1/2569', shortLabel: '5 ม.ค. 69' },
];

type RawRowTuple = [
  number, number, // injured M, F
  number, number, // dead M, F
  number, number, // mueang injured M, F
  number, number, // mueang dead M, F
  number, number, // admit mueang M, F
  number, number, // dc mueang M, F
  number, number, // refer M, F
  number, number, number, number, number, number, // pedestrian, bicycle, mc, car, pickup, other
  number, number, number, number, // none, helmet, belt, unknown
  number, number, number, // alcohol yes, no, unknown
];

function tupleToShiftCounts(t: RawRowTuple): ShiftCounts {
  const referTotal = t[12] + t[13];
  const referDead = Math.max(0, t[2] + t[3] - (t[6] + t[7]));
  return {
    injuredMale: t[0],
    injuredFemale: t[1],
    deadMale: t[2],
    deadFemale: t[3],
    mueangInjuredMale: t[4],
    mueangInjuredFemale: t[5],
    mueangDeadMale: t[6],
    mueangDeadFemale: t[7],
    admitMueangMale: t[8],
    admitMueangFemale: t[9],
    dcMueangMale: t[10],
    dcMueangFemale: t[11],
    referMale: t[12],
    referFemale: t[13],
    referAdmit: Math.max(0, referTotal - referDead),
    referDc: 0,
    referDead,
    vehiclePedestrian: t[14],
    vehicleBicycle: t[15],
    vehicleMC: t[16],
    vehicleCar: t[17],
    vehiclePickup: t[18],
    vehicleOther: t[19],
    measureNone: t[20],
    measureHelmet: t[21],
    measureBelt: t[22],
    measureUnknown: t[23],
    alcoholYes: t[24],
    alcoholNo: t[25],
    alcoholUnknown: t[26],
  };
}

// Verified verbatim from official Buriram Hospital ER New Year 2569 Form 1 (30 Dec 2568 - 5 Jan 2569)
const RAW_NY2569_SHIFTS: Array<{ day: number; dateCode: string; shiftCode: ShiftCode; tuple: RawRowTuple }> = [
  // Day 1: 30 ธันวาคม 2568
  { day: 1, dateCode: '2568-12-30', shiftCode: 'D', tuple: [2, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 2, 0, 0, 0, 2, 1, 0, 0, 3, 0, 0, 0, 1, 2, 0] },
  { day: 1, dateCode: '2568-12-30', shiftCode: 'M', tuple: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0] },
  { day: 1, dateCode: '2568-12-30', shiftCode: 'A', tuple: [11, 8, 0, 0, 8, 7, 0, 0, 0, 3, 8, 4, 3, 1, 1, 0, 17, 1, 0, 0, 15, 3, 1, 0, 3, 16, 0] },

  // Day 2: 31 ธันวาคม 2568
  { day: 2, dateCode: '2568-12-31', shiftCode: 'D', tuple: [4, 3, 0, 0, 4, 3, 0, 0, 2, 3, 2, 0, 0, 0, 1, 0, 6, 0, 0, 0, 7, 0, 0, 0, 4, 3, 0] },
  { day: 2, dateCode: '2568-12-31', shiftCode: 'M', tuple: [3, 3, 0, 0, 3, 2, 0, 0, 1, 2, 2, 0, 0, 1, 0, 0, 5, 0, 1, 0, 5, 1, 0, 0, 1, 5, 0] },
  { day: 2, dateCode: '2568-12-31', shiftCode: 'A', tuple: [11, 1, 0, 0, 9, 1, 0, 0, 4, 0, 5, 1, 2, 0, 0, 0, 12, 0, 0, 0, 11, 1, 0, 0, 7, 5, 0] },

  // Day 3: 1 มกราคม 2569
  { day: 3, dateCode: '2569-01-01', shiftCode: 'D', tuple: [9, 3, 0, 0, 4, 2, 0, 0, 3, 0, 1, 2, 5, 1, 0, 0, 12, 0, 0, 0, 11, 0, 0, 1, 7, 4, 1] },
  { day: 3, dateCode: '2569-01-01', shiftCode: 'M', tuple: [3, 3, 0, 0, 3, 1, 0, 0, 0, 1, 3, 0, 0, 2, 0, 0, 6, 0, 0, 0, 6, 0, 0, 0, 2, 4, 0] },
  { day: 3, dateCode: '2569-01-01', shiftCode: 'A', tuple: [11, 4, 0, 1, 10, 4, 0, 1, 3, 1, 7, 2, 1, 0, 1, 0, 10, 0, 3, 1, 13, 2, 0, 0, 7, 8, 0] },

  // Day 4: 2 มกราคม 2569
  { day: 4, dateCode: '2569-01-02', shiftCode: 'D', tuple: [10, 6, 0, 0, 6, 3, 0, 0, 3, 2, 3, 1, 5, 2, 0, 1, 15, 0, 0, 0, 15, 1, 0, 0, 7, 9, 0] },
  { day: 4, dateCode: '2569-01-02', shiftCode: 'M', tuple: [4, 1, 0, 0, 4, 1, 0, 0, 2, 0, 2, 1, 0, 0, 0, 0, 5, 0, 0, 0, 4, 1, 0, 0, 3, 2, 0] },
  { day: 4, dateCode: '2569-01-02', shiftCode: 'A', tuple: [3, 4, 0, 0, 2, 2, 0, 0, 1, 0, 1, 2, 1, 2, 1, 0, 4, 1, 1, 0, 5, 1, 0, 1, 1, 6, 0] },

  // Day 5: 3 มกราคม 2569
  { day: 5, dateCode: '2569-01-03', shiftCode: 'D', tuple: [3, 3, 0, 0, 2, 3, 0, 0, 0, 0, 2, 3, 1, 0, 0, 0, 5, 0, 1, 0, 5, 1, 0, 0, 2, 4, 0] },
  { day: 5, dateCode: '2569-01-03', shiftCode: 'M', tuple: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { day: 5, dateCode: '2569-01-03', shiftCode: 'A', tuple: [1, 3, 1, 0, 1, 2, 1, 0, 0, 0, 0, 2, 0, 1, 0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 2, 1, 1] },

  // Day 6: 4 มกราคม 2569
  { day: 6, dateCode: '2569-01-04', shiftCode: 'D', tuple: [3, 1, 0, 0, 2, 1, 0, 0, 2, 1, 0, 0, 1, 0, 1, 0, 3, 0, 0, 0, 4, 0, 0, 0, 0, 4, 0] },
  { day: 6, dateCode: '2569-01-04', shiftCode: 'M', tuple: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { day: 6, dateCode: '2569-01-04', shiftCode: 'A', tuple: [4, 4, 1, 0, 1, 4, 0, 0, 0, 0, 1, 4, 3, 0, 0, 0, 8, 0, 0, 0, 6, 1, 0, 1, 2, 5, 1] },

  // Day 7: 5 มกราคม 2569
  { day: 7, dateCode: '2569-01-05', shiftCode: 'D', tuple: [1, 3, 0, 0, 0, 3, 0, 0, 0, 1, 0, 2, 1, 0, 0, 0, 4, 0, 0, 0, 3, 1, 0, 0, 1, 3, 0] },
  { day: 7, dateCode: '2569-01-05', shiftCode: 'M', tuple: [3, 5, 0, 0, 3, 5, 0, 0, 0, 0, 3, 5, 0, 0, 0, 0, 7, 0, 0, 1, 5, 3, 0, 0, 0, 7, 1] },
  { day: 7, dateCode: '2569-01-05', shiftCode: 'A', tuple: [4, 4, 0, 0, 5, 1, 0, 0, 1, 1, 3, 2, 0, 1, 0, 0, 5, 2, 0, 1, 7, 0, 1, 0, 1, 7, 0] },
];

export const NY2569_SHIFTS: ErShiftReport[] = RAW_NY2569_SHIFTS.map((row) => {
  const shiftId = getShiftId(row.dateCode, row.shiftCode);
  return {
    id: shiftId,
    shiftId,
    campaignDay: row.day,
    reportDate: row.dateCode,
    shiftCode: row.shiftCode,
    ...tupleToShiftCounts(row.tuple),
    visibility: 'agency',
    updatedByName: 'ข้อมูลอ้างอิงจริง รพ.บุรีรัมย์ (ปีใหม่ 2569)',
    updatedByUid: 'historical-2569',
  };
});

export const NY2569_SHIFT_MAP = new Map<string, ErShiftReport>(
  NY2569_SHIFTS.map((s) => [s.shiftId, s]),
);

export const NY2569_TOTALS = sumShiftCounts(NY2569_SHIFTS);

// Verified verbatim from official Buriram Hospital ER New Year 2569 Form 2 (ตารางสรุปยอดจำนวนผู้ป่วยฯ)
export const NY2569_FORM2_DAILY_ROWS: Form2DailyRow[] = [
  {
    day: NY2569_DAYS[0],
    mueangCount: 17, referCount: 6, injuredTotal: 23,
    shiftD: 3, shiftM: 1, shiftA: 19, shiftTotal: 23,
    admit: 11, dc: 12, dead: 0, statusTotal: 23,
    vehiclePedestrian: 1, vehicleBicycle: 0, vehicleMC: 20, vehicleCar: 2, vehiclePickup: 0, vehicleOther: 0, vehicleTotal: 23,
  },
  {
    day: NY2569_DAYS[1],
    mueangCount: 22, referCount: 3, injuredTotal: 25,
    shiftD: 7, shiftM: 6, shiftA: 12, shiftTotal: 25,
    admit: 15, dc: 10, dead: 0, statusTotal: 25,
    vehiclePedestrian: 1, vehicleBicycle: 0, vehicleMC: 23, vehicleCar: 0, vehiclePickup: 1, vehicleOther: 0, vehicleTotal: 25,
  },
  {
    day: NY2569_DAYS[2],
    mueangCount: 24, referCount: 9, injuredTotal: 33,
    shiftD: 12, shiftM: 6, shiftA: 15, shiftTotal: 33,
    admit: 17, dc: 15, dead: 1, statusTotal: 33,
    vehiclePedestrian: 1, vehicleBicycle: 0, vehicleMC: 28, vehicleCar: 0, vehiclePickup: 3, vehicleOther: 1, vehicleTotal: 33,
  },
  {
    day: NY2569_DAYS[3],
    mueangCount: 18, referCount: 10, injuredTotal: 28,
    shiftD: 16, shiftM: 5, shiftA: 7, shiftTotal: 28,
    admit: 18, dc: 10, dead: 0, statusTotal: 28,
    vehiclePedestrian: 1, vehicleBicycle: 1, vehicleMC: 24, vehicleCar: 1, vehiclePickup: 1, vehicleOther: 0, vehicleTotal: 28,
  },
  {
    day: NY2569_DAYS[4],
    mueangCount: 8, referCount: 2, injuredTotal: 10,
    shiftD: 6, shiftM: 0, shiftA: 4, shiftTotal: 10,
    admit: 2, dc: 7, dead: 1, statusTotal: 10,
    vehiclePedestrian: 0, vehicleBicycle: 0, vehicleMC: 9, vehicleCar: 0, vehiclePickup: 1, vehicleOther: 0, vehicleTotal: 10,
  },
  {
    day: NY2569_DAYS[5],
    mueangCount: 8, referCount: 4, injuredTotal: 12,
    shiftD: 4, shiftM: 0, shiftA: 8, shiftTotal: 12,
    admit: 6, dc: 5, dead: 1, statusTotal: 12,
    vehiclePedestrian: 1, vehicleBicycle: 0, vehicleMC: 11, vehicleCar: 0, vehiclePickup: 0, vehicleOther: 0, vehicleTotal: 12,
  },
  {
    day: NY2569_DAYS[6],
    mueangCount: 17, referCount: 3, injuredTotal: 20,
    shiftD: 4, shiftM: 8, shiftA: 8, shiftTotal: 20,
    admit: 5, dc: 15, dead: 0, statusTotal: 20,
    vehiclePedestrian: 0, vehicleBicycle: 0, vehicleMC: 16, vehicleCar: 2, vehiclePickup: 0, vehicleOther: 2, vehicleTotal: 20,
  },
];

export const NY2569_FORM2_TOTALS = {
  mueangCount: 114,
  referCount: 37,
  injuredTotal: 151,
  shiftD: 52,
  shiftM: 26,
  shiftA: 73,
  shiftTotal: 151,
  admit: 74,
  dc: 74,
  dead: 3,
  statusTotal: 151,
  vehiclePedestrian: 5,
  vehicleBicycle: 1,
  vehicleMC: 131,
  vehicleCar: 5,
  vehiclePickup: 6,
  vehicleOther: 3,
  vehicleTotal: 151,
} as const;

export const NY2569_FORM2_REMARKS = [
  'Dead ในเมือง 2 ราย',
  'Dead Refer รพช 1 ราย',
] as const;

export const NY2569_SUMMARY_METRICS = {
  totalPatients: NY2569_FORM2_TOTALS.injuredTotal, // 151 (Official Form 2 grand total)
  totalInjured: NY2569_TOTALS.injuredMale + NY2569_TOTALS.injuredFemale, // 151
  totalDead: NY2569_FORM2_TOTALS.dead, // 3 (ในเมือง 2, Refer รพช 1)
  mueangTotal: NY2569_FORM2_TOTALS.mueangCount, // 114
  mueangInjured: NY2569_TOTALS.mueangInjuredMale + NY2569_TOTALS.mueangInjuredFemale, // 114
  mueangDead: 2,
  referDead: 1,
  admitTotal: NY2569_FORM2_TOTALS.admit, // 74 (อ.เมือง + Refer)
  dcTotal: NY2569_FORM2_TOTALS.dc, // 74
  admitMueang: NY2569_TOTALS.admitMueangMale + NY2569_TOTALS.admitMueangFemale, // 39
  dcMueang: NY2569_TOTALS.dcMueangMale + NY2569_TOTALS.dcMueangFemale, // 74
  referTotal: NY2569_FORM2_TOTALS.referCount, // 37
  shiftD: NY2569_FORM2_TOTALS.shiftD, // 52
  shiftM: NY2569_FORM2_TOTALS.shiftM, // 26
  shiftA: NY2569_FORM2_TOTALS.shiftA, // 73
  vehicleMC: NY2569_FORM2_TOTALS.vehicleMC, // 131
  measureNone: NY2569_TOTALS.measureNone, // 130
  alcoholYes: NY2569_TOTALS.alcoholYes, // 51
  alcoholTotal:
    NY2569_TOTALS.alcoholYes + NY2569_TOTALS.alcoholNo + NY2569_TOTALS.alcoholUnknown, // 151
};
