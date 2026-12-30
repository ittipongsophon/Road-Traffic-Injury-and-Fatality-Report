import { forwardRef } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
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
  HeartPulse,
  Home,
  MapPin,
  Phone,
  ShieldCheck,
  Siren,
  Stethoscope,
  User,
  Users,
} from 'lucide-react';
import { NY2569_SUMMARY_METRICS } from '../data/ny2569Data';
import {
  HOSPITAL_LOGO_URL,
  RISK_DRINK_DRIVE_ICON_URL,
  RISK_NO_HELMET_ICON_URL,
  RISK_NO_SEATBELT_ICON_URL,
} from '../lib/assets';
import { PdfOrientation } from '../lib/exportDashboardPdf';

export interface DashboardPosterStats {
  injuredMale: number;
  injuredFemale: number;
  totalInjured: number;
  deadMale: number;
  deadFemale: number;
  totalDead: number;
  mueangInjuredMale: number;
  mueangInjuredFemale: number;
  mueangDeadMale: number;
  mueangDeadFemale: number;
  mueangTotal: number;
  referMale: number;
  referFemale: number;
  referTotal: number;
  admitMueangMale: number;
  admitMueangFemale: number;
  dcMueangMale: number;
  dcMueangFemale: number;
  referAdmitMaleCases: number;
  referDcMaleCases: number;
  referAdmitFemaleCases: number;
  referDcFemaleCases: number;
  referAdmitTotal: number;
  referDcTotal: number;
  referDeadTotal: number;
  totalAdmit: number;
  totalDc: number;
  new24hCount: number;
  alcoholYes: number;
  measureNone: number;
  hasCaseSafety: boolean;
  noHelmetCount: number;
  noBeltCount: number;
  emsCount: number;
  rescueCount: number;
  selfCount: number;
  referChannelCount: number;
  timeSlotTotal: number;
  triageCounts: {
    critical: number;
    emergency: number;
    urgent: number;
    non_urgent: number;
  };
  vehicleItems: Array<{ label: string; count: number }>;
  vehicleTotal: number;
  surveillance: {
    recordedCaseCount: number;
    ageCount: number;
    avgAge: number | null;
    ageGroups: Array<{ label: string; count: number }>;
    injuredRoleItems: Array<{ key: string; label: string; count: number }>;
    roadTypeItems: Array<{ key: string; label: string; count: number }>;
    roadTypeTotal: number;
    counterpartTopItems: Array<{ key: string; label: string; count: number }>;
    transportByItems: Array<{ key: string; label: string; count: number }>;
    referBeforeAdmit: number;
    referAfterAdmit: number;
    referDestinations: string[];
    treatmentOutcomeItems: Array<{
      key: string;
      label: string;
      count: number;
      isFatal: boolean;
    }>;
    avgTreatmentDays: number | null;
    treatmentDaysCount: number;
  };
}

interface DashboardA4PosterProps {
  orientation: PdfOrientation;
  is2569: boolean;
  activeCasesCount: number;
  updatedTimestamp: string;
  stats: DashboardPosterStats;
  dailyTrendData: Array<{ date: string; short: string; รวม: number; ชาย: number; หญิง: number }>;
  genderPieData: Array<{ name: string; value: number; empty: boolean }>;
  timeSlotPieData: Array<{ name: string; value: number; count: number; empty: boolean }>;
}

const GENDER_COLORS = ['#2563EB', '#EC4899', '#F59E0B'];
const TIME_SLOT_COLORS = ['#38BDF8', '#4ADE80', '#FACC15', '#F472B6'];

