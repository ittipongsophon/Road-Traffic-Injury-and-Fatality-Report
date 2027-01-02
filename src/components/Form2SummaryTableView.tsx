import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  Info,
  Lock,
  Pencil,
  Plus,
  Printer,
  Save,
  X,
} from 'lucide-react';
import {
  buildForm2DailyRow,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  ErCampaignDay,
  ErShiftReport,
  ErSummaryNote,
  ShiftCode,
} from '../types/erReport';
import { exportForm2ToCsv } from '../lib/erCsvExport';
import { HOSPITAL_LOGO_URL } from '../lib/assets';

interface Form2SummaryTableViewProps {
  shiftMap: Map<string, ErShiftReport>;
  summaryNote: ErSummaryNote | null;
  loading: boolean;
  isSignedIn: boolean;
  onRequestSignIn: () => void;
  onSaveRemarks: (remarks: string) => Promise<void>;
  onEditShift: (day: number, shiftCode: ShiftCode) => void;
  onOpenNewCase: () => void;
}

function displayVal(val: number, showZero = false) {
  if (val === 0 && !showZero) return <span className="text-slate-300">0</span>;
  return val.toLocaleString('th-TH');
}

export function Form2SummaryTableView({
  shiftMap,
  summaryNote,
  loading,
  isSignedIn,
  onRequestSignIn,
  onSaveRemarks,
  onEditShift,
  onOpenNewCase,
}: Form2SummaryTableViewProps) {
  const [remarks, setRemarks] = useState(summaryNote?.remarks || '');
  const [savingRemarks, setSavingRemarks] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [remarksError, setRemarksError] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<ErCampaignDay | null>(null);

  useEffect(() => {
    setRemarks(summaryNote?.remarks || '');
  }, [summaryNote]);

  const dailyRows = useMemo(
    () => ER_CAMPAIGN_DAYS.map((day) => buildForm2DailyRow(day, shiftMap)),
    [shiftMap],
  );

  const totals = useMemo(() => {
    return dailyRows.reduce(
      (acc, r) => ({
        mueangCount: acc.mueangCount + r.mueangCount,
        referCount: acc.referCount + r.referCount,
        injuredTotal: acc.injuredTotal + r.injuredTotal,
        shiftD: acc.shiftD + r.shiftD,
        shiftM: acc.shiftM + r.shiftM,
        shiftA: acc.shiftA + r.shiftA,
        shiftTotal: acc.shiftTotal + r.shiftTotal,
        admit: acc.admit + r.admit,
        dc: acc.dc + r.dc,
        dead: acc.dead + r.dead,
        statusTotal: acc.statusTotal + r.statusTotal,
        vehiclePedestrian: acc.vehiclePedestrian + r.vehiclePedestrian,
        vehicleBicycle: acc.vehicleBicycle + r.vehicleBicycle,
        vehicleMC: acc.vehicleMC + r.vehicleMC,
        vehicleCar: acc.vehicleCar + r.vehicleCar,
        vehiclePickup: acc.vehiclePickup + r.vehiclePickup,
        vehicleOther: acc.vehicleOther + r.vehicleOther,
        vehicleTotal: acc.vehicleTotal + r.vehicleTotal,
      }),
      {
        mueangCount: 0,
        referCount: 0,
        injuredTotal: 0,
        shiftD: 0,
        shiftM: 0,
        shiftA: 0,
        shiftTotal: 0,
        admit: 0,
        dc: 0,
        dead: 0,
        statusTotal: 0,
        vehiclePedestrian: 0,
        vehicleBicycle: 0,
        vehicleMC: 0,
        vehicleCar: 0,
        vehiclePickup: 0,
        vehicleOther: 0,
        vehicleTotal: 0,
      },
    );
  }, [dailyRows]);

  const handleSaveRemarks = async () => {
    setSavingRemarks(true);
    setSavedNotice(false);
    setRemarksError(null);
    try {
      await onSaveRemarks(remarks);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setRemarksError(
        err instanceof Error ? err.message : 'ไม่สามารถบันทึกหมายเหตุได้ กรุณาลองใหม่อีกครั้ง',
      );
    } finally {
      setSavingRemarks(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ตารางที่ 2 · ตารางสรุปยอดรายวัน โรงพยาบาลบุรีรัมย์
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            คำนวณยอดสะสมอัตโนมัติจากตารางที่ 1 — คลิกที่ช่องเวร (ด/ช/บ) หรือวันที่เพื่อลง/แก้ไขข้อมูลได้ทันที
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDay(ER_CAMPAIGN_DAYS[0])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            ลงข้อมูลรายเวร (ด/ช/บ)
          </button>
          <button
            type="button"
            onClick={onOpenNewCase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            บันทึกผู้ป่วย (+1 ราย)
          </button>
          <button
            type="button"
            onClick={() => exportForm2ToCsv(shiftMap, remarks)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            ส่งออก CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์ตาราง (A4)
          </button>
        </div>
      </div>

      {/* Helpful usage banner (screen only) */}
      <div className="flex items-start gap-2.5 px-4 py-3 bg-sky-50 border border-sky-200 rounded-lg text-xs text-sky-900 no-print">
        <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          ช่องตัวเลขในตารางที่ 2 เป็นยอดสรุปรายวันซึ่งคำนวณอัตโนมัติจากข้อมูลรายเวรและทะเบียนรายเคส{' '}
          <strong className="font-semibold">
            หากต้องการกรอกหรือแก้ไขตัวเลข สามารถคลิกที่ช่องเวร ด / ช / บ หรือคลิกที่แถววันที่ในตารางนี้ได้ทันที
          </strong>
        </p>
      </div>

      {/* Official Form 2 Sheet */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0 print:rounded-none">
        <div className="px-6 py-5 border-b border-slate-200 text-center space-y-1.5">
          <img
            src={HOSPITAL_LOGO_URL}
            alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
            className="h-16 sm:h-20 w-auto mx-auto object-contain mb-2"
          />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            ตารางสรุปยอดจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2570
          </h2>
          <p className="text-sm font-medium text-slate-800 tabular-nums">
            ระหว่างวันที่ 29 ธันวาคม 2569 - 4 มกราคม 2570
          </p>
          <p className="text-sm font-semibold text-slate-900">
            งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์
          </p>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1040px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-xs font-semibold text-slate-900">
                  <th
                    rowSpan={2}
                    className="py-2.5 px-3 border-r border-slate-300 text-center whitespace-nowrap min-w-[112px]"
                  >
                    วันที่
                  </th>
                  <th colSpan={3} className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">
                    จำนวนผู้บาดเจ็บ
                  </th>
                  <th colSpan={4} className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">
                    ผู้ป่วยที่รับต่อเวร
                  </th>
                  <th colSpan={4} className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">
                    สถานะ
                  </th>
                  <th colSpan={7} className="py-2 px-2 text-center whitespace-nowrap">
                    พาหนะ
                  </th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-400 text-xs font-medium text-slate-800">
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">อำเภอเมือง</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">Refer</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap bg-slate-100 font-semibold">รวม</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">ด</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">ช</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">บ</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap bg-slate-100 font-semibold">รวม</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">admit</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">D/C</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">DEAD</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap bg-slate-100 font-semibold">รวม</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">เดินเท้า</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">จักรยาน</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">MC</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">เก๋ง</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">ปิกอัพ</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap">อื่นๆ</th>
                  <th className="py-2 px-2 text-center whitespace-nowrap bg-slate-100 font-semibold">รวม</th>
                </tr>
              </thead>

              <tbody>
                {dailyRows.map((row) => (
                  <tr
                    key={row.day.dateCode}
                    onClick={() => setSelectedDay(row.day)}
                    title={`คลิกเพื่อเลือกเวรและลงข้อมูลวันที่ ${row.day.form2Label}`}
                    className="border-b border-slate-200 hover:bg-blue-50/40 transition-colors text-sm cursor-pointer group"
                  >
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {row.day.form2Label}
                        <Pencil className="w-3 h-3 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                      </span>
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.mueangCount)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.referCount)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-semibold text-slate-900 bg-slate-50/70">
                      {displayVal(row.injuredTotal, true)}
                    </td>
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditShift(row.day.day, 'D');
                      }}
                      title={`คลิกเพื่อกรอก/แก้ไขยอดเวรดึก (ด) วันที่ ${row.day.form2Label}`}
                      className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800 hover:bg-blue-100/80 hover:text-blue-900 transition-colors"
                    >
                      {displayVal(row.shiftD)}
                    </td>
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditShift(row.day.day, 'M');
                      }}
                      title={`คลิกเพื่อกรอก/แก้ไขยอดเวรเช้า (ช) วันที่ ${row.day.form2Label}`}
                      className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800 hover:bg-blue-100/80 hover:text-blue-900 transition-colors"
                    >
                      {displayVal(row.shiftM)}
                    </td>
                    <td
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditShift(row.day.day, 'A');
                      }}
                      title={`คลิกเพื่อกรอก/แก้ไขยอดเวรบ่าย (บ) วันที่ ${row.day.form2Label}`}
                      className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800 hover:bg-blue-100/80 hover:text-blue-900 transition-colors"
                    >
                      {displayVal(row.shiftA)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-semibold text-slate-900 bg-slate-50/70">
                      {displayVal(row.shiftTotal, true)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-amber-700 font-medium">
                      {displayVal(row.admit)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-emerald-700 font-medium">
                      {displayVal(row.dc)}
                    </td>
                    <td
                      className={`py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums ${
                        row.dead > 0 ? 'text-red-700 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {displayVal(row.dead)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-semibold text-slate-900 bg-slate-50/70">
                      {displayVal(row.statusTotal, true)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.vehiclePedestrian)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.vehicleBicycle)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-900 font-medium">
                      {displayVal(row.vehicleMC)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.vehicleCar)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.vehiclePickup)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.vehicleOther)}
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums font-semibold text-slate-900 bg-slate-50/70">
                      {displayVal(row.vehicleTotal, true)}
                    </td>
                  </tr>
                ))}

                {/* Total Row */}
                <tr className="bg-slate-200/85 border-t-2 border-slate-400 font-bold text-sm text-slate-900">
                  <td className="py-3 px-3 border-r border-slate-300 text-center">รวม</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.mueangCount.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.referCount.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.injuredTotal.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.shiftD.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.shiftM.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.shiftA.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.shiftTotal.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-amber-800">
                    {totals.admit.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-emerald-800">
                    {totals.dc.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-red-800">
                    {totals.dead.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.statusTotal.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.vehiclePedestrian.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.vehicleBicycle.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.vehicleMC.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.vehicleCar.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.vehiclePickup.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">
                    {totals.vehicleOther.toLocaleString('th-TH')}
                  </td>
                  <td className="py-3 px-2 text-center font-mono tabular-nums">
                    {totals.vehicleTotal.toLocaleString('th-TH')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Remarks section matching bottom of Form 2 ("หมายเหตุ :") */}
        <div className="p-6 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="form2-remarks" className="text-sm font-semibold text-slate-900">
              หมายเหตุ :
            </label>
            <div className="flex items-center gap-3 no-print">
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  บันทึกหมายเหตุแล้ว
                </span>
              )}
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={handleSaveRemarks}
                  disabled={savingRemarks}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingRemarks ? 'กำลังบันทึก...' : 'บันทึกหมายเหตุ'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  เข้าสู่ระบบเพื่อแก้ไขหมายเหตุ
                </button>
              )}
            </div>
          </div>

          <textarea
            id="form2-remarks"
            value={remarks}
            onChange={(e) => {
              setRemarks(e.target.value);
              if (remarksError) setRemarksError(null);
            }}
            readOnly={!isSignedIn}
            maxLength={1000}
            rows={3}
            placeholder={
              isSignedIn
                ? 'ระบุหมายเหตุประจำรอบรายงาน เช่น การส่งต่อผู้ป่วยจาก รพช. เหตุการณ์สำคัญ หรือข้อมูลชี้แจงเพิ่มเติม...'
                : 'ยังไม่มีหมายเหตุ (เฉพาะเจ้าหน้าที่ที่เข้าสู่ระบบเท่านั้นที่สามารถแก้ไขหมายเหตุได้)'
            }
            className={`w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg print:hidden ${
              isSignedIn
                ? 'bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600'
                : 'bg-slate-50/70 text-slate-600 cursor-default focus:outline-none'
            }`}
          />
          {remarksError && (
            <div className="flex items-start gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 no-print">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{remarksError}</span>
            </div>
          )}
          <p className="hidden print:block text-sm text-slate-800 whitespace-pre-wrap min-h-[48px]">
            {remarks || '-'}
          </p>
        </div>
      </div>

      {/* Day & Shift Picker Modal when clicking a date row or "ลงข้อมูลรายเวร" */}
      {selectedDay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form2-day-picker-title"
          onClick={() => setSelectedDay(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 id="form2-day-picker-title" className="text-base font-bold text-slate-900">
                  เลือกลงข้อมูลเข้าตารางที่ 2
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  เลือกวันที่และเวรที่ต้องการบันทึก (ระบบจะรวมยอดเข้าตารางที่ 2 ให้อัตโนมัติ)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                aria-label="ปิดหน้าต่าง"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  เลือกวันที่
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {ER_CAMPAIGN_DAYS.map((day) => {
                    const active = day.day === selectedDay.day;
                    return (
                      <button
                        key={day.dateCode}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {day.form2Label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  เลือกเวรเพื่อกรอกหรือแก้ไขยอด ({selectedDay.form1Label})
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {ER_SHIFTS.map((shift) => (
                    <button
                      key={shift.code}
                      type="button"
                      onClick={() => {
                        const targetDay = selectedDay.day;
                        setSelectedDay(null);
                        onEditShift(targetDay, shift.code);
                      }}
                      className="flex items-center justify-between px-3.5 py-2.5 text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors cursor-pointer"
                    >
                      <div>
                        <span className="text-sm font-semibold text-slate-900">
                          {shift.fullLabel} ({shift.shortLabel})
                        </span>
                        <span className="block text-xs text-slate-500 tabular-nums">
                          เวลาปฏิบัติงาน {shift.hours}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700">
                        <Pencil className="w-3.5 h-3.5" />
                        ลง/แก้ไขยอด
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(null);
                    onOpenNewCase();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  หรือบันทึกผู้ป่วยรายใหม่ทีละราย (+1 ราย)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
