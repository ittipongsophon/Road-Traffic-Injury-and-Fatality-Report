import {
  deriveTimeSlotFromTime,
  ER_SHIFTS,
  PatientCaseInput,
  ShiftCode,
  TimeSlotCode,
} from '../types/erReport';
import { createEmptyEmsDispatchCounts, EmsDispatchCounts } from '../types/emsDispatch';

export interface SamplePaperFormRow {
  rowNo: number;
  summaryLabel: string;
  details: string;
  input: Omit<PatientCaseInput, 'shiftCode' | 'timeSlot'> & {
    shiftCodeOverride?: ShiftCode;
    timeSlotOverride?: TimeSlotCode;
  };
}

export interface SamplePaperFormSheet {
  sheetId: string;
  sheetNo: number;
  imagePath: string;
  title: string;
  campaignDay: 1 | 2;
  reportDateLabel: string;
  defaultShiftCode: ShiftCode;
  reporterName: string;
  formNote?: string;
  rows: SamplePaperFormRow[];
}

export interface EmsShiftDeltaSummary {
  campaignDay: number;
  shiftCode: ShiftCode;
  dateLabel: string;
  shiftLabel: string;
  summarizerLabel: string;
  delta: EmsDispatchCounts;
  caseCount: number;
}

function resolveTimeSlot(
  incidentTime: string | undefined,
  shiftCode: ShiftCode,
  override?: TimeSlotCode,
): TimeSlotCode {
  if (override) return override;
  if (incidentTime) {
    const derived = deriveTimeSlotFromTime(incidentTime);
    if (derived) return derived;
  }
  if (shiftCode === 'D') return '00_06';
  if (shiftCode === 'M') return '06_12';
  return '18_24';
}