function pctText(part: number, whole: number): string {
  if (whole <= 0) return '0.0%';
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export const DashboardA4Poster = forwardRef<HTMLDivElement, DashboardA4PosterProps>(
  function DashboardA4Poster(
    {
      orientation,
      is2569,
      activeCasesCount,
      updatedTimestamp,
      stats,
      dailyTrendData,
      genderPieData,
      timeSlotPieData,
    },
    ref,
  ) {
    const isLandscape = orientation === 'landscape';
    const posterWidth = isLandscape ? 1600 : 1120;
    const barChartWidth = isLandscape ? 850 : 600;
    const barChartHeight = isLandscape ? 160 : 195;

    return (
      <div
        ref={ref}
        style={{ width: `${posterWidth}px` }}
        className="bg-sky-50 border border-sky-200 rounded-xl overflow-hidden text-slate-900 font-sans"
      >
        {/* Infographic Hero Banner */}
        <div
          className={`bg-gradient-to-r from-blue-950 via-blue-800 to-sky-700 text-white flex items-center justify-between gap-4 ${
            isLandscape ? 'px-5 py-2.5' : 'px-6 py-3.5'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="bg-white rounded-lg px-2.5 py-1.5 shrink-0 flex items-center justify-center">
              <img
                src={HOSPITAL_LOGO_URL}
                alt="โรงพยาบาลบุรีรัมย์"
                className={isLandscape ? 'h-10 w-auto object-contain' : 'h-12 w-auto object-contain'}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sky-200 text-xs font-medium">
                <HeartPulse className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์</span>
              </div>
              <h2
                className={`font-extrabold tracking-tight leading-tight ${
                  isLandscape ? 'text-xl' : 'text-2xl'
                }`}
              >
                สรุปจำนวนผู้ป่วยอุบัติเหตุจราจร{' '}
                <span className="text-amber-300">
                  ช่วงเทศกาลปีใหม่ {is2569 ? '2569' : '2570'}
                </span>
              </h2>
              <p className="text-xs text-sky-100 tabular-nums mt-0.5">
                อำเภอเมือง จังหวัดบุรีรัมย์ · ระหว่างวันที่{' '}
                {is2569
                  ? '30 ธันวาคม 2568 – 5 มกราคม 2569 (ฐานข้อมูลจริง)'
                  : '29 ธันวาคม 2569 – 4 มกราคม 2570'}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              ER Traffic Injury Infographic
            </p>
            <p className="text-xs text-sky-100 tabular-nums mt-0.5">
              {is2569 ? 'ข้อมูลสรุปสิ้นสุดปี 2569' : `ข้อมูล ณ ${updatedTimestamp}`}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className={isLandscape ? 'p-2.5 space-y-2' : 'p-3.5 space-y-3'}>
          {/* ROW 1: 4 Summary Cards */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2' : 'gap-3'}`}>
            {/* Card 1: ผู้บาดเจ็บทั้งหมด */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <h3 className="text-sm font-bold text-blue-950 text-center pb-1.5 border-b border-slate-100">
                ผู้บาดเจ็บทั้งหมด
              </h3>
              <div className="flex items-center justify-between gap-2 py-1.5">
                <div className="flex-1 text-center">
                  <div
                    className={`font-extrabold font-mono tabular-nums text-blue-900 leading-none ${
                      isLandscape ? 'text-4xl' : 'text-5xl'
                    }`}
                  >
                    {stats.totalInjured.toLocaleString('th-TH')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">ราย (สะสม 7 วัน)</p>
                </div>
                <div className="space-y-1.5 shrink-0 min-w-[100px]">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1 bg-sky-50 border border-sky-100 rounded-md">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800">
                      <User className="w-3 h-3 text-blue-600" />
                      ชาย
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                      {stats.injuredMale.toLocaleString('th-TH')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1 bg-pink-50 border border-pink-100 rounded-md">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-pink-800">
                      <User className="w-3 h-3 text-pink-500" />
                      หญิง
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                      {stats.injuredFemale.toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>
              </div>
              {!is2569 && (
                <p className="text-[10px] text-slate-500 text-center pt-1 border-t border-slate-100 tabular-nums">
                  ฐานปี 2569: {NY2569_SUMMARY_METRICS.totalPatients} ราย (ช 91 · ญ 60)
                </p>
              )}
            </section>

            {/* Card 2: อำเภอเมือง + Refer */}
            <section className="col-span-4 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between gap-2">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                <div className="w-20 shrink-0 text-center">
                  <p className="text-xs font-bold text-slate-800">จำนวนผู้ป่วย</p>
                  <p className="text-[10px] text-slate-500">(อำเภอเมือง)</p>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-blue-950">
                    {stats.mueangTotal.toLocaleString('th-TH')}
                  </div>
                </div>
                <div className="flex-1 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between gap-2 px-2 py-1 bg-sky-50/90 rounded-md">
                    <span className="font-semibold text-blue-800 tabular-nums">
                      ชาย {stats.mueangInjuredMale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700">
                      Admit: <strong>{stats.admitMueangMale}</strong> · D/C:{' '}
                      <strong>{stats.dcMueangMale}</strong>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2 py-1 bg-pink-50/90 rounded-md">
                    <span className="font-semibold text-pink-800 tabular-nums">
                      หญิง {stats.mueangInjuredFemale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700">
                      Admit: <strong>{stats.admitMueangFemale}</strong> · D/C:{' '}
                      <strong>{stats.dcMueangFemale}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-20 shrink-0 text-center">
                  <p className="text-xs font-bold text-slate-800">Refer</p>
                  <p className="text-[10px] text-slate-500">(จาก รพช.)</p>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-blue-950">
                    {stats.referTotal.toLocaleString('th-TH')}
                  </div>
                </div>
                <div className="flex-1 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between gap-2 px-2 py-1 bg-sky-50/90 rounded-md">
                    <span className="font-semibold text-blue-800 tabular-nums">
                      ชาย {stats.referMale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {activeCasesCount > 0
                        ? `Admit: ${stats.referAdmitMaleCases} · D/C: ${stats.referDcMaleCases}`
                        : `Admit รวม: ${stats.referAdmitTotal}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2 py-1 bg-pink-50/90 rounded-md">
                    <span className="font-semibold text-pink-800 tabular-nums">
                      หญิง {stats.referFemale}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {activeCasesCount > 0
                        ? `Admit: ${stats.referAdmitFemaleCases} · D/C: ${stats.referDcFemaleCases}`
                        : `D/C: ${stats.referDcTotal} · DEAD: ${stats.referDeadTotal}`}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 3: เพศ */}
            <section className="col-span-2 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between items-center">
              <h3 className="text-xs font-bold text-blue-950 text-center w-full pb-1 border-b border-slate-100">
                เพศ
              </h3>
              <PieChart width={112} height={96}>
                <Pie
                  data={genderPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={24}
                  outerRadius={42}
                  strokeWidth={2}
                  stroke="#FFFFFF"
                  isAnimationActive={false}
                >
                  {genderPieData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={entry.empty ? '#E2E8F0' : GENDER_COLORS[idx % GENDER_COLORS.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
              <div className="flex items-center justify-center gap-2.5 text-[11px] pt-1 border-t border-slate-100 w-full tabular-nums">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <span className="w-2 h-2 rounded-xs bg-blue-600 inline-block" />
                  ช {pctText(stats.injuredMale, stats.totalInjured)}
                </span>
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <span className="w-2 h-2 rounded-xs bg-pink-500 inline-block" />
                  ญ {pctText(stats.injuredFemale, stats.totalInjured)}
                </span>
              </div>
            </section>

            {/* Card 4: ยานพาหนะ */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-blue-950 pb-1 border-b border-slate-100 flex items-center justify-between">
                <span>ยานพาหนะ</span>
                <span className="text-[11px] font-mono font-normal text-slate-500 tabular-nums">
                  รวม {stats.vehicleTotal} ราย
                </span>
              </h3>
              <div className="space-y-1 pt-1 flex-1 flex flex-col justify-center">
                {stats.vehicleItems.map((item) => {
                  const pct = stats.vehicleTotal > 0 ? (item.count / stats.vehicleTotal) * 100 : 0;
                  return (
                    <div key={item.label} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-700 truncate pr-2">
                          {item.label}
                        </span>
                        <span className="font-mono tabular-nums text-slate-800 font-semibold whitespace-nowrap">
                          {item.count} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-sky-100 rounded-xs overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-xs"
                          style={{ width: `${item.count > 0 ? Math.max(pct, 3) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ROW 2: Daily Trend + Fatality & Patient Outcomes */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2' : 'gap-3'}`}>
            <section className="col-span-7 bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-blue-900 text-white px-3.5 py-1.5 flex items-center justify-between">
                <h3 className="text-xs font-bold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-300" />
                  แนวโน้มจำนวนผู้บาดเจ็บรายวัน
                </h3>
                <div className="flex items-center gap-3 text-[11px] text-sky-100">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-blue-400 inline-block" />
                    รวม
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-sky-300 inline-block" />
                    ชาย
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-pink-400 inline-block" />
                    หญิง
                  </span>
                </div>
              </div>
              <div className="px-2.5 py-2 flex items-center justify-center">
                <BarChart
                  width={barChartWidth}
                  height={barChartHeight}
                  data={dailyTrendData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: '#334155' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar
                    dataKey="รวม"
                    fill="#1D4ED8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="ชาย"
                    fill="#38BDF8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={16}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="หญิง"
                    fill="#F472B6"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={16}
                    isAnimationActive={false}
                  />
                </BarChart>
              </div>
            </section>

            <div className={`col-span-5 flex flex-col ${isLandscape ? 'gap-2' : 'gap-2.5'}`}>
              <section className="bg-white border border-emerald-200 rounded-lg overflow-hidden">
                <div className="bg-emerald-700 text-white px-3.5 py-1.5 flex items-center justify-between">
                  <h3 className="text-xs font-bold">ข้อมูลผู้เสียชีวิต</h3>
                  <span className="text-[11px] font-mono tabular-nums text-emerald-100">
                    DEAD สะสม {stats.totalDead} ราย
                  </span>
                </div>
                <div className="px-3.5 py-2 space-y-1 text-xs">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                    <span className="text-slate-700 font-medium">เสียชีวิตรวมทั้งหมด</span>
                    <span className="font-mono tabular-nums font-bold text-red-700">
                      {stats.totalDead} ราย{' '}
                      <span className="font-normal text-[11px] text-slate-600">
                        (ช {stats.deadMale} · ญ {stats.deadFemale})
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                    <span className="text-slate-700 font-medium">เสียชีวิตในเขตอำเภอเมือง</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {is2569
                        ? NY2569_SUMMARY_METRICS.mueangDead
                        : stats.mueangDeadMale + stats.mueangDeadFemale}{' '}
                      ราย{' '}
                      <span className="font-normal text-[11px] text-slate-500">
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

              <section className="bg-white border border-sky-200 rounded-lg overflow-hidden flex-1 flex flex-col">
                <div className="bg-blue-800 text-white px-3.5 py-1.5 flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-sky-200" />
                  <h3 className="text-xs font-bold">ผลลัพธ์การรักษา (Patient Outcomes)</h3>
                </div>
                <div className="grid grid-cols-4 divide-x divide-slate-200 flex-1 items-center">
                  <div className="p-2 text-center">
                    <Home className="w-4 h-4 text-emerald-600 mx-auto mb-0.5" />
                    <p className="text-[11px] font-medium text-slate-600">กลับบ้าน (D/C)</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-emerald-700">
                      {stats.totalDc}{' '}
                      <span className="text-[10px] font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                  <div className="p-2 text-center">
                    <BedDouble className="w-4 h-4 text-blue-700 mx-auto mb-0.5" />
                    <p className="text-[11px] font-medium text-slate-600">Admit</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-blue-800">
                      {stats.totalAdmit}{' '}
                      <span className="text-[10px] font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                  <div className="p-2 text-center">
                    <ArrowLeftRight className="w-4 h-4 text-amber-600 mx-auto mb-0.5" />
                    <p className="text-[11px] font-medium text-slate-600">Refer</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-amber-700">
                      {stats.referTotal}{' '}
                      <span className="text-[10px] font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                  <div className="p-2 text-center">
                    <AlertOctagon className="w-4 h-4 text-red-600 mx-auto mb-0.5" />
                    <p className="text-[11px] font-medium text-slate-600">เสียชีวิต</p>
                    <p className="text-lg font-extrabold font-mono tabular-nums text-red-700">
                      {stats.totalDead}{' '}
                      <span className="text-[10px] font-normal text-slate-500">ราย</span>
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* ROW 3: 4 Clinical Breakdown Cards */}
          <div className={`grid grid-cols-4 ${isLandscape ? 'gap-2' : 'gap-3'}`}>
            {/* 1. พฤติกรรมเสี่ยง */}
            <section className="bg-white border border-red-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-red-700 text-white px-3 py-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <h3 className="text-xs font-bold">พฤติกรรมเสี่ยงที่พบบ่อย</h3>
              </div>
              <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between text-xs">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <img
                      src={RISK_DRINK_DRIVE_ICON_URL}
                      alt="ดื่มแล้วขับ"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <span className="font-semibold text-slate-800">ดื่มแล้วขับ</span>
                  </div>
                  <span className="text-base font-extrabold font-mono tabular-nums text-red-700">
                    {stats.alcoholYes}{' '}
                    <span className="text-[10px] font-normal text-slate-500">ราย</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <img
                      src={RISK_NO_HELMET_ICON_URL}
                      alt="ไม่สวมหมวกนิรภัย"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <span className="font-semibold text-slate-800">ไม่สวมหมวกนิรภัย</span>
                  </div>
                  <span className="text-base font-extrabold font-mono tabular-nums text-slate-900">
                    {stats.noHelmetCount}{' '}
                    <span className="text-[10px] font-normal text-slate-500">ราย</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <img
                      src={RISK_NO_SEATBELT_ICON_URL}
                      alt="ไม่คาดเข็มขัดนิรภัย"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <span className="font-semibold text-slate-800">ไม่คาดเข็มขัดนิรภัย</span>
                  </div>
                  <span className="text-base font-extrabold font-mono tabular-nums text-slate-900">
                    {stats.noBeltCount}{' '}
                    <span className="text-[10px] font-normal text-slate-500">ราย</span>
                  </span>
                </div>
              </div>
            </section>

            {/* 2. ช่องทางการนำส่ง */}
            <section className="bg-white border border-orange-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-orange-600 text-white px-3 py-1.5 flex items-center gap-1.5">
                <Ambulance className="w-3.5 h-3.5 shrink-0" />
                <h3 className="text-xs font-bold">ช่องทางการนำส่ง</h3>
              </div>
              <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between text-xs">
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
                        idx < 3 ? 'pb-1 border-b border-slate-100' : ''
                      }`}
                    >
                      <span className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${item.color}`} />
                        {item.label}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        {item.count}{' '}
                        <span className="text-[10px] font-normal text-slate-500">ราย</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. ช่วงเวลาที่เกิดอุบัติเหตุ */}
            <section className="bg-white border border-violet-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-violet-700 text-white px-3 py-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <h3 className="text-xs font-bold">ช่วงเวลาที่เกิดอุบัติเหตุ</h3>
              </div>
              <div className="p-2.5 flex items-center gap-2 flex-1">
                <PieChart width={90} height={90} className="shrink-0">
                  <Pie
                    data={timeSlotPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={40}
                    strokeWidth={2}
                    stroke="#FFFFFF"
                    isAnimationActive={false}
                  >
                    {timeSlotPieData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={TIME_SLOT_COLORS[idx % TIME_SLOT_COLORS.length]}
                        fillOpacity={entry.empty ? 0.45 : 1}
                      />
                    ))}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1 text-[10.5px]">
                  {timeSlotPieData.map((slot, idx) => (
                    <div key={slot.name} className="flex items-center justify-between gap-1">
                      <span className="flex items-center gap-1 text-slate-700 whitespace-nowrap">
                        <span
                          className="w-2 h-2 rounded-full shrink-0 inline-block"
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

            {/* 4. ระดับความรุนแรง */}
            <section className="bg-white border border-emerald-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-emerald-700 text-white px-3 py-1.5 flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                <h3 className="text-xs font-bold">ระดับความรุนแรงของผู้บาดเจ็บ</h3>
              </div>
              <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between text-xs">
                {[
                  { label: 'Critical', count: stats.triageCounts.critical, swatch: 'bg-red-500' },
                  { label: 'Emergency', count: stats.triageCounts.emergency, swatch: 'bg-amber-500' },
                  { label: 'Urgent', count: stats.triageCounts.urgent, swatch: 'bg-emerald-500' },
                  { label: 'Non-urgent', count: stats.triageCounts.non_urgent, swatch: 'bg-blue-500' },
                ].map((tier, idx) => (
                  <div
                    key={tier.label}
                    className={`flex items-center justify-between gap-2 ${
                      idx < 3 ? 'pb-1 border-b border-slate-100' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      <span className={`w-3 h-3 rounded-xs shrink-0 inline-block ${tier.swatch}`} />
                      {tier.label}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900">
                      {tier.count}{' '}
                      <span className="text-[10px] font-normal text-slate-500">ราย</span>
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* ROW 3.5: ข้อมูลเฝ้าระวังเชิงลึกตามแบบฟอร์ม รพ.ศูนย์บุรีรัมย์ */}
          <div className={isLandscape ? 'space-y-1.5' : 'space-y-2'}>
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-xs font-bold text-blue-950">
                ข้อมูลเฝ้าระวังการบาดเจ็บเชิงลึก (ตามแบบฟอร์มโรงพยาบาลศูนย์บุรีรัมย์ · ทะเบียน{' '}
                {stats.surveillance.recordedCaseCount.toLocaleString('th-TH')} ราย)
              </h3>
            </div>

            <div className={`grid grid-cols-4 ${isLandscape ? 'gap-2' : 'gap-3'}`}>
              {/* Surveillance 1 */}
              <section className="bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
                <div className="bg-blue-900 text-white px-3 py-1.5 flex items-center justify-between gap-1">
                  <h4 className="text-xs font-bold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-sky-200 shrink-0" />
                    กลุ่มอายุ & สถานะ
                  </h4>
                  {stats.surveillance.avgAge !== null && (
                    <span className="text-[10px] font-mono tabular-nums text-sky-100">
                      เฉลี่ย {stats.surveillance.avgAge.toFixed(1)} ปี
                    </span>
                  )}
                </div>
                <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between text-[11px]">
                  <div className="space-y-1">
                    {stats.surveillance.ageGroups.map((group) => {
                      const pct =
                        stats.surveillance.ageCount > 0
                          ? (group.count / stats.surveillance.ageCount) * 100
                          : 0;
                      return (
                        <div key={group.label} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-slate-700">{group.label}</span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900">
                              {group.count} ({pct.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="h-1 w-full bg-slate-100 rounded-xs overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-xs"
                              style={{ width: `${group.count > 0 ? Math.max(pct, 4) : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 grid grid-cols-2 gap-x-3 gap-y-0.5">
                    {stats.surveillance.injuredRoleItems.map((role) => (
                      <div key={role.key} className="flex items-center justify-between gap-1">
                        <span className="text-slate-700">{role.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {role.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Surveillance 2 */}
              <section className="bg-white border border-indigo-200 rounded-lg overflow-hidden flex flex-col">
                <div className="bg-indigo-800 text-white px-3 py-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-indigo-200 shrink-0" />
                  <h4 className="text-xs font-bold">ถนนที่เกิดเหตุ & คู่กรณี</h4>
                </div>
                <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between text-[11px]">
                  <div className="space-y-1">
                    {stats.surveillance.roadTypeItems.map((road) => {
                      const pct =
                        stats.surveillance.roadTypeTotal > 0
                          ? (road.count / stats.surveillance.roadTypeTotal) * 100
                          : 0;
                      return (
                        <div key={road.key} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-medium text-slate-800">{road.label}</span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900">
                              {road.count} ({pct.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="h-1 w-full bg-indigo-50 rounded-xs overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-xs"
                              style={{ width: `${road.count > 0 ? Math.max(pct, 4) : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pt-1.5 border-t border-slate-100 space-y-0.5">
                    {stats.surveillance.counterpartTopItems.slice(0, 4).map((cp) => (
                      <div key={cp.key} className="flex items-center justify-between gap-1">
                        <span className="text-slate-700 truncate">{cp.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {cp.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Surveillance 3 */}
              <section className="bg-white border border-amber-200 rounded-lg overflow-hidden flex flex-col">
                <div className="bg-amber-700 text-white px-3 py-1.5 flex items-center gap-1.5">
                  <Ambulance className="w-3.5 h-3.5 text-amber-100 shrink-0" />
                  <h4 className="text-xs font-bold">การนำส่ง (6 หน่วย) & ส่งต่อ</h4>
                </div>
                <div className="p-2.5 space-y-1.5 flex-1 flex flex-col justify-between text-[11px]">
                  <div className="space-y-0.5">
                    {stats.surveillance.transportByItems.map((unit) => (
                      <div
                        key={unit.key}
                        className="flex items-center justify-between gap-1 pb-0.5 border-b border-slate-100 last:border-0"
                      >
                        <span className="text-slate-800">{unit.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {unit.count}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-1 border-t border-slate-100 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-700">ส่งต่อก่อน Admit</span>
                      <span className="font-mono tabular-nums font-bold text-amber-800">
                        {stats.surveillance.referBeforeAdmit}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-700">ส่งต่อหลัง Admit</span>
                      <span className="font-mono tabular-nums font-bold text-amber-800">
                        {stats.surveillance.referAfterAdmit}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Surveillance 4 */}
              <section className="bg-white border border-teal-200 rounded-lg overflow-hidden flex flex-col">
                <div className="bg-teal-800 text-white px-3 py-1.5 flex items-center justify-between gap-1">
                  <h4 className="text-xs font-bold flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-teal-200 shrink-0" />
                    ผลการรักษา (8 ระดับ)
                  </h4>
                  {stats.surveillance.avgTreatmentDays !== null && (
                    <span className="text-[10px] font-mono tabular-nums text-teal-100">
                      เฉลี่ย {stats.surveillance.avgTreatmentDays.toFixed(1)} วัน
                    </span>
                  )}
                </div>
                <div className="p-2.5 flex-1 flex flex-col justify-between text-[10.5px]">
                  <div className="space-y-0.5">
                    {stats.surveillance.treatmentOutcomeItems.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-1 pb-0.5 border-b border-slate-100 last:border-0"
                      >
                        <span
                          className={
                            item.isFatal && item.count > 0
                              ? 'font-semibold text-red-700 truncate'
                              : 'text-slate-700 truncate'
                          }
                        >
                          {item.label}
                        </span>
                        <span
                          className={`font-mono tabular-nums font-bold ${
                            item.isFatal && item.count > 0
                              ? 'text-red-700'
                              : item.key === 'recovered' && item.count > 0
                                ? 'text-emerald-700'
                                : 'text-slate-900'
                          }`}
                        >
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* ROW 4: Daily Situation + Prevention + Motto */}
          <div className="bg-white border border-sky-200 rounded-lg px-4 py-2.5 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-6 space-y-1.5">
              <h3 className="text-xs font-bold text-blue-950 pb-1 border-b border-slate-100">
                สรุปสถานการณ์ประจำวัน
              </h3>
              <div className="grid grid-cols-2 gap-x-5 gap-y-1 text-xs">
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ผู้บาดเจ็บสะสม
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {stats.totalInjured} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Admit
                  </span>
                  <span className="font-mono font-bold tabular-nums text-blue-800">
                    {stats.totalAdmit} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    รายใหม่ (24 ชม.)
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {stats.new24hCount} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Refer
                  </span>
                  <span className="font-mono font-bold tabular-nums text-amber-700">
                    {stats.referTotal} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ผู้ป่วยวิกฤต (Critical)
                  </span>
                  <span className="font-mono font-bold tabular-nums text-red-700">
                    {stats.triageCounts.critical} ราย
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 text-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    เสียชีวิต
                  </span>
                  <span className="font-mono font-bold tabular-nums text-red-700">
                    {stats.totalDead} ราย
                  </span>
                </div>
              </div>
            </div>

            <div className="col-span-3 border-l border-slate-200 pl-4 space-y-1">
              <h3 className="text-xs font-bold text-blue-950 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                ข้อเสนอแนะ / แนวทางป้องกัน
              </h3>
              <ul className="space-y-0.5 text-xs text-slate-700">
                <li className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  ขับขี่ปลอดภัย สวมหมวกนิรภัย
                </li>
                <li className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  ไม่ดื่มแล้วขับ
                </li>
                <li className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                  เคารพกฎจราจร
                </li>
              </ul>
            </div>

            <div className="col-span-3 border-l border-slate-200 pl-4 text-center space-y-0.5">
              <p className="text-sm font-extrabold text-blue-950 leading-snug">
                “ขับขี่ปลอดภัย
                <br />
                เดินทางปีใหม่ อย่างมีความสุข”
              </p>
              <p className="text-[11px] text-slate-500">งานผู้ป่วยอุบัติเหตุและฉุกเฉิน รพ.บุรีรัมย์</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-blue-950 text-white px-5 py-2 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Phone className="w-3 h-3 text-sky-300" />
              โรงพยาบาลบุรีรัมย์ โทร. 044-615-001 ต่อ 4112
            </span>
            <span className="text-sky-300/70">·</span>
            <span className="text-sky-100">ER Buriram Hospital</span>
          </div>
          <div className="text-sky-200 tabular-nums">
            {is2569 ? 'ข้อมูลสรุปสิ้นสุดเทศกาลปีใหม่ 2569 (5 มกราคม 2569)' : `ข้อมูล ณ วันที่ ${updatedTimestamp}`}
          </div>
        </footer>
      </div>
    );
  },
);
