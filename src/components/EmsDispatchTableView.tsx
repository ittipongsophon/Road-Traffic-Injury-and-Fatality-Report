import { Download, FileImage, LayoutDashboard, Pencil, Printer, Table2 } from 'lucide-react';
import { ER_CAMPAIGN_DAYS, getShiftId, ShiftCode } from '../types/erReport';
import {
  computeEmsCallStatTotal,
  computeEmsUnitsGrandTotal,
  computeMueangEmsTotals,
  createEmptyEmsDispatchCounts,
  EMS_CALL_STAT_ROWS,
  EMS_PAPER_SHIFTS,
  EmsDispatchCounts,
  EmsDispatchReport,
  sumEmsDispatchCounts,
} from '../types/emsDispatch';
import { exportEmsDispatchToCsv } from '../lib/erCsvExport';
import { HOSPITAL_LOGO_URL } from '../lib/assets';

interface EmsDispatchTableViewProps {
  dispatchMap: Map<string, EmsDispatchReport>;
  loading: boolean;
  onEditShift: (day: number, shiftCode: ShiftCode) => void;
  onSwitchToDashboard?: () => void;
  onOpenSampleImport?: () => void;
}

function renderVal(val: number, emphasize = false) {
  if (val === 0 && !emphasize) {
    return <span className="text-slate-300">0</span>;
  }
  return val.toLocaleString('th-TH');
}

