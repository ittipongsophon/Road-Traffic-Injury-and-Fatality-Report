import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Ambulance,
  ArrowLeftRight,
  BedDouble,
  Car,
  CheckCircle2,
  Clock,
  FileDown,
  HeartPulse,
  Home,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Printer,
  ShieldCheck,
  Siren,
  Stethoscope,
  User,
  Users,
} from 'lucide-react';
import {
  buildForm2DailyRow,
  createEmptyShiftCounts,
  DETAILED_VEHICLE_LABELS,
  DetailedVehicleCode,
  ER_CAMPAIGN_DAYS,
  ErPatientCase,
  ErShiftReport,
  getShiftId,
  INJURED_ROLE_LABELS,
  InjuredRoleCode,
  ROAD_TYPE_LABELS,
  RoadTypeCode,
  sumShiftCounts,
  TRANSPORT_BY_LABELS,
  TransportByCode,
  TREATMENT_OUTCOME_LABELS,
  TreatmentOutcomeCode,
} from '../types/erReport';
import {
  NY2569_DAYS,
  NY2569_FORM2_DAILY_ROWS,
  NY2569_FORM2_TOTALS,
  NY2569_SHIFT_MAP,
  NY2569_SHIFTS,
  NY2569_SUMMARY_METRICS,
} from '../data/ny2569Data';
import {
  HOSPITAL_LOGO_URL,
  RISK_DRINK_DRIVE_ICON_URL,
  RISK_NO_HELMET_ICON_URL,
  RISK_NO_SEATBELT_ICON_URL,
} from '../lib/assets';
import { exportDashboardToA4Pdf, PdfOrientation } from '../lib/exportDashboardPdf';
import { DashboardA4Poster } from './DashboardA4Poster';

interface ErOverviewDashboardProps {
  shifts: ErShiftReport[];
  shiftMap: Map<string, ErShiftReport>;
  cases: ErPatientCase[];
  loading: boolean;
  onOpenNewCase: () => void;
  onNavigateTab: (tab: 'form1' | 'form2' | 'ems1669' | 'ny2569' | 'cases') => void;
}

type DashboardYearMode = '2570' | '2569';

const GENDER_COLORS = ['#2563EB', '#EC4899', '#F59E0B'];
const TIME_SLOT_COLORS = ['#38BDF8', '#4ADE80', '#FACC15', '#F472B6'];

