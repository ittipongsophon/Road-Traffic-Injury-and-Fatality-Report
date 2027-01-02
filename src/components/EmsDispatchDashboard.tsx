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
  Ambulance,
  Clock,
  Download,
  FileDown,
  FileImage,
  Flame,
  HeartPulse,
  LayoutDashboard,
  Loader2,
  Pencil,
  Phone,
  PhoneCall,
  Printer,
  Radio,
  Siren,
  Table2,
  Users,
} from 'lucide-react';
import { ER_CAMPAIGN_DAYS, getShiftId, ShiftCode } from '../types/erReport';
import { EMS_PAPER_SHIFTS, EmsDispatchReport } from '../types/emsDispatch';
import { buildEmsDispatchAnalytics } from '../lib/emsDispatchStats';
import { exportEmsDispatchToCsv } from '../lib/erCsvExport';
import { exportDashboardToA4Pdf, PdfOrientation } from '../lib/exportDashboardPdf';
import { HOSPITAL_LOGO_URL } from '../lib/assets';
import { EmsDispatchA4Poster } from './EmsDispatchA4Poster';

interface EmsDispatchDashboardProps {
  dispatchMap: Map<string, EmsDispatchReport>;
  loading: boolean;
  onEditShift: (day: number, shiftCode: ShiftCode) => void;
  onSwitchToTable: () => void;
  onOpenSampleImport?: () => void;
}

const AREA_COLORS = ['#1D4ED8', '#0EA5E9'];
const TN_COLORS = ['#DC2626', '#0284C7'];

