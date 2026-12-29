import { Fragment } from 'react';
import { Download, Pencil, Plus, Printer } from 'lucide-react';
import {
  createEmptyShiftCounts,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  ErShiftReport,
  getShiftId,
  getShiftVehicleTotal,
  ShiftCode,
  ShiftCounts,
  sumShiftCounts,
} from '../types/erReport';
import { exportForm1ToCsv } from '../lib/erCsvExport';
import { HOSPITAL_LOGO_URL } from '../lib/assets';

interface Form1ShiftTableViewProps {
  shiftMap: Map<string, ErShiftReport>;
  loading: boolean;
  onEditShift: (day: number, shiftCode: ShiftCode) => void;
  onOpenNewCase: () => void;
}

function renderNum(val: number, emphasizeZero = false) {
  if (val === 0 && !emphasizeZero) {
    return <span className="text-slate-300">0</span>;
  }
  return val.toLocaleString('th-TH');
}

function renderShiftCells(c: ShiftCounts, isSummary = false) {
  const vehicleTotal = getShiftVehicleTotal(c);
  const cellCls = `py-1.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-300 text-xs ${
    isSummary ? 'font-semibold text-slate-900' : 'text-slate-800'
  }`;

  return (
    <>
      <td className={cellCls}>{renderNum(c.injuredMale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.injuredFemale, isSummary)}</td>
      <td className={`${cellCls} ${c.deadMale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.deadMale, isSummary)}
      </td>
      <td className={`${cellCls} ${c.deadFemale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.deadFemale, isSummary)}
      </td>
      <td className={cellCls}>{renderNum(c.mueangInjuredMale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.mueangInjuredFemale, isSummary)}</td>
      <td className={`${cellCls} ${c.mueangDeadMale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.mueangDeadMale, isSummary)}
      </td>
      <td className={`${cellCls} ${c.mueangDeadFemale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.mueangDeadFemale, isSummary)}
      </td>
      <td className={cellCls}>{renderNum(c.admitMueangMale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.admitMueangFemale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.dcMueangMale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.dcMueangFemale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.referMale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.referFemale, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.vehiclePedestrian, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.vehicleBicycle, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.vehicleMC, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.vehicleCar, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.vehiclePickup, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.vehicleOther, isSummary)}</td>
      <td className={`${cellCls} bg-slate-50/70 font-semibold text-slate-900`}>
        {renderNum(vehicleTotal, true)}
      </td>
      <td className={cellCls}>{renderNum(c.measureNone, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.measureHelmet, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.measureBelt, isSummary)}</td>
      <td className={cellCls}>{renderNum(c.measureUnknown, isSummary)}</td>
      <td className={`${cellCls} ${c.alcoholYes > 0 ? 'text-amber-800 font-semibold' : ''}`}>
        {renderNum(c.alcoholYes, isSummary)}
      </td>
      <td className={cellCls}>{renderNum(c.alcoholNo, isSummary)}</td>
      <td className="py-1.5 px-1.5 text-center font-mono tabular-nums text-xs text-slate-800">
        {renderNum(c.alcoholUnknown, isSummary)}
      </td>
    </>
  );
}

