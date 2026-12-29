import { Timestamp } from 'firebase/firestore';

export type Region =
  | 'เหนือ'
  | 'ตะวันออกเฉียงเหนือ'
  | 'กลาง'
  | 'ตะวันออก'
  | 'ตะวันตก'
  | 'ใต้'
  | 'กรุงเทพมหานคร';

export type IncidentCategory =
  | 'อุบัติเหตุทางถนน'
  | 'อัคคีภัย'
  | 'เหตุฉุกเฉินทางการแพทย์'
  | 'ปัญหาการจราจร'
  | 'สาธารณภัยอื่นๆ';

export type IncidentCause =
  | 'ขับรถเร็วเกินกำหนด'
  | 'ดื่มแล้วขับ'
  | 'ตัดหน้ากระชั้นชิด'
  | 'หลับใน'
  | 'ทัศนวิสัย/สภาพถนน'
  | 'อุปกรณ์รถบกพร่อง'
  | 'อื่นๆ';

export type VehicleType =
  | 'รถจักรยานยนต์'
  | 'รถกระบะ'
  | 'รถยนต์นั่งส่วนบุคคล'
  | 'รถโดยสารสาธารณะ'
  | 'รถบรรทุก'
  | 'ไม่มียานพาหนะ/อื่นๆ';

export type SeverityLevel = 'เล็กน้อย' | 'ปานกลาง' | 'รุนแรง';

export type IncidentStatus = 'pending' | 'verified' | 'closed';

export type CheckpointType = 'จุดตรวจหลัก' | 'ด่านชุมชน' | 'จุดบริการประชาชน';

export type CheckpointStatus = 'active' | 'shift_change' | 'closed';

