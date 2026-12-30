import { useEffect, useMemo, useState } from 'react';
import { Check, Download, Lock, Printer, Save } from 'lucide-react';
import {
  buildForm2DailyRow,
  ER_CAMPAIGN_DAYS,
  ErShiftReport,
  ErSummaryNote,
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
}: Form2SummaryTableViewProps) {
  const [remarks, setRemarks] = useState(summaryNote?.remarks || '');
  const [savingRemarks, setSavingRemarks] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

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
    try {
      await onSaveRemarks(remarks);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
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
            คำนวณยอดสะสมอัตโนมัติจากตารางที่ 1 แยกตามพื้นที่ (อำเภอเมือง/Refer), เวร (ด/ช/บ), สถานะ และพาหนะ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์ตารางสรุปยอด (A4)
          </button>
        </div>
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
                    className="border-b border-slate-200 hover:bg-slate-50 transition-colors text-sm"
                  >
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      {row.day.form2Label}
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
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.shiftD)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
                      {displayVal(row.shiftM)}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-slate-800">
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
            onChange={(e) => setRemarks(e.target.value)}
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
          <p className="hidden print:block text-sm text-slate-800 whitespace-pre-wrap min-h-[48px]">
            {remarks || '-'}
          </p>
        </div>
      </div>
    </div>
  );
}