function formatThaiNow(): string {
  const now = new Date();
  const thaiMonths = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม',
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

export function EmsDispatchDashboard({
  dispatchMap,
  loading,
  onEditShift,
  onSwitchToTable,
  onOpenSampleImport,
}: EmsDispatchDashboardProps) {
  const [pdfOrientation, setPdfOrientation] = useState<PdfOrientation>('portrait');
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const posterRef = useRef<HTMLDivElement>(null);

  const analytics = useMemo(() => buildEmsDispatchAnalytics(dispatchMap), [dispatchMap]);
  const updatedTimestamp = useMemo(() => formatThaiNow(), []);

  useEffect(() => {
    if (!exportingPdf) return;
    let cancelled = false;

    const runExport = async () => {
      try {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        if (cancelled || !posterRef.current) return;

        const orientLabel =
          pdfOrientation === 'portrait' ? 'A4-1page-portrait' : 'A4-1page-landscape';
        await exportDashboardToA4Pdf({
          posterElement: posterRef.current,
          orientation: pdfOrientation,
          fileName: `EMS-1669-Buriram-2570-${orientLabel}.pdf`,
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
        console.error('Export EMS A4 PDF failed:', err);
        if (!cancelled) {
          setExportFeedback({
            type: 'error',
            message:
              'ไม่สามารถสร้างไฟล์ PDF อัตโนมัติได้ กรุณากดปุ่ม "พิมพ์ (A4)" แล้วเลือก Save as PDF',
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
  }, [exportingPdf, pdfOrientation]);

  const handleExportPdf = () => {
    if (exportingPdf) return;
    setExportFeedback(null);
    setExportingPdf(true);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 bg-slate-200/70 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="lg:col-span-5 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const maxUnitOut = Math.max(1, ...analytics.unitLevels.map((u) => u.totalOut));
  const maxCallStat = Math.max(1, ...analytics.callStatItems.map((c) => c.count));

  const receiveItems = analytics.callStatItems.filter((item) => item.category === 'receive');
  const coordItems = analytics.callStatItems.filter((item) => item.category === 'coordinate');
  const qualityItems = analytics.callStatItems.filter((item) => item.category === 'quality');
  const specialItems = analytics.callStatItems.filter((item) => item.category === 'special');

  return (
    <div className="space-y-4">
      {pdfOrientation === 'landscape' && (
        <style>{`@media print { @page { size: A4 landscape; margin: 8mm; } }`}</style>
      )}

      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected="true"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-white text-blue-900 shadow-xs whitespace-nowrap cursor-pointer"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            แดชบอร์ดสรุปภาพรวม
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="false"
            onClick={onSwitchToTable}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Table2 className="w-3.5 h-3.5" />
            ตารางบันทึกข้อมูลรายเวร (ช / ด / บ)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportEmsDispatchToCsv(dispatchMap)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            ส่งออก CSV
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

      {/* Main Board */}
      <div className="bg-sky-50/70 border border-sky-200/90 rounded-2xl overflow-hidden print:border-0 print:rounded-none">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-blue-950 via-blue-800 to-sky-700 px-5 py-5 sm:px-7 sm:py-6 text-white">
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
                  <Radio className="w-4 h-4 shrink-0 text-amber-300" />
                  <span>ศูนย์รับแจ้งเหตุและสั่งการ 1669 · ช่วงเทศกาลปีใหม่ 2570</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-snug mt-0.5">
                  สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ{' '}
                  <span className="text-amber-300">โรงพยาบาลบุรีรัมย์</span>
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 mt-1 tabular-nums">
                  ระหว่างวันที่ 29 ธันวาคม 2569 – 4 มกราคม 2570 · บันทึกข้อมูลแล้ว{' '}
                  {analytics.recordedShiftsCount}/{analytics.totalPossibleShifts} เวร (ช / ด / บ)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
              {onOpenSampleImport && (
                <button
                  type="button"
                  onClick={onOpenSampleImport}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileImage className="w-4 h-4" />
                  นำเข้าข้อมูลจากภาพฟอร์ม 12 แผ่น (35 ราย)
                </button>
              )}
              <button
                type="button"
                onClick={() => onEditShift(1, 'M')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-950 bg-amber-300 hover:bg-amber-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                บันทึกข้อมูลเวร (ช / ด / บ)
              </button>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {analytics.recordedShiftsCount === 0 && (
            <div className="no-print bg-white border border-sky-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  ยังไม่มีการบันทึกข้อมูลเวรงานบริการการแพทย์ฉุกเฉินและสั่งการ 1669 ในเทศกาลปีใหม่ 2570
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  เริ่มต้นกรอกข้อมูลรายเวร (ช / ด / บ) เพื่อให้กราฟและตัวเลขสรุปทั้งหมดอัปเดตแบบเรียลไทม์
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onEditShift(1, 'M')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  บันทึกเวรแรก (29 ธ.ค. ช)
                </button>
                <button
                  type="button"
                  onClick={onSwitchToTable}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  เปิดตารางรายเวร
                </button>
              </div>
            </div>
          )}

          {/* ROW 1: 4 Primary KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
            {/* KPI 1: รวมออกเหตุทั้งหมด */}
            <section className="xl:col-span-3 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h2 className="text-sm font-bold text-blue-950">รวมออกเหตุปฏิบัติการทั้งหมด</h2>
                <Ambulance className="w-4 h-4 text-blue-700 shrink-0" />
              </div>
              <div className="py-3 flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums text-blue-900 leading-none">
                    {analytics.unitsGrandTotal.toLocaleString('th-TH')}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">ครั้ง (อ.เมือง + รพช.)</p>
                </div>
                <div className="text-right space-y-1 text-xs font-mono tabular-nums">
                  <div className="text-blue-800 font-semibold">
                    อ.เมือง {analytics.mueangTotals.outTotal.toLocaleString('th-TH')}
                  </div>
                  <div className="text-sky-700 font-semibold">
                    รพช. {analytics.communityTotals.total.toLocaleString('th-TH')}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
                อ.เมือง {pctText(analytics.mueangTotals.outTotal, analytics.unitsGrandTotal)} · รพช.{' '}
                {pctText(analytics.communityTotals.total, analytics.unitsGrandTotal)}
              </p>
            </section>

            {/* KPI 2: เขตอำเภอเมือง T / N + Admit */}
            <section className="xl:col-span-4 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
                <h2 className="text-sm font-bold text-blue-950">ออกเหตุเขตอำเภอเมือง (T / N)</h2>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  Admit {analytics.mueangTotals.admitTotal} ราย (
                  {analytics.mueangTotals.admitRatePct.toFixed(1)}%)
                </span>
              </div>
              <div className="grid grid-cols-2 divide-x divide-slate-200 py-2.5">
                <div className="pr-3">
                  <div className="text-xs font-semibold text-red-700">Trauma (T)</div>
                  <div className="flex items-baseline justify-between gap-2 mt-1">
                    <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900">
                      {analytics.mueangTotals.traumaOut.toLocaleString('th-TH')}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600">
                      Admit {analytics.mueangTotals.traumaAdmit.toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>
                <div className="pl-3">
                  <div className="text-xs font-semibold text-sky-700">Non-Trauma (N)</div>
                  <div className="flex items-baseline justify-between gap-2 mt-1">
                    <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900">
                      {analytics.mueangTotals.nonTraumaOut.toLocaleString('th-TH')}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600">
                      Admit {analytics.mueangTotals.nonTraumaAdmit.toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
                รวม อ.เมือง ออก {analytics.mueangTotals.outTotal} ครั้ง · Admit{' '}
                {analytics.mueangTotals.admitTotal} ราย
              </p>
            </section>

            {/* KPI 3: เครือข่าย รพช. */}
            <section className="xl:col-span-2 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <div className="pb-2 border-b border-slate-100">
                <h2 className="text-sm font-bold text-blue-950">เครือข่าย รพช.</h2>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-sky-800 leading-none">
                    {analytics.communityTotals.total.toLocaleString('th-TH')}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">ครั้ง (ALS/BLS/FR)</p>
                </div>
                <div className="space-y-0.5 text-xs font-mono tabular-nums text-right">
                  <div className="text-slate-700">
                    ALS <strong className="text-slate-900">{analytics.communityTotals.als}</strong>
                  </div>
                  <div className="text-slate-700">
                    BLS <strong className="text-slate-900">{analytics.communityTotals.bls}</strong>
                  </div>
                  <div className="text-slate-700">
                    FR <strong className="text-slate-900">{analytics.communityTotals.fr}</strong>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
                สัดส่วน {pctText(analytics.communityTotals.total, analytics.unitsGrandTotal)}
              </p>
            </section>

            {/* KPI 4: สถิติรับแจ้งเหตุ & สั่งการ 1669 */}
            <section className="xl:col-span-3 bg-white border border-sky-200 rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h2 className="text-sm font-bold text-blue-950">สถิติรับแจ้งและสั่งการ 1669</h2>
                <PhoneCall className="w-4 h-4 text-emerald-700 shrink-0" />
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-emerald-800 leading-none">
                    {analytics.callStatTotal.toLocaleString('th-TH')}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">รายการรวม 15 หมวด</p>
                </div>
                <div className="text-right space-y-1 text-xs font-mono tabular-nums">
                  <div className="text-slate-700">
                    สาย 1669 <strong className="text-slate-900">{analytics.grand.call1669}</strong>
                  </div>
                  <div className="text-slate-700">
                    Case รายงาน{' '}
                    <strong className="text-slate-900">{analytics.grand.totalCaseReports}</strong>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 tabular-nums">
                เหตุพิเศษ {analytics.specialIncidentsTotal} · ก่อกวน/แจ้งซ้ำ{' '}
                {analytics.noiseCallsTotal}
              </p>
            </section>
          </div>

          {/* ROW 2: Daily Dispatch Chart (7 cols) + Unit Breakdown & Composition (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <section className="lg:col-span-7 bg-white border border-sky-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-blue-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-300" />
                  แนวโน้มการออกเหตุรายวัน (29 ธ.ค. 2569 – 4 ม.ค. 2570)
                </h2>
                <div className="flex items-center gap-3 text-xs text-sky-100">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-red-500 inline-block" />
                    อ.เมือง (T)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-blue-500 inline-block" />
                    อ.เมือง (N)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-sky-400 inline-block" />
                    รพช.
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 min-h-[270px]">
                <ResponsiveContainer width="100%" height={255}>
                  <BarChart
                    data={analytics.dailySeries}
                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="dateLabel"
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
                    <Bar
                      dataKey="mueangTraumaOut"
                      name="อ.เมือง Trauma (T)"
                      fill="#EF4444"
                      radius={[3, 3, 0, 0]}
                      maxBarSize={20}
                    />
                    <Bar
                      dataKey="mueangNonTraumaOut"
                      name="อ.เมือง Non-Trauma (N)"
                      fill="#2563EB"
                      radius={[3, 3, 0, 0]}
                      maxBarSize={20}
                    />
                    <Bar
                      dataKey="communityTotal"
                      name="เครือข่าย รพช."
                      fill="#38BDF8"
                      radius={[3, 3, 0, 0]}
                      maxBarSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Right: Unit Breakdown + Donut Comparison */}
            <section className="lg:col-span-5 bg-white border border-sky-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-blue-800 text-white px-4 py-2.5 flex items-center justify-between">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-sky-200" />
                  สัดส่วนการออกเหตุตามระดับหน่วยบริการ
                </h2>
                <span className="text-xs font-mono tabular-nums text-sky-100">
                  รวม {analytics.unitsGrandTotal} ครั้ง
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  {analytics.unitLevels.map((unit) => {
                    const pct =
                      analytics.unitsGrandTotal > 0
                        ? (unit.totalOut / analytics.unitsGrandTotal) * 100
                        : 0;
                    const barW =
                      unit.totalOut > 0 ? Math.max((unit.totalOut / maxUnitOut) * 100, 3) : 0;
                    return (
                      <div key={unit.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">
                            {unit.label}
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {unit.totalOut.toLocaleString('th-TH')} ครั้ง ({pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-xs overflow-hidden">
                          <div
                            className={`h-full rounded-xs transition-all duration-200 ${
                              unit.zone === 'อ.เมือง' ? 'bg-blue-700' : 'bg-sky-500'
                            }`}
                            style={{ width: `${barW}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mini Donuts: T vs N and เมือง vs รพช. */}
                <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.traumaVsNonTraumaPie}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={18}
                            outerRadius={30}
                            strokeWidth={2}
                            stroke="#FFFFFF"
                          >
                            {analytics.traumaVsNonTraumaPie.map((entry, idx) => (
                              <Cell
                                key={entry.name}
                                fill={entry.empty ? '#E2E8F0' : TN_COLORS[idx % TN_COLORS.length]}
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-xs space-y-0.5 tabular-nums">
                      <div className="font-bold text-slate-800">สัดส่วน T / N (อ.เมือง)</div>
                      <div className="text-red-700 font-medium">
                        Trauma: {analytics.mueangTotals.traumaOut} (
                        {pctText(
                          analytics.mueangTotals.traumaOut,
                          analytics.mueangTotals.outTotal,
                        )}
                        )
                      </div>
                      <div className="text-sky-700 font-medium">
                        Non-Trauma: {analytics.mueangTotals.nonTraumaOut} (
                        {pctText(
                          analytics.mueangTotals.nonTraumaOut,
                          analytics.mueangTotals.outTotal,
                        )}
                        )
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.areaSharePie}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={18}
                            outerRadius={30}
                            strokeWidth={2}
                            stroke="#FFFFFF"
                          >
                            {analytics.areaSharePie.map((entry, idx) => (
                              <Cell
                                key={entry.name}
                                fill={
                                  entry.empty ? '#E2E8F0' : AREA_COLORS[idx % AREA_COLORS.length]
                                }
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-xs space-y-0.5 tabular-nums">
                      <div className="font-bold text-slate-800">พื้นที่รับผิดชอบ</div>
                      <div className="text-blue-800 font-medium">
                        อ.เมือง: {analytics.mueangTotals.outTotal} (
                        {pctText(analytics.mueangTotals.outTotal, analytics.unitsGrandTotal)})
                      </div>
                      <div className="text-sky-700 font-medium">
                        รพช.: {analytics.communityTotals.total} (
                        {pctText(analytics.communityTotals.total, analytics.unitsGrandTotal)})
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ROW 3: Shift Breakdown + อ.เมือง Detailed Matrix + Special Incidents & Summarizers */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Shift Breakdown + อ.เมือง Detailed Matrix */}
            <section className="lg:col-span-6 bg-white border border-sky-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-slate-800 text-white px-4 py-2.5 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-300" />
                  เปรียบเทียบตามเวร (ช / ด / บ) และรายละเอียดเขตอำเภอเมือง
                </h2>
              </div>

              <div className="p-4 space-y-5 flex-1">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 text-left font-semibold">เวรปฏิบัติการ</th>
                        <th className="py-2 text-right font-semibold">บันทึกแล้ว</th>
                        <th className="py-2 text-right font-semibold">ออกเหตุรวม</th>
                        <th className="py-2 text-right font-semibold">Admit อ.เมือง</th>
                        <th className="py-2 text-right font-semibold">สาย 1669</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {analytics.shiftSeries.map((sh) => (
                        <tr key={sh.code} className="hover:bg-slate-50/70">
                          <td className="py-2 font-sans">
                            <span className="font-semibold text-slate-900">{sh.fullLabel}</span>
                            <span className="text-slate-500 text-[11px] ml-2">{sh.hours}</span>
                          </td>
                          <td className="py-2 text-right text-slate-600">{sh.recordedDays} / 7</td>
                          <td className="py-2 text-right font-bold text-blue-900">
                            {sh.unitsTotal.toLocaleString('th-TH')}
                          </td>
                          <td className="py-2 text-right text-slate-800">
                            {sh.mueangAdmitTotal.toLocaleString('th-TH')}
                          </td>
                          <td className="py-2 text-right font-semibold text-emerald-700">
                            {sh.call1669.toLocaleString('th-TH')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-3 border-t border-slate-200">
                  <h3 className="text-xs font-bold text-blue-950 mb-2">
                    รายละเอียดหน่วยบริการเขตอำเภอเมือง (ออกเหตุ / Admit)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5 text-left font-semibold">หน่วยบริการ</th>
                          <th className="py-1.5 text-right font-semibold">T ออก</th>
                          <th className="py-1.5 text-right font-semibold">T Admit</th>
                          <th className="py-1.5 text-right font-semibold">N ออก</th>
                          <th className="py-1.5 text-right font-semibold">N Admit</th>
                          <th className="py-1.5 text-right font-semibold">รวมออก</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {analytics.mueangUnits.map((u) => (
                          <tr key={u.key}>
                            <td className="py-2 font-sans font-semibold text-slate-800">
                              {u.label}
                            </td>
                            <td className="py-2 text-right text-slate-700">{u.traumaOut}</td>
                            <td className="py-2 text-right text-slate-600">{u.traumaAdmit}</td>
                            <td className="py-2 text-right text-slate-700">{u.nonTraumaOut}</td>
                            <td className="py-2 text-right text-slate-600">{u.nonTraumaAdmit}</td>
                            <td className="py-2 text-right font-bold text-blue-950">
                              {u.totalOut}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>

            {/* 1669 Call Reception & Coordination */}
            <section className="lg:col-span-6 bg-white border border-emerald-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-emerald-700 text-white px-4 py-2.5 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-emerald-100" />
                  สถิติรับแจ้งเหตุ – ประสานงานสั่งการศูนย์ 1669
                </h2>
                <span className="text-xs font-mono tabular-nums text-emerald-100">
                  รวม {analytics.callStatTotal.toLocaleString('th-TH')} รายการ
                </span>
              </div>

              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-slate-800 pb-1 border-b border-slate-100">
                    ช่องทางรับแจ้งเหตุ & รายงานเคส
                  </h3>
                  <div className="space-y-2">
                    {receiveItems.map((item) => {
                      const barW =
                        item.count > 0 ? Math.max((item.count / maxCallStat) * 100, 3) : 0;
                      return (
                        <div key={item.key} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-slate-700 truncate">{item.label}</span>
                            <span className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                              {item.count.toLocaleString('th-TH')}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-emerald-50 rounded-xs overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-xs"
                              style={{ width: `${barW}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-800 pb-1 border-b border-slate-100">
                      การประสานงานและสั่งการ
                    </h3>
                    <div className="space-y-2">
                      {coordItems.map((item) => {
                        const barW =
                          item.count > 0 ? Math.max((item.count / maxCallStat) * 100, 3) : 0;
                        return (
                          <div key={item.key} className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-slate-700 truncate">{item.label}</span>
                              <span className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                                {item.count.toLocaleString('th-TH')}
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-sky-50 rounded-xs overflow-hidden">
                              <div
                                className="h-full bg-sky-600 rounded-xs"
                                style={{ width: `${barW}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 space-y-2">
                    <h3 className="text-xs font-bold text-red-800 flex items-center gap-1.5">
                      <Siren className="w-3.5 h-3.5" />
                      เหตุสาธารณภัยพิเศษ & คุณภาพสาย 1669
                    </h3>
                    <div className="space-y-1.5 text-xs">
                      {specialItems.map((item) => (
                        <div key={item.key} className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-800 font-medium">
                            <Flame className="w-3.5 h-3.5 text-red-600 shrink-0" />
                            {item.label}
                          </span>
                          <span
                            className={`font-mono tabular-nums font-bold ${
                              item.count > 0 ? 'text-red-700' : 'text-slate-700'
                            }`}
                          >
                            {item.count.toLocaleString('th-TH')} เหตุ
                          </span>
                        </div>
                      ))}
                      {qualityItems.map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center justify-between text-slate-600"
                        >
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            {item.label}
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-slate-800">
                            {item.count.toLocaleString('th-TH')} สาย
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ROW 4: Shift Recording Coverage Matrix & Summarizer Roster */}
          <section className="bg-white border border-sky-200 rounded-xl p-4 no-print">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-blue-950 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-700" />
                  สถานะการบันทึกข้อมูลรายวันและรายเวร (คลิกที่ช่องเพื่อบันทึกหรือแก้ไข)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  บันทึกแล้ว {analytics.recordedShiftsCount} จาก {analytics.totalPossibleShifts} เวร ·{' '}
                  {analytics.summarizerStats.length > 0
                    ? `ผู้สรุป: ${analytics.summarizerStats
                        .map((s) => `${s.name} (${s.count})`)
                        .join(' · ')}`
                    : 'ยังไม่ได้ระบุรายชื่อผู้สรุป'}
                </p>
              </div>
              <button
                type="button"
                onClick={onSwitchToTable}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap self-start sm:self-center cursor-pointer"
              >
                ดูตารางสรุปฉบับเต็ม (30 รายการ)
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-3">
              {ER_CAMPAIGN_DAYS.map((day, idx) => {
                const dayMetric = analytics.dailySeries[idx];
                return (
                  <div
                    key={day.dateCode}
                    className="border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">{day.form2Label}</span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500">
                        ออก {dayMetric.unitsTotal}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {EMS_PAPER_SHIFTS.map((shift) => {
                        const hasData = dispatchMap.has(getShiftId(day.dateCode, shift.code));
                        return (
                          <button
                            key={shift.code}
                            type="button"
                            onClick={() => onEditShift(day.day, shift.code)}
                            title={`บันทึก/แก้ไข ${day.shortLabel} เวร ${shift.shortLabel}`}
                            className={`py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                              hasData
                                ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50 hover:border-blue-300'
                            }`}
                          >
                            {shift.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="bg-blue-950 text-white px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Phone className="w-3.5 h-3.5 text-sky-300" />
              โรงพยาบาลบุรีรัมย์ โทร. 044-615-001 ต่อ 4112
            </span>
            <span className="text-sky-300/70 hidden sm:inline">·</span>
            <span className="text-sky-100">ศูนย์รับแจ้งเหตุและสั่งการ 1669 บุรีรัมย์</span>
          </div>
          <div className="text-sky-200 tabular-nums">ข้อมูล ณ วันที่ {updatedTimestamp}</div>
        </footer>
      </div>

      {/* Off-screen fixed-proportion 1-page A4 Infographic render target */}
      {exportingPdf && (
        <div
          className="fixed left-[-12000px] top-0 pointer-events-none no-print"
          aria-hidden="true"
        >
          <EmsDispatchA4Poster
            ref={posterRef}
            orientation={pdfOrientation}
            updatedTimestamp={updatedTimestamp}
            analytics={analytics}
          />
        </div>
      )}
    </div>
  );
}