export function EmsDispatchTableView({
  dispatchMap,
  loading,
  onEditShift,
  onSwitchToDashboard,
  onOpenSampleImport,
}: EmsDispatchTableViewProps) {
  const shiftColumns = ER_CAMPAIGN_DAYS.flatMap((day) =>
    EMS_PAPER_SHIFTS.map((shift) => {
      const report = dispatchMap.get(getShiftId(day.dateCode, shift.code));
      return {
        key: `${day.dateCode}_${shift.code}`,
        day,
        shift,
        report,
        counts: report || createEmptyEmsDispatchCounts(),
      };
    }),
  );

  const grandTotal = sumEmsDispatchCounts(shiftColumns.map((col) => col.counts));

  const renderDataRow = (
    getter: (c: EmsDispatchCounts) => number,
    options?: {
      rowClass?: string;
      emphasizeZero?: boolean;
      highlightPositiveRed?: boolean;
    },
  ) => {
    const rowCls = options?.rowClass ?? 'bg-white hover:bg-slate-50/70';
    const emphasizeZero = options?.emphasizeZero ?? false;
    const highlightPositiveRed = options?.highlightPositiveRed ?? false;

    const totalVal = getter(grandTotal);

    return (
      <>
        {shiftColumns.map((col) => {
          const val = getter(col.counts);
          return (
            <td
              key={col.key}
              onClick={() => onEditShift(col.day.day, col.shift.code)}
              title={`คลิกเพื่อบันทึก/แก้ไข ${col.day.shortLabel} เวร${col.shift.shortLabel}`}
              className={`py-1.5 px-1.5 text-center font-mono tabular-nums text-xs border-r border-slate-300 cursor-pointer hover:bg-blue-50/80 transition-colors ${rowCls} ${
                highlightPositiveRed && val > 0 ? 'text-red-700 font-semibold' : ''
              }`}
            >
              {renderVal(val, emphasizeZero)}
            </td>
          );
        })}
        <td
          className={`py-1.5 px-2 text-center font-mono tabular-nums text-xs font-bold border-l border-slate-400 bg-slate-100/90 ${
            highlightPositiveRed && totalVal > 0 ? 'text-red-700' : 'text-slate-900'
          }`}
        >
          {renderVal(totalVal, true)}
        </td>
      </>
    );
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onSwitchToDashboard && (
            <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected="false"
                onClick={onSwitchToDashboard}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                แดชบอร์ดสรุปภาพรวม
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="true"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-white text-blue-900 shadow-xs whitespace-nowrap cursor-pointer"
              >
                <Table2 className="w-3.5 h-3.5" />
                ตารางบันทึกข้อมูลรายเวร (ช / ด / บ)
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => exportEmsDispatchToCsv(dispatchMap)}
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
            พิมพ์ตาราง 1669 (A4)
          </button>
          {onOpenSampleImport && (
            <button
              type="button"
              onClick={onOpenSampleImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileImage className="w-3.5 h-3.5" />
              นำเข้าจากภาพฟอร์ม 12 แผ่น (35 ราย)
            </button>
          )}
          <button
            type="button"
            onClick={() => onEditShift(1, 'M')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            บันทึกข้อมูลเวร
          </button>
        </div>
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900">
            สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            คลิกที่หัวเวร (ช / ด / บ) หรือช่องตัวเลขของวันที่ต้องการเพื่อบันทึกหรือแก้ไขข้อมูลประจำเวร
          </p>
        </div>
      </div>

      {/* Official Table Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0 print:rounded-none">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
          <img
            src={HOSPITAL_LOGO_URL}
            alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
            className="h-14 w-auto object-contain"
          />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์ (เทศกาลปีใหม่ 2570)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
              โรงพยาบาลบุรีรัมย์ · ระหว่างวันที่ 29 ธันวาคม 2569 – 4 มกราคม 2570 (เวร ช / ด / บ)
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-8 bg-slate-100 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1180px] text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 font-semibold text-slate-900">
                  <th
                    rowSpan={2}
                    colSpan={2}
                    className="py-2 px-3 border-r border-slate-300 text-center sticky left-0 z-20 bg-slate-100 w-[182px] min-w-[182px]"
                  >
                    หน่วยบริการ
                  </th>
                  <th
                    className="py-1.5 px-2 border-r border-slate-300 text-center sticky left-[182px] z-20 bg-slate-100 w-[60px] min-w-[60px]"
                  >
                    วันที่
                  </th>
                  {ER_CAMPAIGN_DAYS.map((day) => (
                    <th
                      key={day.dateCode}
                      colSpan={3}
                      className="py-1.5 px-2 border-r border-slate-400 text-center whitespace-nowrap"
                    >
                      {day.shortLabel} {day.dateCode.slice(0, 4)}
                    </th>
                  ))}
                  <th
                    rowSpan={2}
                    className="py-2 px-2.5 border-l border-slate-400 text-center whitespace-nowrap bg-slate-200/80 min-w-[68px]"
                  >
                    รวม 7 วัน
                  </th>
                </tr>
                <tr className="bg-slate-50 border-b-2 border-slate-400 font-semibold text-slate-800">
                  <th className="py-1.5 px-2 border-r border-slate-300 text-center sticky left-[182px] z-20 bg-slate-50 w-[60px] min-w-[60px]">
                    เวร
                  </th>
                  {shiftColumns.map((col, idx) => (
                    <th
                      key={col.key}
                      onClick={() => onEditShift(col.day.day, col.shift.code)}
                      title={`คลิกเพื่อบันทึก/แก้ไข ${col.day.form1Label} ${col.shift.fullLabel}`}
                      className={`py-1.5 px-1.5 text-center cursor-pointer hover:bg-blue-100 hover:text-blue-900 transition-colors min-w-[34px] ${
                        (idx + 1) % 3 === 0 ? 'border-r border-slate-400' : 'border-r border-slate-300'
                      }`}
                    >
                      {col.shift.shortLabel}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {/* 1. รพ.บุรีรัมย์ ALS */}
                <tr className="border-b border-slate-300">
                  <td rowSpan={4} className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900 text-center bg-white sticky left-0 z-10 w-[136px] min-w-[136px]">
                    รพ.บุรีรัมย์ ALS
                  </td>
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-medium text-center bg-white sticky left-[136px] z-10 w-[46px] min-w-[46px]">
                    T
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10 w-[60px] min-w-[60px]">
                    ออก
                  </td>
                  {renderDataRow((c) => c.buriramAlsTraumaOut)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => c.buriramAlsTraumaAdmit)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-medium text-center bg-white sticky left-[136px] z-10">
                    N
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => c.buriramAlsNonTraumaOut)}
                </tr>
                <tr className="border-b-2 border-slate-300">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => c.buriramAlsNonTraumaAdmit)}
                </tr>

                {/* 2. หน่วยกู้ชีพ BLS */}
                <tr className="border-b border-slate-300">
                  <td rowSpan={4} className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900 text-center bg-white sticky left-0 z-10">
                    หน่วยกู้ชีพ BLS
                  </td>
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-medium text-center bg-white sticky left-[136px] z-10">
                    T
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => c.blsTraumaOut)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => c.blsTraumaAdmit)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-medium text-center bg-white sticky left-[136px] z-10">
                    N
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => c.blsNonTraumaOut)}
                </tr>
                <tr className="border-b-2 border-slate-300">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => c.blsNonTraumaAdmit)}
                </tr>

                {/* 3. หน่วยกู้ชีพ FR */}
                <tr className="border-b border-slate-300">
                  <td rowSpan={4} className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900 text-center bg-white sticky left-0 z-10">
                    หน่วยกู้ชีพ FR
                  </td>
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-medium text-center bg-white sticky left-[136px] z-10">
                    T
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => c.frTraumaOut)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => c.frTraumaAdmit)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-medium text-center bg-white sticky left-[136px] z-10">
                    N
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => c.frNonTraumaOut)}
                </tr>
                <tr className="border-b-2 border-slate-300">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center text-slate-700 bg-white sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => c.frNonTraumaAdmit)}
                </tr>

                {/* 4. รวม อำเภอเมือง (Auto-computed) */}
                <tr className="border-b border-slate-300 bg-sky-50/50">
                  <td rowSpan={4} className="py-1.5 px-2.5 border-r border-slate-300 font-bold text-blue-950 text-center bg-sky-50 sticky left-0 z-10">
                    รวม อำเภอเมือง
                  </td>
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-semibold text-center bg-sky-50 sticky left-[136px] z-10">
                    T
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center font-medium text-slate-800 bg-sky-50 sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => computeMueangEmsTotals(c).traumaOut, {
                    rowClass: 'bg-sky-50/40 font-semibold text-slate-900',
                    emphasizeZero: true,
                  })}
                </tr>
                <tr className="border-b border-slate-300 bg-sky-50/50">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center font-medium text-slate-800 bg-sky-50 sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => computeMueangEmsTotals(c).traumaAdmit, {
                    rowClass: 'bg-sky-50/40 font-semibold text-slate-900',
                    emphasizeZero: true,
                  })}
                </tr>
                <tr className="border-b border-slate-300 bg-sky-50/50">
                  <td rowSpan={2} className="py-1 px-2 border-r border-slate-300 font-semibold text-center bg-sky-50 sticky left-[136px] z-10">
                    N
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center font-medium text-slate-800 bg-sky-50 sticky left-[182px] z-10">
                    ออก
                  </td>
                  {renderDataRow((c) => computeMueangEmsTotals(c).nonTraumaOut, {
                    rowClass: 'bg-sky-50/40 font-semibold text-slate-900',
                    emphasizeZero: true,
                  })}
                </tr>
                <tr className="border-b-2 border-slate-300 bg-sky-50/50">
                  <td className="py-1.5 px-2 border-r border-slate-300 text-center font-medium text-slate-800 bg-sky-50 sticky left-[182px] z-10">
                    Admit
                  </td>
                  {renderDataRow((c) => computeMueangEmsTotals(c).nonTraumaAdmit, {
                    rowClass: 'bg-sky-50/40 font-semibold text-slate-900',
                    emphasizeZero: true,
                  })}
                </tr>

                {/* 5. รพช */}
                <tr className="border-b border-slate-300">
                  <td rowSpan={3} className="py-1.5 px-2.5 border-r border-slate-300 font-semibold text-slate-900 text-center bg-white sticky left-0 z-10">
                    รพช
                  </td>
                  <td colSpan={2} className="py-1.5 px-2 border-r border-slate-300 font-medium text-center text-slate-800 bg-white sticky left-[136px] z-10">
                    ALS
                  </td>
                  {renderDataRow((c) => c.communityAls)}
                </tr>
                <tr className="border-b border-slate-300">
                  <td colSpan={2} className="py-1.5 px-2 border-r border-slate-300 font-medium text-center text-slate-800 bg-white sticky left-[136px] z-10">
                    BLS
                  </td>
                  {renderDataRow((c) => c.communityBls)}
                </tr>
                <tr className="border-b-2 border-slate-400">
                  <td colSpan={2} className="py-1.5 px-2 border-r border-slate-300 font-medium text-center text-slate-800 bg-white sticky left-[136px] z-10">
                    FR
                  </td>
                  {renderDataRow((c) => c.communityFr)}
                </tr>

                {/* 6. รวมทั้งหมด (ออกเหตุหน่วยบริการ) */}
                <tr className="border-b-2 border-slate-400 bg-slate-200/80">
                  <td colSpan={3} className="py-2 px-3 border-r border-slate-300 font-bold text-slate-900 text-center bg-slate-200 sticky left-0 z-10">
                    รวมทั้งหมด
                  </td>
                  {renderDataRow((c) => computeEmsUnitsGrandTotal(c), {
                    rowClass: 'bg-slate-200/75 font-bold text-slate-900',
                    emphasizeZero: true,
                  })}
                </tr>

                {/* 7. 15 รายการรับแจ้งเหตุและประสานงาน 1669 */}
                {EMS_CALL_STAT_ROWS.map((statRow) => (
                  <tr key={statRow.key} className="border-b border-slate-300">
                    <td
                      colSpan={3}
                      className="py-1.5 px-3 border-r border-slate-300 text-center font-medium text-slate-800 bg-white sticky left-0 z-10 w-[242px] max-w-[242px]"
                    >
                      {statRow.label}
                    </td>
                    {renderDataRow((c) => c[statRow.key], {
                      highlightPositiveRed:
                        statRow.key === 'fireIncident' ||
                        statRow.key === 'drowningIncident' ||
                        statRow.key === 'massCasualtyIncident',
                    })}
                  </tr>
                ))}

                {/* 8. รวมทั้งหมด (สถิติรับแจ้งเหตุ) */}
                <tr className="border-b border-slate-400 bg-slate-100">
                  <td
                    colSpan={3}
                    className="py-2 px-3 border-r border-slate-300 font-bold text-slate-900 text-center bg-slate-100 sticky left-0 z-10"
                  >
                    รวมทั้งหมด
                  </td>
                  {renderDataRow((c) => computeEmsCallStatTotal(c), {
                    rowClass: 'bg-slate-100 font-bold text-slate-900',
                    emphasizeZero: true,
                  })}
                </tr>

                {/* 9. ผู้สรุป */}
                <tr className="bg-white">
                  <td
                    colSpan={3}
                    className="py-2.5 px-3 border-r border-slate-300 font-semibold text-slate-900 text-center bg-white sticky left-0 z-10"
                  >
                    ผู้สรุป
                  </td>
                  {shiftColumns.map((col) => (
                    <td
                      key={col.key}
                      onClick={() => onEditShift(col.day.day, col.shift.code)}
                      className="py-2 px-1 text-center text-[10px] text-slate-700 border-r border-slate-300 cursor-pointer hover:bg-blue-50/80 max-w-[54px] truncate"
                      title={col.report?.summarizerName || 'คลิกเพื่อระบุชื่อผู้สรุป'}
                    >
                      {col.report?.summarizerName || '-'}
                    </td>
                  ))}
                  <td className="py-2 px-2 text-center text-xs text-slate-400 border-l border-slate-400 bg-slate-50">
                    -
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