export const SAMPLE_PAPER_FORM_SHEETS: SamplePaperFormSheet[] = [
  {
    sheetId: 'sheet-01',
    sheetNo: 1,
    imagePath: '/assets/aistudio/S__21299248_d7d4e302.jpg',
    title: 'แผ่นที่ 1 · 30 ธ.ค. 2569 (เวรเช้า 08.00–16.00 น.)',
    campaignDay: 2,
    reportDateLabel: '30 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'เวรเช้า ER (30/12/69)',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 30 ปี · ผู้ขับขี่ จยย. (01:10 น.)',
        details:
          'ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วยพื้นฐาน (BLS) นำส่ง · ไม่ Admit (จำหน่าย) · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '01:10',
          gender: 'F',
          age: 30,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'unknown',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'bls',
          transportChannel: 'ems',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 1 รายที่ 1 (เวรเช้า · จำหน่าย)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · ชาย อายุ 24 ปี · ผู้ขับขี่ จยย. (07:45 น.)',
        details:
          'คู่กรณี จยย. · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วยขั้นสูง (ALS) นำส่ง · Admit (ตึก ศช.2)',
        input: {
          campaignDay: 2,
          incidentTime: '07:45',
          gender: 'M',
          age: 24,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'unknown',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'mc',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'als',
          transportChannel: 'ems',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'ตึก ศช.2 (ER 12:10 น.)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 1 รายที่ 2 (Admit ศช.2)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-02',
    sheetNo: 2,
    imagePath: '/assets/aistudio/S__21299247_56b0ccb6.jpg',
    title: 'แผ่นที่ 2 · 30 ธ.ค. 2569 (เวรเช้า)',
    campaignDay: 2,
    reportDateLabel: '30 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'น.ส.อภิชญา ขุนรอดรัมย์',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 78 ปี · ผู้ขับขี่ จยย. (09:50 น.)',
        details:
          'ถนนในเมือง · คู่กรณี จยย. · ไม่ใส่หมวก · ไม่ดื่มสุรา · นำส่งเอง/ญาติ · ไม่ Admit (OPD Ortho) · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '09:50',
          gender: 'F',
          age: 78,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'mc',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 2 (OPD Ortho)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-03',
    sheetNo: 3,
    imagePath: '/assets/aistudio/S__21299245_b5d20477.jpg',
    title: 'แผ่นที่ 3 · 30 ธ.ค. 2569 (เวรเช้า 13.00–13.40 น.)',
    campaignDay: 2,
    reportDateLabel: '30 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'รุ่งฤดี ทองบ่อ',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 23 ปี · ผู้ขับขี่ จยย. (13:00 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '13:00',
          gender: 'F',
          age: 23,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 3 รายที่ 1 (D/C)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · หญิง อายุ 38 ปี · ผู้ขับขี่ จยย. (13:40 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '13:40',
          gender: 'F',
          age: 38,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 3 รายที่ 2 (D/C)',
        },
      },
      {
        rowNo: 3,
        summaryLabel: 'รายที่ 3 · ชาย อายุ 66 ปี · ผู้ขับขี่ จยย. (13:20 น.)',
        details:
          'ถนนในเมือง · คู่กรณี ปิกอัพ · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · Admit (ตึก ศช.2)',
        input: {
          campaignDay: 2,
          incidentTime: '13:20',
          gender: 'M',
          age: 66,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'pickup',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'admit',
          referStatus: 'none',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 3 รายที่ 3 (Admit ศช.2)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-04',
    sheetNo: 4,
    imagePath: '/assets/aistudio/S__21299244_545882d0.jpg',
    title: 'แผ่นที่ 4 · 30 ธ.ค. 2569 (เวรเช้า 08.00–16.00 น.)',
    campaignDay: 2,
    reportDateLabel: '30 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'อินทิรา โสรัจจ',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 14 ปี · ผู้ขับขี่ จยย. (07:45 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '07:45',
          gender: 'F',
          age: 14,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 4 รายที่ 1 (D/C)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · หญิง อายุ 54 ปี · ผู้ขับขี่ จยย. (08:30 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '08:30',
          gender: 'F',
          age: 54,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 4 รายที่ 2 (D/C)',
        },
      },
      {
        rowNo: 3,
        summaryLabel: 'รายที่ 3 · หญิง อายุ 20 ปี · ผู้ขับขี่ จยย. (09:20 น.)',
        details:
          'ถนนในเมือง · คู่กรณี รถเก๋ง/แท็กซี่ · ใส่หมวก · ไม่ดื่มสุรา · มูลนิธิ/อาสาสมัครนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '09:20',
          gender: 'F',
          age: 20,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'car_taxi',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'foundation',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 4 รายที่ 3 (D/C)',
        },
      },
      {
        rowNo: 4,
        summaryLabel: 'รายที่ 4 · ชาย อายุ 18 ปี · ผู้ขับขี่ จยย. (12:00 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '12:00',
          gender: 'M',
          age: 18,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 4 รายที่ 4 (D/C)',
        },
      },
      {
        rowNo: 5,
        summaryLabel: 'รายที่ 5 · ชาย อายุ 16 ปี · ผู้ขับขี่ จยย. (12:35 น.)',
        details:
          'ถนนในเมือง · คู่กรณี จยย. · ใส่หมวก · ไม่ดื่มสุรา · หน่วยขั้นสูง (ALS) นำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 2,
          incidentTime: '12:35',
          gender: 'M',
          age: 16,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'mc',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'als',
          transportChannel: 'ems',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 4 รายที่ 5 (D/C)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-05',
    sheetNo: 5,
    imagePath: '/assets/aistudio/S__21299243_82fb3d65.jpg',
    title: 'แผ่นที่ 5 · 30 ธ.ค. 2569 (เวรดึก)',
    campaignDay: 2,
    reportDateLabel: '30 ธันวาคม 2569',
    defaultShiftCode: 'D',
    reporterName: 'ลิตา เกษมีคณ',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · ชาย · ผู้ขับขี่ จยย.',
        details:
          'ถนนในเมือง · คู่กรณี รถเก๋ง/แท็กซี่ · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · Admit (EMS ขาหัก)',
        input: {
          campaignDay: 2,
          gender: 'M',
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'car_taxi',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'admit',
          referStatus: 'none',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 1 (เวรดึก · EMS ขาหัก)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · หญิง อายุ 19 ปี · ผู้ขับขี่ จยย.',
        details:
          'ถนนในเมือง · คู่กรณี รถเก๋ง/แท็กซี่ · ไม่ใส่หมวก · ไม่ดื่มสุรา · มูลนิธิ/อาสาสมัครนำส่ง · Admit',
        input: {
          campaignDay: 2,
          gender: 'F',
          age: 19,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'car_taxi',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'foundation',
          transportChannel: 'rescue',
          outcome: 'admit',
          referStatus: 'none',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 2 (เวรดึก · Admit)',
        },
      },
      {
        rowNo: 3,
        summaryLabel: 'รายที่ 3 · ชาย อายุ 17 ปี · โดยสาร จยย. (19:00 น.)',
        details:
          'คู่กรณี สัตว์ (สุนัข) · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วยขั้นสูง (ALS) · Refer จาก รพ.นางรอง · Admit (ศช.2)',
        input: {
          campaignDay: 2,
          incidentTime: '19:00',
          gender: 'M',
          age: 17,
          origin: 'refer',
          injuredRole: 'passenger',
          roadType: 'unknown',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'other',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'als',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.นางรอง (Admit ศช.2)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 3 (คู่กรณีสุนัข · Refer รพ.นางรอง · ศช.2)',
        },
      },
      {
        rowNo: 4,
        summaryLabel: 'รายที่ 4 · ชาย อายุ 50 ปี · ผู้ขับขี่ จยย. (20:45 น.)',
        details:
          'ถนนในเมือง · ไม่มีคู่กรณี · ไม่ใส่หมวก · ดื่มสุรา · Refer จาก รพ.สตึก · Admit (ศช.2)',
        input: {
          campaignDay: 2,
          incidentTime: '20:45',
          gender: 'M',
          age: 50,
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'yes',
          transportBy: 'bls',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.สตึก (Admit ศช.2)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 4 (Refer รพ.สตึก · ศช.2)',
        },
      },
      {
        rowNo: 5,
        summaryLabel: 'รายที่ 5 · ชาย อายุ 18 ปี · ผู้ขับขี่ จยย. (23:00 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C (ปฏิเสธการรักษา)',
        input: {
          campaignDay: 2,
          incidentTime: '23:00',
          gender: 'M',
          age: 18,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 5 (D/C ปฏิเสธการรักษา)',
        },
      },
      {
        rowNo: 6,
        summaryLabel: 'รายที่ 6 · ชาย อายุ 52 ปี · ผู้ขับขี่ จยย. (02:55 น.)',
        details:
          'ถนนทางหลวง · คู่กรณี จยย. · ไม่ใส่หมวก · ไม่ทราบสุรา · Refer จาก รพ.นางรอง · Admit (ศช.2)',
        input: {
          campaignDay: 2,
          incidentTime: '02:55',
          gender: 'M',
          age: 52,
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'highway',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'mc',
          safetyMeasure: 'none',
          alcohol: 'unknown',
          transportBy: 'bls',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.นางรอง (Admit ศช.2)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 6 (Refer รพ.นางรอง · ศช.2)',
        },
      },
      {
        rowNo: 7,
        summaryLabel: 'รายที่ 7 · ชาย อายุ 62 ปี · ผู้ขับขี่ จยย. (00:00 น.)',
        details:
          'ถนนในเมือง · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · ไม่ Admit (Obs. / จำหน่าย)',
        input: {
          campaignDay: 2,
          incidentTime: '00:00',
          gender: 'M',
          age: 62,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 5 รายที่ 7 (Obs. / จำหน่าย)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-06',
    sheetNo: 6,
    imagePath: '/assets/aistudio/S__21299242_df32a5e4.jpg',
    title: 'แผ่นที่ 6 · 30 ธ.ค. 2569 (เวรดึก · 3 รายใช้งานจริง)',
    campaignDay: 2,
    reportDateLabel: '30 ธันวาคม 2569',
    defaultShiftCode: 'D',
    reporterName: 'เวรดึก ER (30/12/69)',
    formNote: 'ข้ามแถวที่ 4 ซึ่งขีดเส้นฆ่าด้วยหมึกแดงบนแบบฟอร์ม (ข้อมูลซ้ำกับแผ่นที่ 1 รายที่ 1 เวลา 01:10 น.)',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · ชาย · ผู้ขับขี่ จยย. (20:05 น.)',
        details:
          'คู่กรณี ปิกอัพ · ใส่หมวก · ไม่ดื่มสุรา · Refer (เกิดเหตุ จ.ปราจีนบุรี) · Admit',
        input: {
          campaignDay: 2,
          incidentTime: '20:05',
          gender: 'M',
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'unknown',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'pickup',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'bls',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'เกิดเหตุ จ.ปราจีนบุรี (Refer รพ.ในเครือข่าย)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 6 รายที่ 1 (เกิดเหตุ จ.ปราจีนบุรี · Admit)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · ชาย อายุ 18 ปี · โดยสาร จยย.',
        details:
          'ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · Refer จาก รพ.นางรอง · Admit (ศช.2)',
        input: {
          campaignDay: 2,
          gender: 'M',
          age: 18,
          origin: 'refer',
          injuredRole: 'passenger',
          roadType: 'unknown',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'bls',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.นางรอง (Admit ศช.2)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 6 รายที่ 2 (Refer รพ.นางรอง · ศช.2)',
        },
      },
      {
        rowNo: 3,
        summaryLabel: 'รายที่ 3 · หญิง อายุ 29 ปี · ผู้ขับขี่ จักรยาน (03:50 น.)',
        details:
          'ถนนในเมือง · คู่กรณี จยย. · ไม่ใส่หมวก · ดื่มสุรา · หน่วย FR (กู้ภัย) · ปฏิเสธการรักษา (D/C)',
        input: {
          campaignDay: 2,
          incidentTime: '03:50',
          gender: 'F',
          age: 29,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'bicycle',
          injuredVehicleDetail: 'bicycle',
          counterpartVehicle: 'mc',
          safetyMeasure: 'none',
          alcohol: 'yes',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 30 ธ.ค. 2569 แผ่นที่ 6 รายที่ 3 (กู้ภัยนำส่ง · ปฏิเสธการรักษา)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-07',
    sheetNo: 7,
    imagePath: '/assets/aistudio/S__21299241_149219d7.jpg',
    title: 'แผ่นที่ 7 · 29 ธ.ค. 2569 (เวรดึก)',
    campaignDay: 1,
    reportDateLabel: '29 ธันวาคม 2569',
    defaultShiftCode: 'D',
    reporterName: 'เวรดึก ER (29/12/69)',
    formNote: 'หัวกระดาษเขียน 29 มค 69 เวรดึก (บันทึกในชุดข้อมูลรอบเทศกาล 29 ธ.ค. 2569 เวรดึก)',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 20 ปี · ผู้ขับขี่ จยย. (01:00 น.)',
        details:
          'ถนนในเมือง (ต.ในเมือง) · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          incidentTime: '01:00',
          gender: 'F',
          age: 20,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 7 รายที่ 1 (ต.ในเมือง · D/C)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · ชาย · ผู้ขับขี่ จยย. (01:00 น.)',
        details:
          'ถนนในเมือง (ต.ลุมปุ๊ก) · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          incidentTime: '01:00',
          gender: 'M',
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 7 รายที่ 2 (ต.ลุมปุ๊ก · D/C)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-08',
    sheetNo: 8,
    imagePath: '/assets/aistudio/S__21299240_7de1d912.jpg',
    title: 'แผ่นที่ 8 · 29 ธ.ค. 2569 (เวรเช้า)',
    campaignDay: 1,
    reportDateLabel: '29 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'ชนมน ลุณรัมย์',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 51 ปี · ผู้ขับขี่ จยย. (07:50 น.)',
        details:
          'ถนนในเมือง · คู่กรณี จยย. · ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          incidentTime: '07:50',
          gender: 'F',
          age: 51,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'mc',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 8 รายที่ 1 (D/C)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · ชาย อายุ 24 ปี · ผู้ขับขี่ จยย. (02:00 น.)',
        details:
          'ถนนในเมือง · ไม่มีคู่กรณี · ใส่หมวก · ไม่ดื่มสุรา · หน่วยขั้นสูง (ALS) นำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          incidentTime: '02:00',
          gender: 'M',
          age: 24,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'helmet',
          alcohol: 'no',
          transportBy: 'als',
          transportChannel: 'ems',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 8 รายที่ 2 (D/C)',
        },
      },
      {
        rowNo: 3,
        summaryLabel: 'รายที่ 3 · หญิง อายุ 56 ปี · ผู้ขับขี่ จยย. (08:00 น.)',
        details:
          'ถนนชนบท · คู่กรณี ปิกอัพ · ไม่ใส่หมวก · ไม่ดื่มสุรา · Refer จาก รพ.พุทไธสง · Admit (ตึก ศก.ชาย)',
        input: {
          campaignDay: 1,
          incidentTime: '08:00',
          gender: 'F',
          age: 56,
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'pickup',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.พุทไธสง (Admit ศก.ชาย)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 8 รายที่ 3 (Refer รพ.พุทไธสง · Admit ศก.ชาย)',
        },
      },
      {
        rowNo: 4,
        summaryLabel: 'รายที่ 4 · ชาย อายุ 20 ปี · โดยสาร จยย. (10:50 น.)',
        details:
          'ถนนทางหลวง · คู่กรณี ปิกอัพ · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · Admit (ตึก ศช.2)',
        input: {
          campaignDay: 1,
          incidentTime: '10:50',
          gender: 'M',
          age: 20,
          origin: 'mueang',
          injuredRole: 'passenger',
          roadType: 'highway',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'pickup',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'admit',
          referStatus: 'none',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 8 รายที่ 4 (Admit ศช.2)',
        },
      },
      {
        rowNo: 5,
        summaryLabel: 'รายที่ 5 · หญิง อายุ 52 ปี · ผู้ขับขี่ จยย. (10:50 น.)',
        details:
          'ถนนในเมือง · คู่กรณี ปิกอัพ · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วย FR นำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          incidentTime: '10:50',
          gender: 'F',
          age: 52,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'pickup',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'fr',
          transportChannel: 'rescue',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 8 รายที่ 5 (D/C)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-09',
    sheetNo: 9,
    imagePath: '/assets/aistudio/S__21299239_fe4e1a67.jpg',
    title: 'แผ่นที่ 9 · 29 ธ.ค. 2569 (เวรเช้า · รับ Refer รพช.)',
    campaignDay: 1,
    reportDateLabel: '29 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'เวรเช้า ER (29/12/69)',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · ชาย อายุ 60 ปี · ผู้ขับขี่ รถไถนา (อื่น ๆ)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ไม่ใส่หมวก/ไม่คาด · ดื่มสุรา · Refer จาก รพ.โนนสุวรรณ · Admit (ศช.2)',
        input: {
          campaignDay: 1,
          gender: 'M',
          age: 60,
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'other',
          injuredVehicleDetail: 'other',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'yes',
          transportBy: 'bls',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.โนนสุวรรณ (Admit ศช.2)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 9 รายที่ 1 (รถไถนา · Refer รพ.โนนสุวรรณ · ศช.2)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · หญิง อายุ 14 ปี · จยย. (08:30 น.)',
        details:
          'ถนนชนบท · คู่กรณี จยย. · ไม่ใส่หมวก · ไม่ดื่มสุรา · Refer จาก รพ.บ้านใหม่ไชยพจน์ · Admit (ศช.6)',
        input: {
          campaignDay: 1,
          incidentTime: '08:30',
          gender: 'F',
          age: 14,
          origin: 'refer',
          injuredRole: 'unknown',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'mc',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'bls',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.บ้านใหม่ไชยพจน์ (Admit ศช.6)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 9 รายที่ 2 (Refer รพ.บ้านใหม่ · Admit ศช.6)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-10',
    sheetNo: 10,
    imagePath: '/assets/aistudio/S__21299238_3dc5f9ad.jpg',
    title: 'แผ่นที่ 10 · 29 ธ.ค. 2569 (เวรบ่าย 16:30 น.)',
    campaignDay: 1,
    reportDateLabel: '29 ธันวาคม 2569',
    defaultShiftCode: 'A',
    reporterName: 'เวรบ่าย ER (29/12/69)',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · ชาย อายุ 84 ปี · ผู้ขับขี่ จยย. (16:30 น.)',
        details:
          'ถนนชนบท · ไม่มีคู่กรณี · ใส่หมวก · ดื่มสุรา · หน่วย FR + Refer จาก รพ.โนนสุวรรณ · Admit (ศช.2)',
        input: {
          campaignDay: 1,
          incidentTime: '16:30',
          gender: 'M',
          age: 84,
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'helmet',
          alcohol: 'yes',
          transportBy: 'fr',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.โนนสุวรรณ (Admit ศช.2)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 10 (หน่วย FR · Refer รพ.โนนสุวรรณ · ศช.2)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-11',
    sheetNo: 11,
    imagePath: '/assets/aistudio/S__21299237_543e5a85.jpg',
    title: 'แผ่นที่ 11 · 29 ธ.ค. 2569 (เวรบ่าย · นอกเมือง)',
    campaignDay: 1,
    reportDateLabel: '29 ธันวาคม 2569',
    defaultShiftCode: 'A',
    reporterName: 'ชัยวุฒิ เสียมรัมย์',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · หญิง อายุ 42 ปี · ผู้ขับขี่ จยย. (17:53 น.)',
        details:
          'ถนนชนบท (นอกเมือง) · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · Refer จาก รพ.หนองหงส์ · Admit (ศช.6)',
        input: {
          campaignDay: 1,
          incidentTime: '17:53',
          gender: 'F',
          age: 42,
          origin: 'refer',
          injuredRole: 'driver',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.หนองหงส์ (Admit ศช.6)',
          treatmentOutcome: 'unknown',
          triageLevel: 'emergency',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 11 รายที่ 1 (นอกเมือง · Refer รพ.หนองหงส์ · ศช.6)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · หญิง อายุ 19 ปี · จยย. (18:00 น.)',
        details:
          'ถนนชนบท (นอกเมือง) · คู่กรณี รถบรรทุก · ไม่ใส่หมวก · ไม่ดื่มสุรา · หน่วยขั้นสูง (ALS) · Refer จาก รพ.พุทไธสง · Admit (ศช.6)',
        input: {
          campaignDay: 1,
          incidentTime: '18:00',
          gender: 'F',
          age: 19,
          origin: 'refer',
          injuredRole: 'unknown',
          roadType: 'rural',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'truck',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'als',
          transportChannel: 'refer',
          outcome: 'admit',
          referStatus: 'before_admit',
          referDestination: 'รพ.พุทไธสง (Admit ศช.6)',
          treatmentOutcome: 'unknown',
          triageLevel: 'critical',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 11 รายที่ 2 (นอกเมือง · Refer รพ.พุทไธสง · ศช.6)',
        },
      },
    ],
  },
  {
    sheetId: 'sheet-12',
    sheetNo: 12,
    imagePath: '/assets/aistudio/S__21299236_02f332ba.jpg',
    title: 'แผ่นที่ 12 · 29 ธ.ค. 2569 (เวรเช้า)',
    campaignDay: 1,
    reportDateLabel: '29 ธันวาคม 2569',
    defaultShiftCode: 'M',
    reporterName: 'สุทธิมล ภูบาล',
    rows: [
      {
        rowNo: 1,
        summaryLabel: 'รายที่ 1 · ชาย อายุ 17 ปี · ผู้ขับขี่ จยย.',
        details:
          'ถนนในเมือง (อ.เมือง) · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          gender: 'M',
          age: 17,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'urban',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 12 รายที่ 1 (D/C)',
        },
      },
      {
        rowNo: 2,
        summaryLabel: 'รายที่ 2 · ชาย อายุ 12 ปี · ผู้ขับขี่ จยย.',
        details:
          'ถนนทางหลวง (อ.เมือง) · ไม่มีคู่กรณี · ไม่ใส่หมวก · ไม่ดื่มสุรา · ญาติ/ผู้ประสบเหตุนำส่ง · D/C · ทุเลา/หาย',
        input: {
          campaignDay: 1,
          gender: 'M',
          age: 12,
          origin: 'mueang',
          injuredRole: 'driver',
          roadType: 'highway',
          vehicle: 'mc',
          injuredVehicleDetail: 'mc',
          counterpartVehicle: 'none',
          safetyMeasure: 'none',
          alcohol: 'no',
          transportBy: 'self_relative',
          transportChannel: 'self',
          outcome: 'dc',
          referStatus: 'none',
          treatmentOutcome: 'recovered',
          triageLevel: 'urgent',
          note: 'นำเข้าจากแบบฟอร์มกระดาษ 29 ธ.ค. 2569 แผ่นที่ 12 รายที่ 2 (D/C)',
        },
      },
    ],
  },
];

export const TOTAL_SAMPLE_CASES_COUNT = SAMPLE_PAPER_FORM_SHEETS.reduce(
  (sum, sheet) => sum + sheet.rows.length,
  0,
);

export function buildCaseInputsFromSelectedSheets(selectedSheetIds: string[]): PatientCaseInput[] {
  const idSet = new Set(selectedSheetIds);
  const result: PatientCaseInput[] = [];

  for (const sheet of SAMPLE_PAPER_FORM_SHEETS) {
    if (!idSet.has(sheet.sheetId)) continue;
    for (const row of sheet.rows) {
      const shiftCode = row.input.shiftCodeOverride ?? sheet.defaultShiftCode;
      const timeSlot = resolveTimeSlot(row.input.incidentTime, shiftCode, row.input.timeSlotOverride);
      const { shiftCodeOverride: _sc, timeSlotOverride: _ts, ...baseInput } = row.input;
      result.push({
        ...baseInput,
        shiftCode,
        timeSlot,
      });
    }
  }

  return result;
}

export function buildEmsDeltasFromSelectedSheets(selectedSheetIds: string[]): EmsShiftDeltaSummary[] {
  const idSet = new Set(selectedSheetIds);
  const grouped = new Map<
    string,
    {
      campaignDay: number;
      shiftCode: ShiftCode;
      dateLabel: string;
      delta: EmsDispatchCounts;
      reporters: Set<string>;
      caseCount: number;
    }
  >();

  for (const sheet of SAMPLE_PAPER_FORM_SHEETS) {
    if (!idSet.has(sheet.sheetId)) continue;
    for (const row of sheet.rows) {
      const shiftCode = row.input.shiftCodeOverride ?? sheet.defaultShiftCode;
      const key = `${sheet.campaignDay}_${shiftCode}`;
      let entry = grouped.get(key);
      if (!entry) {
        entry = {
          campaignDay: sheet.campaignDay,
          shiftCode,
          dateLabel: sheet.reportDateLabel,
          delta: createEmptyEmsDispatchCounts(),
          reporters: new Set<string>(),
          caseCount: 0,
        };
        grouped.set(key, entry);
      }

      entry.caseCount += 1;
      entry.delta.totalCaseReports += 1;
      if (sheet.reporterName) {
        entry.reporters.add(sheet.reporterName);
      }

      const { origin, transportBy, outcome } = row.input;

      if (origin === 'refer') {
        entry.delta.referAndWardCoord += 1;
        if (transportBy === 'als') {
          entry.delta.communityAls += 1;
        } else if (transportBy === 'fr') {
          entry.delta.communityFr += 1;
        } else if (transportBy === 'bls') {
          entry.delta.communityBls += 1;
        }
      } else {
        if (transportBy === 'als') {
          entry.delta.buriramAlsTraumaOut += 1;
          if (outcome === 'admit') {
            entry.delta.buriramAlsTraumaAdmit += 1;
          }
        } else if (transportBy === 'bls') {
          entry.delta.blsTraumaOut += 1;
          if (outcome === 'admit') {
            entry.delta.blsTraumaAdmit += 1;
          }
        } else if (transportBy === 'fr' || transportBy === 'foundation') {
          entry.delta.frTraumaOut += 1;
          if (outcome === 'admit') {
            entry.delta.frTraumaAdmit += 1;
          }
        }
      }
    }
  }

  return Array.from(grouped.values())
    .sort((a, b) => {
      if (a.campaignDay !== b.campaignDay) return a.campaignDay - b.campaignDay;
      const order: Record<ShiftCode, number> = { M: 0, D: 1, A: 2 };
      return order[a.shiftCode] - order[b.shiftCode];
    })
    .map((entry) => {
      const shiftMeta = ER_SHIFTS.find((s) => s.code === entry.shiftCode);
      const firstReporter = Array.from(entry.reporters)[0] || 'เจ้าหน้าที่ ER';
      return {
        campaignDay: entry.campaignDay,
        shiftCode: entry.shiftCode,
        dateLabel: entry.dateLabel,
        shiftLabel: shiftMeta ? shiftMeta.fullLabel : entry.shiftCode,
        summarizerLabel: `${firstReporter} (นำเข้าฟอร์ม)`.slice(0, 60),
        delta: entry.delta,
        caseCount: entry.caseCount,
      };
    });
}
