import { forwardRef } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import {
  Activity,
  Ambulance,
  Clock,
  Flame,
  HeartPulse,
  Phone,
  PhoneCall,
  Radio,
  Siren,
} from 'lucide-react';
import { HOSPITAL_LOGO_URL } from '../lib/assets';
import { EmsDispatchAnalytics } from '../lib/emsDispatchStats';
import { PdfOrientation } from '../lib/exportDashboardPdf';

interface EmsDispatchA4PosterProps {
  orientation: PdfOrientation;
  updatedTimestamp: string;
  analytics: EmsDispatchAnalytics;
}

const AREA_COLORS = ['#1D4ED8', '#0EA5E9'];
const TN_COLORS = ['#DC2626', '#0284C7'];

function pctText(part: number, whole: number): string {
  if (whole <= 0) return '0.0%';
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export const EmsDispatchA4Poster = forwardRef<HTMLDivElement, EmsDispatchA4PosterProps>(
  function EmsDispatchA4Poster({ orientation, updatedTimestamp, analytics }, ref) {
    const isLandscape = orientation === 'landscape';
    const posterWidth = isLandscape ? 1600 : 1120;
    const barChartWidth = isLandscape ? 880 : 610;
    const barChartHeight = isLandscape ? 175 : 210;

    const maxUnitOut = Math.max(1, ...analytics.unitLevels.map((u) => u.totalOut));
    const maxCallStat = Math.max(1, ...analytics.callStatItems.map((c) => c.count));

    const receiveItems = analytics.callStatItems.filter((item) => item.category === 'receive');
    const coordItems = analytics.callStatItems.filter((item) => item.category === 'coordinate');
    const specialAndQualityItems = analytics.callStatItems.filter(
      (item) => item.category === 'special' || item.category === 'quality',
    );

    return (
      <div
        ref={ref}
        style={{ width: `${posterWidth}px` }}
        className="bg-sky-50 border border-sky-200 rounded-xl overflow-hidden text-slate-900 font-sans"
      >
        {/* Hero Banner */}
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
                <Radio className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>ศูนย์รับแจ้งเหตุและสั่งการ 1669 · เทศกาลปีใหม่ 2570</span>
              </div>
              <h2
                className={`font-extrabold tracking-tight leading-tight ${
                  isLandscape ? 'text-xl' : 'text-[22px]'
                }`}
              >
                สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ{' '}
                <span className="text-amber-300">โรงพยาบาลบุรีรัมย์</span>
              </h2>
              <p className="text-xs text-sky-100 tabular-nums mt-0.5">
                ระหว่างวันที่ 29 ธันวาคม 2569 – 4 มกราคม 2570 · บันทึกแล้ว{' '}
                {analytics.recordedShiftsCount}/{analytics.totalPossibleShifts} เวร (ช / ด / บ)
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              EMS & 1669 Dispatch Infographic
            </p>
            <p className="text-xs text-sky-100 tabular-nums mt-0.5">ข้อมูล ณ {updatedTimestamp}</p>
          </div>
        </div>

        {/* Body */}
        <div className={isLandscape ? 'p-3 space-y-2.5' : 'p-4 space-y-3.5'}>
          {/* ROW 1: 4 Summary KPI Cards */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2.5' : 'gap-3'}`}>
            {/* KPI 1: รวมออกเหตุทั้งหมด */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-blue-950 pb-1.5 border-b border-slate-100 flex items-center justify-between">
                <span>รวมออกเหตุปฏิบัติการทั้งหมด</span>
                <Ambulance className="w-3.5 h-3.5 text-blue-700" />
              </h3>
              <div className="py-2 flex items-baseline justify-between gap-2">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-blue-900 leading-none">
                    {analytics.unitsGrandTotal.toLocaleString('th-TH')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">ครั้ง (อ.เมือง + รพช.)</p>
                </div>
                <div className="text-right text-[11px] space-y-0.5 font-mono tabular-nums">
                  <div className="text-blue-800 font-semibold">
                    อ.เมือง {analytics.mueangTotals.outTotal.toLocaleString('th-TH')}
                  </div>
                  <div className="text-sky-700 font-semibold">
                    รพช. {analytics.communityTotals.total.toLocaleString('th-TH')}
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                อ.เมือง {pctText(analytics.mueangTotals.outTotal, analytics.unitsGrandTotal)} · รพช.{' '}
                {pctText(analytics.communityTotals.total, analytics.unitsGrandTotal)}
              </p>
            </section>

            {/* KPI 2: อ.เมือง Trauma / Non-Trauma & Admit */}
            <section className="col-span-4 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-blue-950 pb-1.5 border-b border-slate-100 flex items-center justify-between">
                <span>ออกเหตุเขตอำเภอเมือง (T / N)</span>
                <span className="font-mono tabular-nums text-[11px] text-slate-600">
                  Admit รวม {analytics.mueangTotals.admitTotal} ราย (
                  {analytics.mueangTotals.admitRatePct.toFixed(1)}%)
                </span>
              </h3>
              <div className="grid grid-cols-2 divide-x divide-slate-200 py-1.5">
                <div className="pr-2.5">
                  <div className="text-[11px] font-semibold text-red-700">Trauma (T)</div>
                  <div className="flex items-baseline justify-between mt-0.5">
                    <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900">
                      {analytics.mueangTotals.traumaOut.toLocaleString('th-TH')}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-600">
                      Admit {analytics.mueangTotals.traumaAdmit.toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>
                <div className="pl-2.5">
                  <div className="text-[11px] font-semibold text-sky-700">Non-Trauma (N)</div>
                  <div className="flex items-baseline justify-between mt-0.5">
                    <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900">
                      {analytics.mueangTotals.nonTraumaOut.toLocaleString('th-TH')}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-600">
                      Admit {analytics.mueangTotals.nonTraumaAdmit.toLocaleString('th-TH')}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                รวม อ.เมือง ออก {analytics.mueangTotals.outTotal} ครั้ง · Admit{' '}
                {analytics.mueangTotals.admitTotal} ราย
              </p>
            </section>

            {/* KPI 3: เครือข่าย รพช. */}
            <section className="col-span-2 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-blue-950 pb-1.5 border-b border-slate-100">
                เครือข่าย รพช.
              </h3>
              <div className="py-1 flex items-center justify-between gap-2">
                <div className="text-3xl font-extrabold font-mono tabular-nums text-sky-800">
                  {analytics.communityTotals.total.toLocaleString('th-TH')}
                </div>
                <div className="space-y-0.5 text-[11px] font-mono tabular-nums text-right">
                  <div>
                    ALS <strong className="text-slate-900">{analytics.communityTotals.als}</strong>
                  </div>
                  <div>
                    BLS <strong className="text-slate-900">{analytics.communityTotals.bls}</strong>
                  </div>
                  <div>
                    FR <strong className="text-slate-900">{analytics.communityTotals.fr}</strong>
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                สัดส่วน {pctText(analytics.communityTotals.total, analytics.unitsGrandTotal)}
              </p>
            </section>

            {/* KPI 4: ศูนย์สั่งการ 1669 */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-blue-950 pb-1.5 border-b border-slate-100 flex items-center justify-between">
                <span>สถิติรับแจ้งและสั่งการ 1669</span>
                <PhoneCall className="w-3.5 h-3.5 text-emerald-700" />
              </h3>
              <div className="py-1.5 flex items-baseline justify-between gap-2">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-emerald-800 leading-none">
                    {analytics.callStatTotal.toLocaleString('th-TH')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">รายการรวม 15 หมวด</p>
                </div>
                <div className="text-right text-[11px] font-mono tabular-nums space-y-0.5">
                  <div>
                    สาย 1669 <strong>{analytics.grand.call1669}</strong>
                  </div>
                  <div>
                    Case รายงาน <strong>{analytics.grand.totalCaseReports}</strong>
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                เหตุพิเศษ {analytics.specialIncidentsTotal} · ก่อกวน/ซ้ำ {analytics.noiseCallsTotal}
              </p>
            </section>
          </div>

          {/* ROW 2: Daily Chart + Unit Share & Pies */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2.5' : 'gap-3'}`}>
            <section className="col-span-7 bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-blue-900 text-white px-3.5 py-1.5 flex items-center justify-between">
                <h3 className="text-xs font-bold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-300" />
                  แนวโน้มการออกเหตุรายวัน (อ.เมือง T / N และเครือข่าย รพช.)
                </h3>
                <div className="flex items-center gap-3 text-[11px] text-sky-100">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-red-500 inline-block" />
                    อ.เมือง (T)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-blue-500 inline-block" />
                    อ.เมือง (N)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-sky-400 inline-block" />
                    รพช.
                  </span>
                </div>
              </div>
              <div className="px-2.5 py-2 flex items-center justify-center flex-1">
                <BarChart
                  width={barChartWidth}
                  height={barChartHeight}
                  data={analytics.dailySeries}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="dateLabel"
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
                    dataKey="mueangTraumaOut"
                    fill="#EF4444"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="mueangNonTraumaOut"
                    fill="#2563EB"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="communityTotal"
                    fill="#38BDF8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                </BarChart>
              </div>
            </section>

            <section className="col-span-5 bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-blue-800 text-white px-3.5 py-1.5 flex items-center justify-between">
                <h3 className="text-xs font-bold flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-sky-200" />
                  สัดส่วนการออกเหตุตามระดับหน่วยบริการ
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-sky-100">
                  รวม {analytics.unitsGrandTotal} ครั้ง
                </span>
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div className="space-y-1.5">
                  {analytics.unitLevels.map((unit) => {
                    const pct =
                      analytics.unitsGrandTotal > 0
                        ? (unit.totalOut / analytics.unitsGrandTotal) * 100
                        : 0;
                    const barW = unit.totalOut > 0 ? Math.max((unit.totalOut / maxUnitOut) * 100, 4) : 0;
                    return (
                      <div key={unit.key} className="space-y-0.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-slate-800">{unit.label}</span>
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {unit.totalOut} ครั้ง ({pct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-xs overflow-hidden">
                          <div
                            className={`h-full rounded-xs ${
                              unit.zone === 'อ.เมือง' ? 'bg-blue-700' : 'bg-sky-500'
                            }`}
                            style={{ width: `${barW}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3 items-center">
                  <div className="flex items-center gap-2">
                    <PieChart width={64} height={64}>
                      <Pie
                        data={analytics.traumaVsNonTraumaPie}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={16}
                        outerRadius={28}
                        strokeWidth={1.5}
                        stroke="#FFFFFF"
                        isAnimationActive={false}
                      >
                        {analytics.traumaVsNonTraumaPie.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={entry.empty ? '#E2E8F0' : TN_COLORS[idx % TN_COLORS.length]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                    <div className="text-[10.5px] space-y-0.5 tabular-nums">
                      <div className="font-bold text-slate-800">อ.เมือง T vs N</div>
                      <div className="text-red-700 font-medium">
                        T: {analytics.mueangTotals.traumaOut} (
                        {pctText(analytics.mueangTotals.traumaOut, analytics.mueangTotals.outTotal)})
                      </div>
                      <div className="text-sky-700 font-medium">
                        N: {analytics.mueangTotals.nonTraumaOut} (
                        {pctText(
                          analytics.mueangTotals.nonTraumaOut,
                          analytics.mueangTotals.outTotal,
                        )}
                        )
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <PieChart width={64} height={64}>
                      <Pie
                        data={analytics.areaSharePie}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={16}
                        outerRadius={28}
                        strokeWidth={1.5}
                        stroke="#FFFFFF"
                        isAnimationActive={false}
                      >
                        {analytics.areaSharePie.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={entry.empty ? '#E2E8F0' : AREA_COLORS[idx % AREA_COLORS.length]}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                    <div className="text-[10.5px] space-y-0.5 tabular-nums">
                      <div className="font-bold text-slate-800">อ.เมือง vs รพช.</div>
                      <div className="text-blue-800 font-medium">
                        เมือง: {analytics.mueangTotals.outTotal}
                      </div>
                      <div className="text-sky-700 font-medium">
                        รพช.: {analytics.communityTotals.total}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ROW 3: Shift Comparison + Reception/Coordination Breakdown + Special Events */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2.5' : 'gap-3'}`}>
            {/* Shift Breakdown + อ.เมือง Detail */}
            <section className="col-span-5 bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-slate-800 text-white px-3.5 py-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <h3 className="text-xs font-bold">เปรียบเทียบภาระงานรายเวร (ช / ด / บ) & อ.เมือง</h3>
              </div>
              <div className="p-3 space-y-2.5 flex-1">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-1 text-left font-semibold">เวรปฏิบัติการ</th>
                      <th className="py-1 text-right font-semibold">บันทึก</th>
                      <th className="py-1 text-right font-semibold">ออกเหตุรวม</th>
                      <th className="py-1 text-right font-semibold">Admit</th>
                      <th className="py-1 text-right font-semibold">สาย 1669</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {analytics.shiftSeries.map((sh) => (
                      <tr key={sh.code}>
                        <td className="py-1.5 font-sans font-semibold text-slate-800">
                          {sh.fullLabel}
                        </td>
                        <td className="py-1.5 text-right text-slate-600">{sh.recordedDays}/7</td>
                        <td className="py-1.5 text-right font-bold text-blue-900">
                          {sh.unitsTotal}
                        </td>
                        <td className="py-1.5 text-right text-slate-800">{sh.mueangAdmitTotal}</td>
                        <td className="py-1.5 text-right text-emerald-700 font-semibold">
                          {sh.call1669}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-[11px] font-bold text-slate-800 mb-1">
                    แยกหน่วยบริการ อ.เมือง (T = Trauma · N = Non-Trauma)
                  </div>
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-1 text-left font-semibold">หน่วย</th>
                        <th className="py-1 text-right font-semibold">T ออก/Admit</th>
                        <th className="py-1 text-right font-semibold">N ออก/Admit</th>
                        <th className="py-1 text-right font-semibold">รวมออก</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {analytics.mueangUnits.map((u) => (
                        <tr key={u.key}>
                          <td className="py-1 font-sans font-medium text-slate-800">{u.label}</td>
                          <td className="py-1 text-right text-slate-700">
                            {u.traumaOut} / {u.traumaAdmit}
                          </td>
                          <td className="py-1 text-right text-slate-700">
                            {u.nonTraumaOut} / {u.nonTraumaAdmit}
                          </td>
                          <td className="py-1 text-right font-bold text-slate-900">{u.totalOut}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* 1669 Reception & Coordination Stats */}
            <section className="col-span-4 bg-white border border-emerald-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-emerald-700 text-white px-3.5 py-1.5 flex items-center justify-between">
                <h3 className="text-xs font-bold flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-100" />
                  สถิติรับแจ้งเหตุ & ประสานสั่งการ
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-emerald-100">
                  10 หมวดหลัก
                </span>
              </div>
              <div className="p-3 space-y-1.5 flex-1">
                {[...receiveItems, ...coordItems].map((item) => {
                  const barW = item.count > 0 ? Math.max((item.count / maxCallStat) * 100, 3) : 0;
                  return (
                    <div key={item.key} className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="text-slate-700 truncate">{item.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                          {item.count.toLocaleString('th-TH')}
                        </span>
                      </div>
                      <div className="h-1 w-full bg-emerald-50 rounded-xs overflow-hidden">
                        <div
                          className={`h-full rounded-xs ${
                            item.category === 'receive' ? 'bg-emerald-600' : 'bg-sky-600'
                          }`}
                          style={{ width: `${barW}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Special Incidents + Call Quality + Summarizers */}
            <section className="col-span-3 bg-white border border-red-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-red-700 text-white px-3.5 py-1.5 flex items-center gap-1.5">
                <Siren className="w-3.5 h-3.5 text-amber-200" />
                <h3 className="text-xs font-bold">เหตุพิเศษ & คุณภาพสาย 1669</h3>
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2 text-xs">
                <div className="space-y-1.5">
                  {specialAndQualityItems.map((item) => {
                    const isSpecial = item.category === 'special';
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 last:border-0"
                      >
                        <span className="flex items-center gap-1.5 text-slate-800 font-medium">
                          {isSpecial ? (
                            <Flame className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          ) : (
                            <Phone className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          )}
                          {item.label}
                        </span>
                        <span
                          className={`font-mono tabular-nums font-extrabold text-sm ${
                            isSpecial && item.count > 0 ? 'text-red-700' : 'text-slate-900'
                          }`}
                        >
                          {item.count.toLocaleString('th-TH')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-[11px] font-bold text-slate-800 mb-1">
                    ผู้สรุปข้อมูลประจำเวร ({analytics.summarizerStats.length} ท่าน)
                  </div>
                  <p className="text-[10.5px] text-slate-600 leading-relaxed">
                    {analytics.summarizerStats.length > 0
                      ? analytics.summarizerStats
                          .slice(0, 6)
                          .map((s) => `${s.name} (${s.count} เวร)`)
                          .join(' · ')
                      : 'ยังไม่ได้ระบุรายชื่อผู้สรุปประจำเวร'}
                  </p>
                </div>
              </div>
            </section>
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
            <span className="text-sky-100">ศูนย์รับแจ้งเหตุและสั่งการ 1669 บุรีรัมย์</span>
          </div>
          <div className="text-sky-200 tabular-nums">ข้อมูล ณ วันที่ {updatedTimestamp}</div>
        </footer>
      </div>
    );
  },
);
