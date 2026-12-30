import { forwardRef } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import {
  Activity,
  AlertOctagon,
  Ambulance,
  Clock,
  Flame,
  HeartPulse,
  Phone,
  PhoneCall,
  Radio,
  Siren,
  Stethoscope,
} from 'lucide-react';
import { HOSPITAL_LOGO_URL } from '../lib/assets';
import { EdCombinedAnalytics } from '../lib/edCombinedStats';
import { PdfOrientation } from '../lib/exportDashboardPdf';

interface EdCombinedA4PosterProps {
  orientation: PdfOrientation;
  updatedTimestamp: string;
  analytics: EdCombinedAnalytics;
}

const ER_ORIGIN_COLORS = ['#1D4ED8', '#F59E0B'];
const EMS_AREA_COLORS = ['#0EA5E9', '#0369A1'];

function pctText(part: number, whole: number): string {
  if (whole <= 0) return '0.0%';
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export const EdCombinedA4Poster = forwardRef<HTMLDivElement, EdCombinedA4PosterProps>(
  function EdCombinedA4Poster({ orientation, updatedTimestamp, analytics }, ref) {
    const isLandscape = orientation === 'landscape';
    const posterWidth = isLandscape ? 1600 : 1120;
    const barChartWidth = isLandscape ? 880 : 610;
    const barChartHeight = isLandscape ? 175 : 210;

    const erOriginPie =
      analytics.er.mueangTotal + analytics.er.referTotal === 0
        ? [{ name: 'ยังไม่มีข้อมูล', value: 1, empty: true }]
        : [
            { name: 'อ.เมือง', value: analytics.er.mueangTotal, empty: false },
            { name: 'Refer รพช.', value: analytics.er.referTotal, empty: false },
          ].filter((d) => d.value > 0);

    const emsAreaPie = analytics.ems.areaSharePie;

    return (
      <div
        ref={ref}
        style={{ width: `${posterWidth}px` }}
        className="bg-sky-50 border border-sky-200 rounded-xl overflow-hidden text-slate-900 font-sans"
      >
        {/* Bilingual Official Banner */}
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
              <div className="flex items-center gap-1.5 text-amber-300 text-xs font-semibold tracking-wider uppercase">
                <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                <span>EMERGENCY DEPARTMENT BURIRAM HOSPITAL</span>
              </div>
              <h2
                className={`font-extrabold tracking-tight leading-tight ${
                  isLandscape ? 'text-xl' : 'text-[22px]'
                }`}
              >
                เวชศาสตร์ฉุกเฉิน โรงพยาบาลบุรีรัมย์{' '}
                <span className="text-sky-200 font-semibold text-base">
                  · ศูนย์รายงานข้อมูลเทศกาลปีใหม่ 2570
                </span>
              </h2>
              <p className="text-xs text-sky-100 tabular-nums mt-0.5">
                ระหว่างวันที่ 29 ธันวาคม 2569 – 4 มกราคม 2570 · บันทึกเวร ER{' '}
                {analytics.er.recordedShiftsCount}/{analytics.er.totalPossibleShifts} เวร · เวร 1669{' '}
                {analytics.ems.recordedShiftsCount}/{analytics.ems.totalPossibleShifts} เวร
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Combined ED & 1669 Summary
            </p>
            <p className="text-xs text-sky-100 tabular-nums mt-0.5">ข้อมูล ณ {updatedTimestamp}</p>
          </div>
        </div>

        {/* Body */}
        <div className={isLandscape ? 'p-3 space-y-2.5' : 'p-4 space-y-3.5'}>
          {/* ROW 1: 4 Unified Executive KPI Cards */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2.5' : 'gap-3'}`}>
            {/* Card 1: ER Traffic Patients */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h3 className="text-xs font-bold text-blue-950">ผู้ป่วยอุบัติเหตุจราจร (ER)</h3>
                <HeartPulse className="w-3.5 h-3.5 text-blue-700" />
              </div>
              <div className="py-2 flex items-baseline justify-between gap-2">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-blue-900 leading-none">
                    {analytics.er.totalPatients.toLocaleString('th-TH')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">ราย (สะสม 7 วัน)</p>
                </div>
                <div className="text-right text-[11px] font-mono tabular-nums space-y-0.5">
                  <div className="text-blue-800 font-semibold">ชาย {analytics.er.injuredMale}</div>
                  <div className="text-pink-700 font-semibold">หญิง {analytics.er.injuredFemale}</div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                อ.เมือง {analytics.er.mueangTotal} · Refer {analytics.er.referTotal} · ปี 69:{' '}
                {analytics.er.ny2569TotalPatients} ราย
              </p>
            </section>

            {/* Card 2: ER Outcomes & Risk */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h3 className="text-xs font-bold text-blue-950">ผลลัพธ์การรักษา & ความเสี่ยง ER</h3>
                <span className="text-[10.5px] font-mono tabular-nums text-slate-600">
                  Admit {analytics.er.admitRatePct.toFixed(1)}%
                </span>
              </div>
              <div className="grid grid-cols-3 divide-x divide-slate-200 py-1.5 text-center font-mono tabular-nums">
                <div>
                  <div className="text-[10px] font-sans text-slate-500">D/C</div>
                  <div className="text-xl font-extrabold text-emerald-700">
                    {analytics.er.totalDc}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-sans text-slate-500">Admit</div>
                  <div className="text-xl font-extrabold text-blue-800">
                    {analytics.er.totalAdmit}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-sans text-slate-500">DEAD</div>
                  <div className="text-xl font-extrabold text-red-700">
                    {analytics.er.totalDead}
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                Critical {analytics.er.criticalCount} · ดื่ม {analytics.er.alcoholYes} · ไม่สวมอุปกรณ์{' '}
                {analytics.er.measureNone}
              </p>
            </section>

            {/* Card 3: EMS Pre-hospital Dispatches */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h3 className="text-xs font-bold text-blue-950">ออกเหตุการแพทย์ฉุกเฉิน (EMS)</h3>
                <Ambulance className="w-3.5 h-3.5 text-sky-700" />
              </div>
              <div className="py-2 flex items-baseline justify-between gap-2">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-sky-800 leading-none">
                    {analytics.ems.unitsGrandTotal.toLocaleString('th-TH')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">ครั้ง (อ.เมือง + รพช.)</p>
                </div>
                <div className="text-right text-[11px] font-mono tabular-nums space-y-0.5">
                  <div className="text-blue-800 font-semibold">
                    อ.เมือง {analytics.ems.mueangTotals.outTotal}
                  </div>
                  <div className="text-sky-700 font-semibold">
                    รพช. {analytics.ems.communityTotals.total}
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                อ.เมือง T {analytics.ems.mueangTotals.traumaOut} / N{' '}
                {analytics.ems.mueangTotals.nonTraumaOut} · Admit {analytics.ems.mueangTotals.admitTotal}
              </p>
            </section>

            {/* Card 4: 1669 Command Center */}
            <section className="col-span-3 bg-white border border-sky-200 rounded-lg p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                <h3 className="text-xs font-bold text-blue-950">ศูนย์รับแจ้งเหตุและสั่งการ 1669</h3>
                <PhoneCall className="w-3.5 h-3.5 text-emerald-700" />
              </div>
              <div className="py-2 flex items-baseline justify-between gap-2">
                <div>
                  <div className="text-4xl font-extrabold font-mono tabular-nums text-emerald-800 leading-none">
                    {analytics.ems.callStatTotal.toLocaleString('th-TH')}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">รายการสั่งการ (15 หมวด)</p>
                </div>
                <div className="text-right text-[11px] font-mono tabular-nums space-y-0.5">
                  <div>
                    สาย 1669 <strong>{analytics.ems.grand.call1669}</strong>
                  </div>
                  <div>
                    Case <strong>{analytics.ems.grand.totalCaseReports}</strong>
                  </div>
                </div>
              </div>
              <p className="text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-100 tabular-nums">
                เหตุพิเศษ {analytics.ems.specialIncidentsTotal} · ก่อกวน/ซ้ำ{' '}
                {analytics.ems.noiseCallsTotal}
              </p>
            </section>
          </div>

          {/* ROW 2: Cross-Department Daily Stream Chart + Origin Composition */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2.5' : 'gap-3'}`}>
            <section className="col-span-7 bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-blue-900 text-white px-3.5 py-1.5 flex items-center justify-between">
                <h3 className="text-xs font-bold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-300" />
                  แนวโน้มภาระงานรายวันรวม: ผู้ป่วย ER · ออกเหตุ EMS · สายแจ้งเหตุ 1669
                </h3>
                <div className="flex items-center gap-3 text-[11px] text-sky-100">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-blue-600 inline-block" />
                    ผู้ป่วย ER
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-sky-400 inline-block" />
                    ออกเหตุ EMS
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-emerald-500 inline-block" />
                    สาย 1669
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
                    dataKey="erPatients"
                    fill="#1D4ED8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="emsUnitsOut"
                    fill="#38BDF8"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="call1669"
                    fill="#10B981"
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
                  <Radio className="w-3.5 h-3.5 text-sky-200" />
                  โครงสร้างผู้ป่วย ER & หน่วยปฏิบัติการ EMS
                </h3>
                <span className="text-[11px] font-mono tabular-nums text-sky-100">
                  รวมกิจกรรม {analytics.totalDepartmentTouchpoints.toLocaleString('th-TH')}
                </span>
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                <div className="grid grid-cols-2 gap-3 pb-2.5 border-b border-slate-100 items-center">
                  <div className="flex items-center gap-2">
                    <PieChart width={68} height={68}>
                      <Pie
                        data={erOriginPie}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={17}
                        outerRadius={30}
                        strokeWidth={1.5}
                        stroke="#FFFFFF"
                        isAnimationActive={false}
                      >
                        {erOriginPie.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={
                              entry.empty
                                ? '#E2E8F0'
                                : ER_ORIGIN_COLORS[idx % ER_ORIGIN_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                    </PieChart>
                    <div className="text-[11px] space-y-0.5 tabular-nums">
                      <div className="font-bold text-slate-800">ผู้ป่วย ER (ที่มา)</div>
                      <div className="text-blue-800 font-medium">
                        อ.เมือง: {analytics.er.mueangTotal} (
                        {pctText(analytics.er.mueangTotal, analytics.er.totalPatients)})
                      </div>
                      <div className="text-amber-700 font-medium">
                        Refer: {analytics.er.referTotal} (
                        {pctText(analytics.er.referTotal, analytics.er.totalPatients)})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <PieChart width={68} height={68}>
                      <Pie
                        data={emsAreaPie}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={17}
                        outerRadius={30}
                        strokeWidth={1.5}
                        stroke="#FFFFFF"
                        isAnimationActive={false}
                      >
                        {emsAreaPie.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={
                              entry.empty
                                ? '#E2E8F0'
                                : EMS_AREA_COLORS[idx % EMS_AREA_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                    </PieChart>
                    <div className="text-[11px] space-y-0.5 tabular-nums">
                      <div className="font-bold text-slate-800">ออกเหตุ EMS</div>
                      <div className="text-sky-700 font-medium">
                        อ.เมือง: {analytics.ems.mueangTotals.outTotal}
                      </div>
                      <div className="text-blue-900 font-medium">
                        รพช.: {analytics.ems.communityTotals.total}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] tabular-nums">
                  {analytics.ems.unitLevels.map((unit) => (
                    <div
                      key={unit.key}
                      className="flex items-center justify-between pb-1 border-b border-slate-100"
                    >
                      <span className="text-slate-700 font-medium">{unit.label}</span>
                      <span className="font-mono font-bold text-slate-900">
                        {unit.totalOut} ครั้ง
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ROW 3: Shift Matrix + 1669 & ED Readiness */}
          <div className={`grid grid-cols-12 ${isLandscape ? 'gap-2.5' : 'gap-3'}`}>
            {/* Combined 3-Shift Table */}
            <section className="col-span-7 bg-white border border-sky-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-slate-800 text-white px-3.5 py-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <h3 className="text-xs font-bold">
                  เปรียบเทียบภาระงานรายเวรรวมทั้งฝ่าย (เวรดึก · เวรเช้า · เวรบ่าย)
                </h3>
              </div>
              <div className="p-3 flex-1">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-1.5 text-left font-semibold">เวรปฏิบัติการ</th>
                      <th className="py-1.5 text-right font-semibold">ผู้ป่วย ER</th>
                      <th className="py-1.5 text-right font-semibold">Admit ER</th>
                      <th className="py-1.5 text-right font-semibold">DEAD ER</th>
                      <th className="py-1.5 text-right font-semibold">ออกเหตุ EMS</th>
                      <th className="py-1.5 text-right font-semibold">Admit EMS</th>
                      <th className="py-1.5 text-right font-semibold">สาย 1669</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {analytics.shiftSeries.map((sh) => (
                      <tr key={sh.code}>
                        <td className="py-2 font-sans font-semibold text-slate-900">
                          {sh.fullLabel}
                          <span className="text-[10px] text-slate-500 ml-1.5 font-normal">
                            {sh.hours}
                          </span>
                        </td>
                        <td className="py-2 text-right font-bold text-blue-900">{sh.erPatients}</td>
                        <td className="py-2 text-right text-slate-700">{sh.erAdmit}</td>
                        <td className="py-2 text-right text-red-700 font-semibold">{sh.erDead}</td>
                        <td className="py-2 text-right font-bold text-sky-800">{sh.emsUnitsOut}</td>
                        <td className="py-2 text-right text-slate-700">{sh.emsMueangAdmit}</td>
                        <td className="py-2 text-right font-semibold text-emerald-700">
                          {sh.call1669}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Special Events + Key Department Summary */}
            <section className="col-span-5 bg-white border border-red-200 rounded-lg overflow-hidden flex flex-col">
              <div className="bg-red-700 text-white px-3.5 py-1.5 flex items-center gap-1.5">
                <Siren className="w-3.5 h-3.5 text-amber-200" />
                <h3 className="text-xs font-bold">จุดเน้นเฝ้าระวัง & เหตุสาธารณภัยพิเศษ</h3>
              </div>
              <div className="p-3 grid grid-cols-2 gap-3 text-[11px] flex-1 items-center">
                <div className="space-y-1.5 pr-2 border-r border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">รถจักรยานยนต์ (MC)</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900">
                      {analytics.er.vehicleMC} ราย
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">ดื่มแล้วขับ (ER)</span>
                    <span className="font-mono tabular-nums font-bold text-red-700">
                      {analytics.er.alcoholYes} ราย
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">ไม่สวมหมวก/เข็มขัด</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900">
                      {analytics.er.measureNone} ราย
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">ทะเบียนรายเคส (+1)</span>
                    <span className="font-mono tabular-nums font-bold text-blue-800">
                      {analytics.er.recordedCasesCount} ราย
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-slate-700">
                      <Flame className="w-3 h-3 text-red-600" />
                      เหตุเพลิงไหม้
                    </span>
                    <span className="font-mono tabular-nums font-bold text-red-700">
                      {analytics.ems.grand.fireIncident} เหตุ
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-slate-700">
                      <Flame className="w-3 h-3 text-red-600" />
                      เหตุจมน้ำ
                    </span>
                    <span className="font-mono tabular-nums font-bold text-red-700">
                      {analytics.ems.grand.drowningIncident} เหตุ
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-slate-700">
                      <Flame className="w-3 h-3 text-red-600" />
                      อุบัติเหตุหมู่
                    </span>
                    <span className="font-mono tabular-nums font-bold text-red-700">
                      {analytics.ems.grand.massCasualtyIncident} เหตุ
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">โทรก่อกวน / ซ้ำ</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900">
                      {analytics.ems.grand.prankCall} / {analytics.ems.grand.duplicateCall}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ROW 4: ข้อมูลผู้เสียชีวิต (Mortality Summary Strip) */}
          <section className="bg-white border border-red-200 rounded-lg px-3.5 py-2 flex items-center justify-between gap-4 text-[11px]">
            <div className="flex items-center gap-2 shrink-0">
              <AlertOctagon className="w-4 h-4 text-red-700 shrink-0" />
              <span className="font-bold text-red-900">ข้อมูลผู้เสียชีวิต:</span>
              <span className="font-mono tabular-nums font-extrabold text-red-700">
                รวม {analytics.er.totalDead} ราย (ช {analytics.er.deadMale} · ญ{' '}
                {analytics.er.deadFemale})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-slate-700 font-mono tabular-nums">
              <span>
                อ.เมือง <strong>{analytics.er.mueangDeadTotal}</strong> (ช{' '}
                {analytics.er.mueangDeadMale} · ญ {analytics.er.mueangDeadFemale})
              </span>
              <span className="text-slate-300">|</span>
              <span>
                Refer รพช. <strong>{analytics.er.referDeadTotal}</strong>
              </span>
              <span className="text-slate-300">|</span>
              <span className="font-sans text-[10.5px] text-slate-600">
                {analytics.er.fatalOutcomeBreakdown
                  .map((item) => `${item.label} ${item.count}`)
                  .join(' · ')}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500">ฐานปี 69: {analytics.er.ny2569TotalDead} ราย</span>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="bg-blue-950 text-white px-5 py-2 flex items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Phone className="w-3 h-3 text-sky-300" />
              กลุ่มงานเวชศาสตร์ฉุกเฉิน โรงพยาบาลบุรีรัมย์ โทร. 044-615-001 ต่อ 4112
            </span>
            <span className="text-sky-300/70">·</span>
            <span className="text-sky-100">Emergency Department, Buriram Hospital</span>
          </div>
          <div className="text-sky-200 tabular-nums">ข้อมูล ณ วันที่ {updatedTimestamp}</div>
        </footer>
      </div>
    );
  },
);