export function Form1ShiftTableView({
  shiftMap,
  loading,
  onEditShift,
  onOpenNewCase,
}: Form1ShiftTableViewProps) {
  const allShiftCounts: ShiftCounts[] = [];
  const dailyData = ER_CAMPAIGN_DAYS.map((day) => {
    const shiftRows = ER_SHIFTS.map((shift) => {
      const counts = shiftMap.get(getShiftId(day.dateCode, shift.code)) || createEmptyShiftCounts();
      allShiftCounts.push(counts);
      return { shift, counts };
    });
    const daySum = sumShiftCounts(shiftRows.map((r) => r.counts));
    return { day, shiftRows, daySum };
  });

  const grandTotal = sumShiftCounts(allShiftCounts);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ตารางที่ 1 · ตารางสรุปจำนวนผู้ป่วยรายเวร (ด / ช / บ)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            คลิกที่แถวเวร (ด, ช, บ) เพื่อกรอกหรือแก้ไขยอดรายเวรโดยตรง หรือบันทึกผู้ป่วยทีละรายเพื่อรวมยอดอัตโนมัติ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportForm1ToCsv(shiftMap)}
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
            พิมพ์ตารางที่ 1
          </button>
          <button
            type="button"
            onClick={onOpenNewCase}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            บันทึกผู้ป่วย (+1 ราย)
          </button>
        </div>
      </div>

      {/* Official Form 1 Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0 print:rounded-none">
        <div className="px-6 py-5 border-b border-slate-200 text-center space-y-1.5">
          <img
            src={HOSPITAL_LOGO_URL}
            alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
            className="h-16 sm:h-20 w-auto mx-auto object-contain mb-2"
          />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            ตารางสรุปจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2570
          </h2>
          <p className="text-sm font-medium text-slate-700 tabular-nums">
            ระหว่างวันที่ 29 ธันวาคม 2569 - 4 มกราคม 2570
          </p>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-9 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1260px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-[11px] font-semibold text-slate-800">
                  <th
                    rowSpan={2}
                    className="py-2 px-3 border-r border-slate-300 text-center whitespace-nowrap sticky left-0 z-20 bg-slate-100 min-w-[126px]"
                  >
                    วันที่
                  </th>
                  <th
                    rowSpan={2}
                    className="py-2 px-2 border-r border-slate-300 text-center whitespace-nowrap sticky left-[126px] z-20 bg-slate-100 min-w-[46px]"
                  >
                    เวร
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    จำนวนผู้บาดเจ็บ
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    จำนวนผู้เสียชีวิต
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    อำเภอเมือง (บาดเจ็บ)
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    อำเภอเมือง (เสียชีวิต)
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    Admit เมือง
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    D/C เมือง
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    Refer จาก รพช
                  </th>
                  <th colSpan={7} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    พาหนะ
                  </th>
                  <th colSpan={4} className="py-1.5 px-1.5 border-r border-slate-300 text-center whitespace-nowrap">
                    มาตรการ
                  </th>
                  <th colSpan={3} className="py-1.5 px-1.5 text-center whitespace-nowrap">
                    สุรา
                  </th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-400 text-[11px] font-medium text-slate-700">
                  {Array.from({ length: 7 }).map((_, idx) => (
                    <th key={`m-${idx}`} className="py-1.5 px-1 border-r border-slate-300 text-center w-8">
                      ช
                    </th>
                  )).flatMap((maleTh, idx) => [
                    maleTh,
                    <th key={`f-${idx}`} className="py-1.5 px-1 border-r border-slate-300 text-center w-8">
                      ญ
                    </th>,
                  ])}
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">เดินเท้า</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">จักรยาน</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">MC</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">เก๋ง</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ปิกอัพ</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">อื่นๆ</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap bg-slate-100 font-semibold">
                    รวม
                  </th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ไม่ใส่/ไม่คาด</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ใส่หมวก</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">เข็มขัด</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ไม่ทราบ</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ดื่ม</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ไม่ดื่ม</th>
                  <th className="py-1.5 px-1 text-center whitespace-nowrap">ไม่ทราบ</th>
                </tr>
              </thead>

              <tbody>
                {dailyData.map(({ day, shiftRows, daySum }) => (
                  <Fragment key={day.dateCode}>
                    {shiftRows.map(({ shift, counts }, shiftIdx) => (
                      <tr
                        key={`${day.dateCode}-${shift.code}`}
                        onClick={() => onEditShift(day.day, shift.code)}
                        title={`คลิกเพื่อบันทึกหรือแก้ไขยอด ${day.form1Label} ${shift.fullLabel}`}
                        className="border-b border-slate-200 hover:bg-blue-50/70 transition-colors cursor-pointer group"
                      >
                        {shiftIdx === 0 && (
                          <td
                            rowSpan={4}
                            onClick={(e) => e.stopPropagation()}
                            className="py-2 px-2.5 border-r border-b border-slate-300 bg-slate-100/90 text-center text-xs font-semibold text-slate-900 whitespace-nowrap align-middle sticky left-0 z-10 cursor-default"
                          >
                            {day.form1Label}
                          </td>
                        )}
                        <td className="py-1.5 px-2 border-r border-slate-300 text-center text-xs font-medium text-slate-800 bg-white group-hover:bg-blue-50 sticky left-[126px] z-10">
                          <span className="inline-flex items-center gap-1">
                            {shift.shortLabel}
                            <Pencil className="w-2.5 h-2.5 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity no-print" />
                          </span>
                        </td>
                        {renderShiftCells(counts, false)}
                      </tr>
                    ))}
                    <tr
                      key={`${day.dateCode}-sum`}
                      className="border-b-2 border-slate-300 bg-slate-100/80"
                    >
                      <td className="py-1.5 px-2 border-r border-slate-300 text-center text-xs font-bold text-slate-900 bg-slate-100 sticky left-[126px] z-10">
                        รวม
                      </td>
                      {renderShiftCells(daySum, true)}
                    </tr>
                  </Fragment>
                ))}

                {/* Grand Total Row */}
                <tr className="bg-slate-200/85 border-t-2 border-slate-400">
                  <td
                    colSpan={2}
                    className="py-2.5 px-3 border-r border-slate-300 text-center text-xs font-bold text-slate-900 whitespace-nowrap sticky left-0 z-10 bg-slate-200"
                  >
                    รวมทั้งหมด
                  </td>
                  {renderShiftCells(grandTotal, true)}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