export type ReportVisibility = 'agency' | 'private';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  agency: string;
  province: string;
  region: Region;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface IncidentReport {
  id: string;
  reportCode: string;
  campaignDay: number;
  incidentDate: string;
  incidentTime: string;
  region: Region;
  province: string;
  district: string;
  location: string;
  category: IncidentCategory;
  cause: IncidentCause;
  vehicleType: VehicleType;
  severity: SeverityLevel;
  injuredCount: number;
  fatalitiesCount: number;
  status: IncidentStatus;
  visibility: ReportVisibility;
  summary: string;
  agency: string;
  reporterName: string;
  reporterUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CheckpointReport {
  id: string;
  checkpointCode: string;
  campaignDay: number;
  reportDate: string;
  checkpointName: string;
  checkpointType: CheckpointType;
  region: Region;
  province: string;
  district: string;
  officersOnDuty: number;
  vehiclesChecked: number;
  violationsCount: number;
  alcoholViolations: number;
  helmetViolations: number;
  speedViolations: number;
  status: CheckpointStatus;
  visibility: ReportVisibility;
  notes: string;
  agency: string;
  reporterName: string;
  reporterUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CampaignDayOption {
  day: number;
  dateCode: string;
  shortLabel: string;
  fullLabel: string;
}

export const CAMPAIGN_DAYS: CampaignDayOption[] = [
  { day: 1, dateCode: '2569-12-29', shortLabel: '29 ธ.ค.', fullLabel: 'วันที่ 1 · 29 ธ.ค. 2569' },
  { day: 2, dateCode: '2569-12-30', shortLabel: '30 ธ.ค.', fullLabel: 'วันที่ 2 · 30 ธ.ค. 2569' },
  { day: 3, dateCode: '2569-12-31', shortLabel: '31 ธ.ค.', fullLabel: 'วันที่ 3 · 31 ธ.ค. 2569' },
  { day: 4, dateCode: '2570-01-01', shortLabel: '1 ม.ค.', fullLabel: 'วันที่ 4 · 1 ม.ค. 2570' },
  { day: 5, dateCode: '2570-01-02', shortLabel: '2 ม.ค.', fullLabel: 'วันที่ 5 · 2 ม.ค. 2570' },
  { day: 6, dateCode: '2570-01-03', shortLabel: '3 ม.ค.', fullLabel: 'วันที่ 6 · 3 ม.ค. 2570' },
  { day: 7, dateCode: '2570-01-04', shortLabel: '4 ม.ค.', fullLabel: 'วันที่ 7 · 4 ม.ค. 2570' },
];

export const REGIONS: Region[] = [
  'เหนือ',
  'ตะวันออกเฉียงเหนือ',
  'กลาง',
  'ตะวันออก',
  'ตะวันตก',
  'ใต้',
  'กรุงเทพมหานคร',
];

export const PROVINCES_BY_REGION: Record<Region, string[]> = {
  กรุงเทพมหานคร: ['กรุงเทพมหานคร'],
  เหนือ: [
    'เชียงใหม่',
    'เชียงราย',
    'ลำปาง',
    'ลำพูน',
    'แม่ฮ่องสอน',
    'น่าน',
    'พะเยา',
    'แพร่',
    'อุตรดิตถ์',
    'พิษณุโลก',
    'สุโขทัย',
    'ตาก',
    'กำแพงเพชร',
    'พิจิตร',
    'เพชรบูรณ์',
    'นครสวรรค์',
    'อุทัยธานี',
  ],
  ตะวันออกเฉียงเหนือ: [
    'นครราชสีมา',
    'ขอนแก่น',
    'อุดรธานี',
    'อุบลราชธานี',
    'บุรีรัมย์',
    'สุรินทร์',
    'ศรีสะเกษ',
    'ร้อยเอ็ด',
    'มหาสารคาม',
    'กาฬสินธุ์',
    'ชัยภูมิ',
    'เลย',
    'หนองคาย',
    'บึงกาฬ',
    'หนองบัวลำภู',
    'สกลนคร',
    'นครพนม',
    'มุกดาหาร',
    'ยโสธร',
    'อำนาจเจริญ',
  ],
  กลาง: [
    'นนทบุรี',
    'ปทุมธานี',
    'สมุทรปราการ',
    'พระนครศรีอยุธยา',
    'สระบุรี',
    'ลพบุรี',
    'อ่างทอง',
    'สิงห์บุรี',
    'ชัยนาท',
    'นครปฐม',
    'สมุทรสาคร',
    'สมุทรสงคราม',
    'สุพรรณบุรี',
    'นครนายก',
  ],
  ตะวันออก: [
    'ชลบุรี',
    'ระยอง',
    'จันทบุรี',
    'ตราด',
    'ฉะเชิงเทรา',
    'ปราจีนบุรี',
    'สระแก้ว',
  ],
  ตะวันตก: [
    'กาญจนบุรี',
    'ราชบุรี',
    'เพชรบุรี',
    'ประจวบคีรีขันธ์',
  ],
  ใต้: [
    'สุราษฎร์ธานี',
    'นครศรีธรรมราช',
    'สงขลา',
    'ภูเก็ต',
    'กระบี่',
    'พังงา',
    'ตรัง',
    'พัทลุง',
    'ชุมพร',
    'ระนอง',
    'สตูล',
    'ปัตตานี',
    'ยะลา',
    'นราธิวาส',
  ],
};

export const INCIDENT_CATEGORIES: IncidentCategory[] = [
  'อุบัติเหตุทางถนน',
  'อัคคีภัย',
  'เหตุฉุกเฉินทางการแพทย์',
  'ปัญหาการจราจร',
  'สาธารณภัยอื่นๆ',
];

export const INCIDENT_CAUSES: IncidentCause[] = [
  'ขับรถเร็วเกินกำหนด',
  'ดื่มแล้วขับ',
  'ตัดหน้ากระชั้นชิด',
  'หลับใน',
  'ทัศนวิสัย/สภาพถนน',
  'อุปกรณ์รถบกพร่อง',
  'อื่นๆ',
];

export const VEHICLE_TYPES: VehicleType[] = [
  'รถจักรยานยนต์',
  'รถกระบะ',
  'รถยนต์นั่งส่วนบุคคล',
  'รถโดยสารสาธารณะ',
  'รถบรรทุก',
  'ไม่มียานพาหนะ/อื่นๆ',
];

export const SEVERITY_LEVELS: SeverityLevel[] = ['เล็กน้อย', 'ปานกลาง', 'รุนแรง'];

export const CHECKPOINT_TYPES: CheckpointType[] = [
  'จุดตรวจหลัก',
  'ด่านชุมชน',
  'จุดบริการประชาชน',
];

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  pending: 'รอตรวจสอบ',
  verified: 'ยืนยันข้อมูลแล้ว',
  closed: 'ปิดเคสแล้ว',
};

export const CHECKPOINT_STATUS_LABELS: Record<CheckpointStatus, string> = {
  active: 'เปิดปฏิบัติงาน',
  shift_change: 'เปลี่ยนผลัด',
  closed: 'ปิดจุดตรวจ',
};

// Validation bounds strictly synchronized with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  displayNameMax: 100,
  agencyMax: 120,
  provinceMax: 80,
  districtMax: 80,
  locationMax: 200,
  summaryMax: 600,
  checkpointNameMax: 140,
  notesMax: 400,
  injuredMax: 500,
  fatalitiesMax: 200,
  officersMax: 500,
  vehiclesCheckedMax: 100000,
  violationsMax: 50000,
  alcoholViolationsMax: 10000,
  helmetViolationsMax: 20000,
  speedViolationsMax: 20000,
} as const;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function generateReportCode(prefix: 'NY70' | 'CP70', campaignDay: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-D${campaignDay}-${suffix}`;
}

export function formatThaiDate(dateCode: string): string {
  const found = CAMPAIGN_DAYS.find((d) => d.dateCode === dateCode);
  if (found) return `${found.shortLabel} ${dateCode.slice(0, 4)}`;
  return dateCode;
}

export function getDateCodeForDay(day: number): string {
  return CAMPAIGN_DAYS.find((d) => d.day === day)?.dateCode ?? '2569-12-29';
}