function formatThaiNow(): string {
  const now = new Date();
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];
  const day = now.getDate();
  const month = thaiMonths[now.getMonth()];
  const year = now.getFullYear() + 543;
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} เวลา ${hh}.${mm} น.`;
}

function pctText(part: number, whole: number): string {
  if (whole <= 0) return '0.0%';
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export function ErOverviewDashboard({
  shifts,
  shiftMap,
  cases,
  loading,
  onOpenNewCase,
  onNavigateTab,
}: ErOverviewDashboardProps) {
  const [yearMode, setYearMode] = useState<DashboardYearMode>('2570');
  const [pdfOrientation, setPdfOrientation] = useState<PdfOrientation>('portrait');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const posterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportingPdf) return;
    let cancelled = false;

    const runExport = async () => {
      try {
        // Wait one tick so the off-screen DashboardA4Poster ref is guaranteed mounted
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        if (cancelled || !posterRef.current) return;

        const yearLabel = yearMode === '2569' ? '2569' : '2570';
        const orientLabel = pdfOrientation === 'portrait' ? 'A4-1page-portrait' : 'A4-1page-landscape';
        await exportDashboardToA4Pdf({
          posterElement: posterRef.current,
          orientation: pdfOrientation,
          fileName: `ER-Buriram-Infographic-${yearLabel}-${orientLabel}.pdf`,
        });

        if (!cancelled) {
          setExportFeedback({
            type: 'success',
            message: `สร้างและดาวน์โหลดไฟล์ PDF Infographic 1 หน้า ขนาด A4 (${
              pdfOrientation === 'portrait' ? 'แนวตั้ง' : 'แนวนอน'
            }) เรียบร้อยแล้ว`,
          });
        }
      } catch (err) {
        console.error('Export A4 PDF failed:', err);
        if (!cancelled) {
          setExportFeedback({
            type: 'error',
            message: 'ไม่สามารถสร้างไฟล์ PDF อัตโนมัติได้ กรุณากดปุ่ม "พิมพ์ (A4)" แล้วเลือก Save as PDF',
          });
        }
      } finally {
        if (!cancelled) {
          setExportingPdf(false);
        }
      }
    };

    runExport();
    return () => {
      cancelled = true;
    };
  }, [exportingPdf, pdfOrientation, yearMode]);

  const handleExportPdf = () => {
    if (exportingPdf) return;
    setExportFeedback(null);
    setExportingPdf(true);
  };

  const is2569 = yearMode === '2569';
  const activeShifts = is2569 ? NY2569_SHIFTS : shifts;
  const activeShiftMap = is2569 ? NY2569_SHIFT_MAP : shiftMap;
  const activeDays = is2569 ? NY2569_DAYS : ER_CAMPAIGN_DAYS;
  const activeCases = is2569 ? [] : cases;

  const dailyRows = useMemo(() => {
    if (is2569) return NY2569_FORM2_DAILY_ROWS;
    return ER_CAMPAIGN_DAYS.map((day) => buildForm2DailyRow(day, shiftMap));
  }, [is2569, shiftMap]);

  const dailyTrendData = useMemo(() => {
    return activeDays.map((day, idx) => {
      const sD = activeShiftMap.get(getShiftId(day.dateCode, 'D')) || createEmptyShiftCounts();
      const sM = activeShiftMap.get(getShiftId(day.dateCode, 'M')) || createEmptyShiftCounts();
      const sA = activeShiftMap.get(getShiftId(day.dateCode, 'A')) || createEmptyShiftCounts();
      const daySum = sumShiftCounts([sD, sM, sA]);

      const male = daySum.injuredMale;
      const female = daySum.injuredFemale;
      const total = is2569 ? NY2569_FORM2_DAILY_ROWS[idx].injuredTotal : male + female;
      return {
        date: day.form2Label,
        short: day.shortLabel,
        รวม: total,
        ชาย: male,
        หญิง: female,
      };
    });
  }, [activeDays, activeShiftMap, is2569]);

  const stats = useMemo(() => {
    const sum = sumShiftCounts(activeShifts);

    const injuredMale = sum.injuredMale;
    const injuredFemale = sum.injuredFemale;
    const totalInjured = injuredMale + injuredFemale;

    const deadMale = sum.deadMale;
    const deadFemale = sum.deadFemale;
    const totalDead = is2569 ? NY2569_FORM2_TOTALS.dead : deadMale + deadFemale;

    const mueangInjuredMale = sum.mueangInjuredMale;
    const mueangInjuredFemale = sum.mueangInjuredFemale;
    const mueangDeadMale = sum.mueangDeadMale;
    const mueangDeadFemale = sum.mueangDeadFemale;
    const mueangTotal = is2569
      ? NY2569_FORM2_TOTALS.mueangCount
      : mueangInjuredMale + mueangInjuredFemale + mueangDeadMale + mueangDeadFemale;

    const referMale = sum.referMale;
    const referFemale = sum.referFemale;
    const referTotal = is2569 ? NY2569_FORM2_TOTALS.referCount : referMale + referFemale;

    const admitMueangMale = sum.admitMueangMale;
    const admitMueangFemale = sum.admitMueangFemale;
    const dcMueangMale = sum.dcMueangMale;
    const dcMueangFemale = sum.dcMueangFemale;

    // Split Refer Admit/D/C by gender from cases when available, else aggregate from shift totals
    const referCases = activeCases.filter((c) => c.origin === 'refer');
    const referAdmitMaleCases = referCases.filter((c) => c.gender === 'M' && c.outcome === 'admit').length;
    const referDcMaleCases = referCases.filter((c) => c.gender === 'M' && c.outcome === 'dc').length;
    const referAdmitFemaleCases = referCases.filter((c) => c.gender === 'F' && c.outcome === 'admit').length;
    const referDcFemaleCases = referCases.filter((c) => c.gender === 'F' && c.outcome === 'dc').length;

    const totalAdmit = is2569
      ? NY2569_FORM2_TOTALS.admit
      : admitMueangMale + admitMueangFemale + sum.referAdmit;
    const totalDc = is2569
      ? NY2569_FORM2_TOTALS.dc
      : dcMueangMale + dcMueangFemale + sum.referDc;

    const referAdmitTotal = is2569
      ? Math.max(0, NY2569_FORM2_TOTALS.admit - (admitMueangMale + admitMueangFemale))
      : sum.referAdmit;
    const referDcTotal = is2569 ? 0 : sum.referDc;
    const referDeadTotal = is2569 ? NY2569_SUMMARY_METRICS.referDead : sum.referDead;

    // Latest active day count (24 hr new cases)
    const latestActiveDay = [...dailyRows].reverse().find((r) => r.injuredTotal > 0);
    const new24hCount = latestActiveDay ? latestActiveDay.injuredTotal : 0;

    // Risk behaviors: alcoholYes, no helmet (MC/bicycle), no seatbelt (car/pickup/other)
    const noHelmetFromCases = activeCases.filter(
      (c) => c.safetyMeasure === 'none' && (c.vehicle === 'mc' || c.vehicle === 'bicycle'),
    ).length;
    const noBeltFromCases = activeCases.filter(
      (c) =>
        c.safetyMeasure === 'none' &&
        (c.vehicle === 'car' || c.vehicle === 'pickup' || c.vehicle === 'other'),
    ).length;

    // When only shift-level totals exist (no individual cases), show aggregate measureNone under noHelmet/unprotected
    const hasCaseSafety = activeCases.length > 0;
    const noHelmetCount = hasCaseSafety ? noHelmetFromCases : sum.measureNone;
    const noBeltCount = hasCaseSafety ? noBeltFromCases : 0;

    // Transport channels from individual cases + Refer sync
    const emsCount = activeCases.filter((c) => c.transportChannel === 'ems').length;
    const rescueCount = activeCases.filter((c) => c.transportChannel === 'rescue').length;
    const selfCount = activeCases.filter((c) => c.transportChannel === 'self').length;
    const referChannelFromCases = activeCases.filter(
      (c) => c.transportChannel === 'refer' || c.origin === 'refer',
    ).length;
    const referChannelCount = Math.max(referTotal, referChannelFromCases);

    // Time slots from individual cases (or map shifts if 2569/shift-only? Keep accurate: show case timeSlot or 0 if not recorded)
    const timeSlotCounts = {
      '00_06': activeCases.filter((c) => c.timeSlot === '00_06').length,
      '06_12': activeCases.filter((c) => c.timeSlot === '06_12').length,
      '12_18': activeCases.filter((c) => c.timeSlot === '12_18').length,
      '18_24': activeCases.filter((c) => c.timeSlot === '18_24').length,
    };
    const timeSlotTotal =
      timeSlotCounts['00_06'] +
      timeSlotCounts['06_12'] +
      timeSlotCounts['12_18'] +
      timeSlotCounts['18_24'];

    // Triage severity from individual cases
    const triageCounts = {
      critical: activeCases.filter((c) => c.triageLevel === 'critical').length,
      emergency: activeCases.filter((c) => c.triageLevel === 'emergency').length,
      urgent: activeCases.filter((c) => c.triageLevel === 'urgent').length,
      non_urgent: activeCases.filter((c) => c.triageLevel === 'non_urgent').length,
    };

    // Vehicles matching infographic categories
    const vehicleTotal =
      sum.vehicleMC +
      sum.vehicleCar +
      sum.vehiclePickup +
      sum.vehiclePedestrian +
      sum.vehicleBicycle +
      sum.vehicleOther;

    const vehicleItems = [
      { label: 'รถจักรยานยนต์ (MC)', count: sum.vehicleMC },
      { label: 'รถยนต์ (เก๋ง)', count: sum.vehicleCar },
      { label: 'รถกระบะ (ปิกอัพ)', count: sum.vehiclePickup },
      { label: 'เดินเท้า / จักรยาน', count: sum.vehiclePedestrian + sum.vehicleBicycle },
      { label: 'อื่นๆ', count: sum.vehicleOther },
    ];

    // Official Buriram Hospital Injury Surveillance (แบบฟอร์มการลงข้อมูลผู้บาดเจ็บ) analytics
    const casesWithAge = activeCases.filter(
      (c): c is ErPatientCase & { age: number } => typeof c.age === 'number',
    );
    const avgAge =
      casesWithAge.length > 0
        ? casesWithAge.reduce((acc, c) => acc + c.age, 0) / casesWithAge.length
        : null;

    const ageGroups = [
      { label: 'ต่ำกว่า 15 ปี', count: casesWithAge.filter((c) => c.age < 15).length },
      {
        label: '15–24 ปี (เยาวชน)',
        count: casesWithAge.filter((c) => c.age >= 15 && c.age <= 24).length,
      },
      {
        label: '25–44 ปี (วัยทำงาน)',
        count: casesWithAge.filter((c) => c.age >= 25 && c.age <= 44).length,
      },
      {
        label: '45–59 ปี',
        count: casesWithAge.filter((c) => c.age >= 45 && c.age <= 59).length,
      },
      { label: '60 ปีขึ้นไป', count: casesWithAge.filter((c) => c.age >= 60).length },
    ];

    const injuredRoleItems = (Object.keys(INJURED_ROLE_LABELS) as InjuredRoleCode[]).map((key) => ({
      key,
      label: INJURED_ROLE_LABELS[key],
      count: activeCases.filter((c) => c.injuredRole === key).length,
    }));

    const roadTypeItems = (['highway', 'urban', 'rural', 'unknown'] as RoadTypeCode[]).map(
      (key) => ({
        key,
        label: ROAD_TYPE_LABELS[key],
        count: activeCases.filter((c) => c.roadType === key).length,
      }),
    );
    const roadTypeTotal = roadTypeItems.reduce((acc, item) => acc + item.count, 0);

    const counterpartCountsMap = new Map<DetailedVehicleCode, number>();
    activeCases.forEach((c) => {
      if (c.counterpartVehicle) {
        counterpartCountsMap.set(
          c.counterpartVehicle,
          (counterpartCountsMap.get(c.counterpartVehicle) || 0) + 1,
        );
      }
    });
    const counterpartDefaultOrder: DetailedVehicleCode[] = [
      'none',
      'mc',
      'pickup',
      'car_taxi',
      'truck',
    ];
    const counterpartRanked = Array.from(counterpartCountsMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        label: key === 'none' ? 'ไม่มีคู่กรณี (ล้มเอง)' : DETAILED_VEHICLE_LABELS[key],
        count,
      }));
    const counterpartTopItems =
      counterpartRanked.length > 0
        ? counterpartRanked.slice(0, 5)
        : counterpartDefaultOrder.map((key) => ({
            key,
            label: key === 'none' ? 'ไม่มีคู่กรณี (ล้มเอง)' : DETAILED_VEHICLE_LABELS[key],
            count: 0,
          }));

    const transportByItems = (Object.keys(TRANSPORT_BY_LABELS) as TransportByCode[]).map((key) => ({
      key,
      label: TRANSPORT_BY_LABELS[key],
      count: activeCases.filter((c) => c.transportBy === key).length,
    }));

    const referBeforeAdmit = activeCases.filter((c) => c.referStatus === 'before_admit').length;
    const referAfterAdmit = activeCases.filter((c) => c.referStatus === 'after_admit').length;
    const referDestinations = Array.from(
      new Set(
        activeCases
          .map((c) => (c.referDestination || '').trim())
          .filter((dest) => dest.length > 0),
      ),
    );

    const treatmentOutcomeItems = (
      Object.keys(TREATMENT_OUTCOME_LABELS) as TreatmentOutcomeCode[]
    ).map((key) => ({
      key,
      label: TREATMENT_OUTCOME_LABELS[key],
      count: activeCases.filter((c) => c.treatmentOutcome === key).length,
      isFatal: key.startsWith('dead_'),
    }));

    const casesWithDays = activeCases.filter(
      (c): c is ErPatientCase & { treatmentDays: number } => typeof c.treatmentDays === 'number',
    );
    const avgTreatmentDays =
      casesWithDays.length > 0
        ? casesWithDays.reduce((acc, c) => acc + c.treatmentDays, 0) / casesWithDays.length
        : null;

    return {
      sum,
      injuredMale,
      injuredFemale,
      totalInjured,
      deadMale,
      deadFemale,
      totalDead,
      mueangInjuredMale,
      mueangInjuredFemale,
      mueangDeadMale,
      mueangDeadFemale,
      mueangTotal,
      referMale,
      referFemale,
      referTotal,
      admitMueangMale,
      admitMueangFemale,
      dcMueangMale,
      dcMueangFemale,
      referAdmitMaleCases,
      referDcMaleCases,
      referAdmitFemaleCases,
      referDcFemaleCases,
      referAdmitTotal,
      referDcTotal,
      referDeadTotal,
      totalAdmit,
      totalDc,
      new24hCount,
      alcoholYes: sum.alcoholYes,
      measureNone: sum.measureNone,
      hasCaseSafety,
      noHelmetCount,
      noBeltCount,
      emsCount,
      rescueCount,
      selfCount,
      referChannelCount,
      timeSlotCounts,
      timeSlotTotal,
      triageCounts,
      vehicleItems,
      vehicleTotal,
      surveillance: {
        recordedCaseCount: activeCases.length,
        ageCount: casesWithAge.length,
        avgAge,
        ageGroups,
        injuredRoleItems,
        roadTypeItems,
        roadTypeTotal,
        counterpartTopItems,
        transportByItems,
        referBeforeAdmit,
        referAfterAdmit,
        referDestinations,
        treatmentOutcomeItems,
        avgTreatmentDays,
        treatmentDaysCount: casesWithDays.length,
      },
    };
  }, [activeShifts, activeCases, dailyRows, is2569]);

  const genderPieData = useMemo(() => {
    const total = stats.injuredMale + stats.injuredFemale;
    if (total === 0) {
      return [{ name: 'ยังไม่มีข้อมูล', value: 1, empty: true }];
    }
    return [
      { name: 'ชาย', value: stats.injuredMale, empty: false },
      { name: 'หญิง', value: stats.injuredFemale, empty: false },
    ].filter((d) => d.value > 0);
  }, [stats.injuredMale, stats.injuredFemale]);

  const timeSlotPieData = useMemo(() => {
    if (stats.timeSlotTotal === 0) {
      return [
        { name: '00.00–06.00 น.', value: 1, count: 0, empty: true },
        { name: '06.00–12.00 น.', value: 1, count: 0, empty: true },
        { name: '12.00–18.00 น.', value: 1, count: 0, empty: true },
        { name: '18.00–24.00 น.', value: 1, count: 0, empty: true },
      ];
    }
    return [
      { name: '00.00–06.00 น.', value: stats.timeSlotCounts['00_06'], count: stats.timeSlotCounts['00_06'], empty: false },
      { name: '06.00–12.00 น.', value: stats.timeSlotCounts['06_12'], count: stats.timeSlotCounts['06_12'], empty: false },
      { name: '12.00–18.00 น.', value: stats.timeSlotCounts['12_18'], count: stats.timeSlotCounts['12_18'], empty: false },
      { name: '18.00–24.00 น.', value: stats.timeSlotCounts['18_24'], count: stats.timeSlotCounts['18_24'], empty: false },
    ];
  }, [stats.timeSlotCounts, stats.timeSlotTotal]);

  const updatedTimestamp = useMemo(() => formatThaiNow(), []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-24 bg-slate-200/70 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="lg:col-span-5 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pdfOrientation === 'landscape' && (
        <style>{`@media print { @page { size: A4 landscape; margin: 8mm; } }`}</style>
      )}

      {/* Top Action Toolbar (Hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
          <button
            type="button"
            onClick={() => setYearMode('2570')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              yearMode === '2570' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            เทศกาลปีใหม่ 2570 (ปัจจุบัน)
          </button>
          <button
            type="button"
            onClick={() => setYearMode('2569')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              yearMode === '2569' ? 'bg-white text-amber-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ดูข้อมูลฐานจริงปี 2569 ({NY2569_SUMMARY_METRICS.totalPatients} ราย)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('ny2569')}
            className="px-3 py-2 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            เปรียบเทียบ 2569 vs 2570
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('form1')}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            ตารางที่ 1 (รายเวร)
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('form2')}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            ตารางที่ 2 (สรุปยอด)
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('ems1669')}
            className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์
          </button>

          <div
            className="flex items-center gap-0.5 p-0.5 bg-slate-200/80 rounded-lg"
            role="group"
            aria-label="แนวกระดาษ A4"
          >
            <button
              type="button"
              onClick={() => setPdfOrientation('portrait')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                pdfOrientation === 'portrait'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              A4 แนวตั้ง
            </button>
            <button
              type="button"
              onClick={() => setPdfOrientation('landscape')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                pdfOrientation === 'landscape'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              A4 แนวนอน
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {exportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            {exportingPdf ? 'กำลังจัดหน้า A4 (1 หน้า)...' : 'Export PDF (A4 1 หน้า)'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์ (A4)
          </button>
        </div>
      </div>

      {exportFeedback && (
        <div
          className={`no-print px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            exportFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <span>{exportFeedback.message}</span>
          <button
            type="button"
            onClick={() => setExportFeedback(null)}
            className="text-xs underline underline-offset-2 shrink-0 cursor-pointer"
          >
            ปิด
          </button>
        </div>
      )}

      {/* Main Buriram Hospital ER Infographic Board */}
      <div className="bg-sky-50/70 border border-sky-200/90 rounded-2xl overflow-hidden print:border-0 print:rounded-none">
        {/* Infographic Hero Banner */}
        <div
          data-pdf-section
          className="pdf-avoid-break bg-gradient-to-r from-blue-950 via-blue-800 to-sky-700 px-5 py-5 sm:px-7 sm:py-6 text-white"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="bg-white rounded-xl px-3.5 py-2 shrink-0 hidden sm:flex items-center justify-center">
                <img
                  src={HOSPITAL_LOGO_URL}
                  alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
                  className="h-14 w-auto object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sky-200 text-xs sm:text-sm font-medium">
                  <HeartPulse className="w-4 h-4 shrink-0 text-amber-300" />
                  <span>งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์</span>
                </div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug mt-0.5">
                  สรุปจำนวนผู้ป่วยอุบัติเหตุจราจร{' '}
                  <span className="text-amber-300">
                    ช่วงเทศกาลปีใหม่ {is2569 ? '2569' : '2570'}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-sky-100 mt-1 tabular-nums">
                  อำเภอเมือง จังหวัดบุรีรัมย์ · ระหว่างวันที่{' '}
                  {is2569 ? '30 ธันวาคม 2568 – 5 มกราคม 2569 (ฐานข้อมูลจริง)' : '29 ธันวาคม 2569 – 4 มกราคม 2570'}
                </p>
              </div>
            </div>

            {!is2569 && (
              <button
                type="button"
                onClick={onOpenNewCase}
                className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-950 bg-amber-300 hover:bg-amber-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                บันทึกผู้ป่วย (+1 ราย)
              </button>
            )}
          </div>
        </div>

        {/* Infographic Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* ROW 1: 4 Summary Cards */}
          <div data-pdf-section className="pdf-avoid-break grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
            {/* Card 1: ผู้บาดเจ็บทั้งหมด */}
            <section className="xl:col-span-3 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <h3 className="text-base font-bold text-blue-950 text-center pb-2 border-b border-slate-100">
                ผู้บาดเจ็บทั้งหมด
              </h3>
              <div className="flex items-center justify-between gap-4 py-3">
                <div className="flex-1 text-center">
                  <div className="text-5xl font-extrabold font-mono tabular-nums text-blue-900 leading-none">
                    {stats.totalInjured.toLocaleString('th-TH')}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">ราย (สะสม 7 วัน)</p>
                </div>
                <div className="space-y-2.5 shrink-0 min-w-[116px]">
                  <div className="flex items-center justify-between gap-3 px-3 py-2 bg-sky-50 border border-sky-100 rounded-lg">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                      ชาย
                    </span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                      {stats.injuredMale.toLocaleString('th-TH')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-3 py-2 bg-pink-50 border border-pink-100 rounded-lg">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-800">
                      <User className="w-3.5 h-3.5 text-pink-500" />
                      หญิง
                    </span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                      {stats.injuredFemale.toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>
              </div>
              {!is2569 && (
                <p className="text-[11px] text-slate-500 text-center pt-2 border-t border-slate-100 tabular-nums">
                  ฐานปี 2569: {NY2569_SUMMARY_METRICS.totalPatients} ราย (ช 91 · ญ 60)
                </p>
              )}
            </section>

            {/* Card 2: จำนวนผู้ป่วย (อ.เมือง) + Refer */}
            <section className="xl:col-span-4 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between gap-3">
              {/* Top Half: อ.เมือง */}
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-24 shrink-0 text-center">
                  <p className="text-xs font-bold text-slate-800">จำนวนผู้ป่วย</p>
                  <p className="text-[11px] text-slate-500">(อำเภอเมือง)</p>
                  <div className="text-3xl font-extrabold font-mono tabular-nums text-blue-950 mt-0.5">
                    {stats.mueangTotal.toLocaleString('th-TH')}
                  </div>
                </div>
                <div className="flex-1 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-sky-50/90 rounded-lg">
                    <span className="font-semibold text-blue-800 whitespace-nowrap tabular-nums">
                      ชาย {stats.mueangInjuredMale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      Admit: <strong>{stats.admitMueangMale}</strong> · D/C: <strong>{stats.dcMueangMale}</strong>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-pink-50/90 rounded-lg">
                    <span className="font-semibold text-pink-800 whitespace-nowrap tabular-nums">
                      หญิง {stats.mueangInjuredFemale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      Admit: <strong>{stats.admitMueangFemale}</strong> · D/C: <strong>{stats.dcMueangFemale}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Half: Refer */}
              <div className="flex items-center gap-3">
                <div className="w-24 shrink-0 text-center">
                  <p className="text-xs font-bold text-slate-800">Refer</p>
                  <p className="text-[11px] text-slate-500">(จาก รพช.)</p>
                  <div className="text-3xl font-extrabold font-mono tabular-nums text-blue-950 mt-0.5">
                    {stats.referTotal.toLocaleString('th-TH')}
                  </div>
                </div>
                <div className="flex-1 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-sky-50/90 rounded-lg">
                    <span className="font-semibold text-blue-800 whitespace-nowrap tabular-nums">
                      ชาย {stats.referMale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {activeCases.length > 0
                        ? `Admit: ${stats.referAdmitMaleCases} · D/C: ${stats.referDcMaleCases}`
                        : `Admit รวม: ${stats.referAdmitTotal}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-pink-50/90 rounded-lg">
                    <span className="font-semibold text-pink-800 whitespace-nowrap tabular-nums">
                      หญิง {stats.referFemale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {activeCases.length > 0
                        ? `Admit: ${stats.referAdmitFemaleCases} · D/C: ${stats.referDcFemaleCases}`
                        : `D/C: ${stats.referDcTotal} · DEAD: ${stats.referDeadTotal}`}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 3: เพศ */}
            <section className="xl:col-span-2 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <h3 className="text-sm font-bold text-blue-950 text-center pb-2 border-b border-slate-100">
                เพศ
              </h3>
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={50}
                      strokeWidth={2}
                      stroke="#FFFFFF"
                    >
                      {genderPieData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={entry.empty ? '#E2E8F0' : GENDER_COLORS[idx % GENDER_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    {stats.totalInjured > 0 && (
                      <Tooltip
                        formatter={(value) => [`${value ?? 0} ราย`, 'จำนวน']}
                        contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                      />
                    )}
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-4 text-xs pt-1 border-t border-slate-100 tabular-nums">
                <span className="flex items-center gap-1.5 font-medium text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                  ชาย {pctText(stats.injuredMale, stats.totalInjured)}
                </span>
                <span className="flex items-center gap-1.5 font-medium text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-pink-500 inline-block" />
                  หญิง {pctText(stats.injuredFemale, stats.totalInjured)}
                </span>
              </div>
            </section>

            {/* Card 4: ยานพาหนะ */}
            <section className="xl:col-span-3 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <h3 className="text-sm font-bold text-blue-950 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>ยานพาหนะ</span>
                <span className="text-xs font-mono font-normal text-slate-500 tabular-nums">
                  รวม {stats.vehicleTotal} ราย
                </span>
              </h3>
              <div className="space-y-2 pt-2 flex-1 flex flex-col justify-center">
                {stats.vehicleItems.map((item) => {
                  const pct = stats.vehicleTotal > 0 ? (item.count / stats.vehicleTotal) * 100 : 0;
                  return (
                    <div key={item.label} className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 truncate pr-2">{item.label}</span>
                        <span className="font-mono tabular-nums text-slate-800 font-semibold whitespace-nowrap">
                          {item.count} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-sky-100 rounded-xs overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-xs transition-all duration-200"
                          style={{ width: `${item.count > 0 ? Math.max(pct, 3) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ROW 2: Daily Trend (7 cols) + Fatality & Patient Outcomes (5 cols) */}
          <div data-pdf-section className="pdf-avoid-break grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: แนวโน้มจำนวนผู้บาดเจ็บรายวัน */}
            <section className="lg:col-span-7 bg-white border border-sky-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-blue-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-300" />
                  แนวโน้มจำนวนผู้บาดเจ็บรายวัน
                </h3>
                <div className="flex items-center gap-3 text-xs text-sky-100">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-400 inline-block" />
                    รวม
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-sky-300 inline-block" />
                    ชาย
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-pink-400 inline-block" />
                    หญิง
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 min-h-[250px]">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={dailyTrendData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: '#334155' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="รวม" name="รวม (ราย)" fill="#1D4ED8" radius={[3, 3, 0, 0]} maxBarSize={20} />
                    <Bar dataKey="ชาย" name="ชาย (ราย)" fill="#38BDF8" radius={[3, 3, 0, 0]} maxBarSize={18} />
                    <Bar dataKey="หญิง" name="หญิง (ราย)" fill="#F472B6" radius={[3, 3, 0, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Right: ข้อมูลผู้เสียชีวิต + ผลลัพธ์การรักษา */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* ข้อมูลผู้เสียชีวิต */}
              <section className="bg-white border border-emerald-200 rounded-xl overflow-hidden">
                <div className="bg-emerald-700 text-white px-4 py-2.5 flex items-center justify-between">
                  <h3 className="text-sm font-bold">ข้อมูลผู้เสียชีวิต</h3>
                  <span className="text-xs font-mono tabular-nums text-emerald-100">
                    DEAD สะสม {stats.totalDead} ราย
                  </span>
                </div>
                <div className="p-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-slate-700 font-medium">เสียชีวิตรวมทั้งหมด</span>
                    <span className="font-mono tabular-nums font-bold text-red-700">
                      {stats.totalDead} ราย{' '}
                      <span className="font-normal text-xs text-slate-600">
                        (ชาย {stats.deadMale} · หญิง {stats.deadFemale})
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-slate-700 font-medium">เสียชีวิตในเขตอำเภอเมือง</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {is2569 ? NY2569_SUMMARY_METRICS.mueangDead : stats.mueangDeadMale + stats.mueangDeadFemale} ราย{' '}
                      <span className="font-normal text-xs text-slate-500">
                        (ช {stats.mueangDeadMale} · ญ {stats.mueangDeadFemale})
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700 font-medium">เสียชีวิตจากรับส่งต่อ (Refer รพช.)</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {stats.referDeadTotal} ราย
                    </span>
                  </div>
                </div>
              </section>

              {/* ผลลัพธ์การรักษา (Patient Outcomes) */}
              <section className="bg-white border border-sky-200 rounded-xl overflow-hidden flex-1 flex flex-col">
                <div className="bg-blue-800 text-white px-4 py-2.5 flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-sky-200" />
                  <h3 className="text-sm font-bold">ผลลัพธ์การรักษา (Patient Outcomes)</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 flex-1 items-center">
                  <div className="p-3.5 text-center">
                    <Home className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                    <p className="text-xs font-medium text-slate-600">กลับบ้าน (D/C)</p>
                    <p className="text-xl font-extrabold font-mono tabular-nums text-emerald-700 mt-0.5">
                      {stats.totalDc} <span className="text-xs font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                  <div className="p-3.5 text-center">
                    <BedDouble className="w-5 h-5 text-blue-700 mx-auto mb-1" />
                    <p className="text-xs font-medium text-slate-600">Admit</p>
                    <p className="text-xl font-extrabold font-mono tabular-nums text-blue-800 mt-0.5">
                      {stats.totalAdmit} <span className="text-xs font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                  <div className="p-3.5 text-center">
                    <ArrowLeftRight className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                    <p className="text-xs font-medium text-slate-600">Refer</p>
                    <p className="text-xl font-extrabold font-mono tabular-nums text-amber-700 mt-0.5">
                      {stats.referTotal} <span className="text-xs font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                  <div className="p-3.5 text-center">
                    <AlertOctagon className="w-5 h-5 text-red-600 mx-auto mb-1" />
                    <p className="text-xs font-medium text-slate-600">เสียชีวิต</p>
                    <p className="text-xl font-extrabold font-mono tabular-nums text-red-700 mt-0.5">
                      {stats.totalDead} <span className="text-xs font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* ROW 3: 4 Detailed Clinical Breakdown Cards */}
          <div data-pdf-section className="pdf-avoid-break grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* 1. พฤติกรรมเสี่ยงที่พบบ่อย */}
            <section className="bg-white border border-red-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-red-700 text-white px-4 py-2.5 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <h3 className="text-sm font-bold">พฤติกรรมเสี่ยงที่พบบ่อย</h3>
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={RISK_DRINK_DRIVE_ICON_URL}
                      alt="ดื่มแล้วขับ"
                      className="w-9 h-9 object-contain shrink-0"
                    />
                    <span className="text-sm font-semibold text-slate-800">ดื่มแล้วขับ</span>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-red-700 whitespace-nowrap">
                    {stats.alcoholYes} <span className="text-xs font-normal text-slate-500">ราย</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={RISK_NO_HELMET_ICON_URL}
                      alt="ไม่สวมหมวกนิรภัย"
                      className="w-9 h-9 object-contain shrink-0"
                    />
                    <div>
                      <span className="text-sm font-semibold text-slate-800 block">ไม่สวมหมวกนิรภัย</span>
                      {!stats.hasCaseSafety && stats.measureNone > 0 && (
                        <span className="text-[11px] text-slate-500">รวมไม่ป้องกันจากตารางรายเวร</span>
                      )}
                    </div>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    {stats.noHelmetCount} <span className="text-xs font-normal text-slate-500">ราย</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={RISK_NO_SEATBELT_ICON_URL}
                      alt="ไม่คาดเข็มขัดนิรภัย"
                      className="w-9 h-9 object-contain shrink-0"
                    />
                    <span className="text-sm font-semibold text-slate-800">ไม่คาดเข็มขัดนิรภัย</span>
                  </div>
                  <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    {stats.noBeltCount} <span className="text-xs font-normal text-slate-500">ราย</span>
                  </span>
                </div>
              </div>
            </section>

            {/* 2. ช่องทางการนำส่ง */}
            <section className="bg-white border border-orange-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-orange-600 text-white px-4 py-2.5 flex items-center gap-2">
                <Ambulance className="w-4 h-4 shrink-0" />
                <h3 className="text-sm font-bold">ช่องทางการนำส่ง</h3>
              </div>
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between text-sm">
                {[
                  { label: 'รถพยาบาล EMS', count: stats.emsCount, icon: Ambulance, color: 'text-blue-700' },
                  { label: 'หน่วยกู้ชีพ / กู้ภัย', count: stats.rescueCount, icon: Siren, color: 'text-red-600' },
                  { label: 'มาโรงพยาบาลเอง', count: stats.selfCount, icon: Car, color: 'text-sky-700' },
                  { label: 'Refer จาก รพ.อื่น', count: stats.referChannelCount, icon: ArrowLeftRight, color: 'text-amber-700' },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center justify-between gap-2 ${
                        idx < 3 ? 'pb-2 border-b border-slate-100' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium text-slate-800">
                        <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                        {item.label}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                        {item.count} <span className="text-xs font-normal text-slate-500">ราย</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. ช่วงเวลาที่เกิดอุบัติเหตุ */}
            <section className="bg-white border border-violet-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-violet-700 text-white px-4 py-2.5 flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0" />
                <h3 className="text-sm font-bold">ช่วงเวลาที่เกิดอุบัติเหตุ</h3>
              </div>
              <div className="p-4 flex items-center gap-3 flex-1">
                <div className="w-28 h-28 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={timeSlotPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={50}
                        strokeWidth={2}
                        stroke="#FFFFFF"
                      >
                        {timeSlotPieData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={TIME_SLOT_COLORS[idx % TIME_SLOT_COLORS.length]}
                            fillOpacity={entry.empty ? 0.45 : 1}
                          />
                        ))}
                      </Pie>
                      {stats.timeSlotTotal > 0 && (
                        <Tooltip
                          formatter={(_val, _name, item) => {
                            const payload = item?.payload as { count?: number } | undefined;
                            return [`${payload?.count ?? 0} ราย`, 'จำนวน'];
                          }}
                          contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                        />
                      )}
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-1.5 text-xs">
                  {timeSlotPieData.map((slot, idx) => (
                    <div key={slot.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 inline-block"
                          style={{ backgroundColor: TIME_SLOT_COLORS[idx] }}
                        />
                        {slot.name}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {slot.count} ({pctText(slot.count, stats.timeSlotTotal)})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. ระดับความรุนแรงของผู้บาดเจ็บ */}
            <section className="bg-white border border-emerald-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-emerald-700 text-white px-4 py-2.5 flex items-center gap-2">
                <HeartPulse className="w-4 h-4 shrink-0" />
                <h3 className="text-sm font-bold">ระดับความรุนแรงของผู้บาดเจ็บ</h3>
              </div>
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between text-sm">
                {[
                  { label: 'Critical', count: stats.triageCounts.critical, swatch: 'bg-red-500' },
                  { label: 'Emergency', count: stats.triageCounts.emergency, swatch: 'bg-amber-500' },
                  { label: 'Urgent', count: stats.triageCounts.urgent, swatch: 'bg-emerald-500' },
                  { label: 'Non-urgent', count: stats.triageCounts.non_urgent, swatch: 'bg-blue-500' },
                ].map((tier, idx) => (
                  <div
                    key={tier.label}
                    className={`flex items-center justify-between gap-2 ${
                      idx < 3 ? 'pb-2 border-b border-slate-100' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2.5 font-semibold text-slate-800">
                      <span className={`w-3.5 h-3.5 rounded-xs shrink-0 inline-block ${tier.swatch}`} />
                      {tier.label}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                      {tier.count} <span className="text-xs font-normal text-slate-500">ราย</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ROW 3.5: ข้อมูลเจาะลึกตามแบบฟอร์มการลงข้อมูลผู้บาดเจ็บ รพ.ศูนย์บุรีรัมย์ */}
          <div data-pdf-section className="pdf-avoid-break space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <h3 className="text-sm font-bold text-blue-950">
                  ข้อมูลเฝ้าระวังการบาดเจ็บเชิงลึก (ตามแบบฟอร์มโรงพยาบาลศูนย์บุรีรัมย์)
                </h3>
                <p className="text-xs text-slate-600 tabular-nums">
                  {is2569
                    ? 'ข้อมูลฐานปี 2569 มีเฉพาะยอดสรุปรายเวร (ไม่มีทะเบียนรายเคสแบบละเอียด)'
                    : `คำนวณจากทะเบียนรายเคสที่บันทึกแล้ว ${stats.surveillance.recordedCaseCount.toLocaleString('th-TH')} ราย · อายุ · สถานะ · ถนนที่เกิดเหตุ · คู่กรณี · 6 หน่วยนำส่ง · Refer · ผลการรักษา 8 ระดับ`}
                </p>
              </div>
              {!is2569 && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('cases')}
                  className="no-print text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap cursor-pointer"
                >
                  ดูทะเบียนรายเคสทั้งหมด
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* Surveillance Card 1: กลุ่มอายุ & สถานะผู้บาดเจ็บ */}
              <section className="bg-white border border-sky-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-blue-900 text-white px-4 py-2.5 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <Users className="w-4 h-4 text-sky-200 shrink-0" />
                    กลุ่มอายุ & สถานะผู้บาดเจ็บ
                  </h4>
                  {stats.surveillance.avgAge !== null && (
                    <span className="text-[11px] font-mono tabular-nums text-sky-100 whitespace-nowrap">
                      เฉลี่ย {stats.surveillance.avgAge.toFixed(1)} ปี
                    </span>
                  )}
                </div>
                <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between text-xs">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-500">กลุ่มอายุผู้บาดเจ็บ</p>
                    {stats.surveillance.ageGroups.map((group) => {
                      const pct =
                        stats.surveillance.ageCount > 0
                          ? (group.count / stats.surveillance.ageCount) * 100
                          : 0;
                      return (
                        <div key={group.label} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-700">{group.label}</span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                              {group.count} ({pct.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-xs overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-xs transition-all duration-200"
                              style={{ width: `${group.count > 0 ? Math.max(pct, 4) : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                    <p className="font-semibold text-slate-500">สถานะของผู้บาดเจ็บ</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                      {stats.surveillance.injuredRoleItems.map((role) => (
                        <div
                          key={role.key}
                          className="flex items-center justify-between gap-1 text-xs"
                        >
                          <span className="text-slate-700">{role.label}</span>
                          <span className="font-mono tabular-nums font-bold text-slate-900">
                            {role.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Surveillance Card 2: ถนนที่เกิดเหตุ & ยานพาหนะคู่กรณี */}
              <section className="bg-white border border-indigo-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-indigo-800 text-white px-4 py-2.5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-indigo-200 shrink-0" />
                  <h4 className="text-sm font-bold">ถนนที่เกิดเหตุ & คู่กรณี</h4>
                </div>
                <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between text-xs">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-500">ประเภทถนนที่เกิดเหตุ</p>
                    {stats.surveillance.roadTypeItems.map((road) => {
                      const pct =
                        stats.surveillance.roadTypeTotal > 0
                          ? (road.count / stats.surveillance.roadTypeTotal) * 100
                          : 0;
                      return (
                        <div key={road.key} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-slate-800">{road.label}</span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                              {road.count} ราย ({pct.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-indigo-50 rounded-xs overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-xs transition-all duration-200"
                              style={{ width: `${road.count > 0 ? Math.max(pct, 4) : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                    <p className="font-semibold text-slate-500">ยานพาหนะคู่กรณีที่พบบ่อย</p>
                    {stats.surveillance.counterpartTopItems.map((cp) => (
                      <div key={cp.key} className="flex items-center justify-between gap-2">
                        <span className="text-slate-700 truncate">{cp.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                          {cp.count} <span className="font-normal text-slate-500">ราย</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Surveillance Card 3: การนำส่ง (6 หน่วย) & การส่งต่อ (Refer) */}
              <section className="bg-white border border-amber-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-amber-700 text-white px-4 py-2.5 flex items-center gap-2">
                  <Ambulance className="w-4 h-4 text-amber-100 shrink-0" />
                  <h4 className="text-sm font-bold">การนำส่ง (6 หน่วย) & ส่งต่อ</h4>
                </div>
                <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between text-xs">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-500">หน่วยนำส่งตามแบบฟอร์ม</p>
                    {stats.surveillance.transportByItems.map((unit) => (
                      <div
                        key={unit.key}
                        className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100 last:border-0 last:pb-0"
                      >
                        <span className="text-slate-800 font-medium">{unit.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                          {unit.count} <span className="font-normal text-slate-500">ราย</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                    <p className="font-semibold text-slate-500">การส่งต่อ (Refer ออก)</p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700">ส่งต่อก่อน Admit</span>
                      <span className="font-mono tabular-nums font-bold text-amber-800">
                        {stats.surveillance.referBeforeAdmit} ราย
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-700">ส่งต่อหลัง Admit</span>
                      <span className="font-mono tabular-nums font-bold text-amber-800">
                        {stats.surveillance.referAfterAdmit} ราย
                      </span>
                    </div>
                    {stats.surveillance.referDestinations.length > 0 && (
                      <p className="text-[11px] text-slate-600 pt-1">
                        ปลายทาง: {stats.surveillance.referDestinations.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Surveillance Card 4: ผลการรักษา (8 ระดับ) & วันนอนเฉลี่ย */}
              <section className="bg-white border border-teal-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-teal-800 text-white px-4 py-2.5 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-teal-200 shrink-0" />
                    ผลการรักษา (8 ระดับ)
                  </h4>
                  {stats.surveillance.avgTreatmentDays !== null && (
                    <span className="text-[11px] font-mono tabular-nums text-teal-100 whitespace-nowrap">
                      เฉลี่ย {stats.surveillance.avgTreatmentDays.toFixed(1)} วัน
                    </span>
                  )}
                </div>
                <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between text-xs">
                  <div className="space-y-1.5">
                    {stats.surveillance.treatmentOutcomeItems.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100 last:border-0 last:pb-0"
                      >
                        <span
                          className={
                            item.isFatal && item.count > 0
                              ? 'font-semibold text-red-700'
                              : 'text-slate-700'
                          }
                        >
                          {item.label}
                        </span>
                        <span
                          className={`font-mono tabular-nums font-bold whitespace-nowrap ${
                            item.isFatal && item.count > 0
                              ? 'text-red-700'
                              : item.key === 'recovered' && item.count > 0
                                ? 'text-emerald-700'
                                : 'text-slate-900'
                          }`}
                        >
                          {item.count} <span className="font-normal text-slate-500">ราย</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                    <span>จำนวนวันรักษาเฉลี่ย</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {stats.surveillance.avgTreatmentDays !== null
                        ? `${stats.surveillance.avgTreatmentDays.toFixed(1)} วัน (${stats.surveillance.treatmentDaysCount} ราย)`
                        : 'ยังไม่มีข้อมูล'}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* ROW 4: Daily Situation Summary + Prevention Advice + Campaign Motto */}
          <div data-pdf-section className="pdf-avoid-break bg-white border border-sky-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* สรุปสถานการณ์ประจำวัน */}
            <div className="lg:col-span-6 space-y-2.5">
              <h3 className="text-sm font-bold text-blue-950 pb-1.5 border-b border-slate-100">
                สรุปสถานการณ์ประจำวัน
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    จำนวนผู้บาดเจ็บสะสม
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {stats.totalInjured} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Admit
                  </span>
                  <span className="font-mono font-bold tabular-nums text-blue-800">
                    {stats.totalAdmit} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ผู้บาดเจ็บรายใหม่ (24 ชม.)
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {stats.new24hCount} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Refer
                  </span>
                  <span className="font-mono font-bold tabular-nums text-amber-700">
                    {stats.referTotal} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ผู้ป่วยวิกฤต (Critical)
                  </span>
                  <span className="font-mono font-bold tabular-nums text-red-700">
                    {stats.triageCounts.critical} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    เสียชีวิต
                  </span>
                  <span className="font-mono font-bold tabular-nums text-red-700">
                    {stats.totalDead} ราย
                  </span>
                </div>
              </div>
            </div>

            {/* ข้อเสนอแนะ / แนวทางป้องกัน */}
            <div className="lg:col-span-3 lg:border-l lg:border-slate-200 lg:pl-5 space-y-2">
              <h3 className="text-sm font-bold text-blue-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                ข้อเสนอแนะ / แนวทางป้องกัน
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ขับขี่ปลอดภัย สวมหมวกนิรภัย
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ไม่ดื่มแล้วขับ
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  เคารพกฎจราจร
                </li>
              </ul>
            </div>

            {/* Motto */}
            <div className="lg:col-span-3 lg:border-l lg:border-slate-200 lg:pl-5 text-center space-y-1">
              <p className="text-base font-extrabold text-blue-950 leading-snug">
                “ขับขี่ปลอดภัย
                <br />
                เดินทางปีใหม่ อย่างมีความสุข”
              </p>
              <p className="text-xs text-slate-500">งานผู้ป่วยอุบัติเหตุและฉุกเฉิน รพ.บุรีรัมย์</p>
            </div>
          </div>
        </div>

        {/* Official Hospital Contact Footer */}
        <footer data-pdf-section className="pdf-avoid-break bg-blue-950 text-white px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Phone className="w-3.5 h-3.5 text-sky-300" />
              โรงพยาบาลบุรีรัมย์ โทร. 044-615-001 ต่อ 4112
            </span>
            <span className="text-sky-300/70 hidden sm:inline">·</span>
            <span className="text-sky-100">ER Buriram Hospital</span>
          </div>
          <div className="text-sky-200 tabular-nums">
            {is2569 ? 'ข้อมูลสรุปสิ้นสุดเทศกาลปีใหม่ 2569 (5 มกราคม 2569)' : `ข้อมูล ณ วันที่ ${updatedTimestamp}`}
          </div>
        </footer>
      </div>

      {/* Off-screen fixed-proportion 1-page A4 Infographic render target */}
      {exportingPdf && (
        <div
          className="fixed left-[-12000px] top-0 pointer-events-none no-print"
          aria-hidden="true"
        >
          <DashboardA4Poster
            ref={posterRef}
            orientation={pdfOrientation}
            is2569={is2569}
            activeCasesCount={activeCases.length}
            updatedTimestamp={updatedTimestamp}
            stats={stats}
            dailyTrendData={dailyTrendData}
            genderPieData={genderPieData}
            timeSlotPieData={timeSlotPieData}
          />
        </div>
      )}
    </div>
  );
}
