import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileImage,
  Info,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  buildEmsDeltasFromSelectedSheets,
  SAMPLE_PAPER_FORM_SHEETS,
  TOTAL_SAMPLE_CASES_COUNT,
} from '../data/samplePaperFormCases';
import { ER_SHIFTS } from '../types/erReport';

interface SampleFormImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (
    selectedSheetIds: string[],
    syncEmsDispatch: boolean,
    onProgress: (done: number, total: number) => void,
  ) => Promise<void>;
}

export function SampleFormImportModal({
  open,
  onClose,
  onImport,
}: SampleFormImportModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    SAMPLE_PAPER_FORM_SHEETS.map((s) => s.sheetId),
  );
  const [dayFilter, setDayFilter] = useState<'all' | 1 | 2>('all');
  const [expandedSheetId, setExpandedSheetId] = useState<string | null>('sheet-01');
  const [syncEmsDispatch, setSyncEmsDispatch] = useState(true);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleSheets = useMemo(() => {
    if (dayFilter === 'all') return SAMPLE_PAPER_FORM_SHEETS;
    return SAMPLE_PAPER_FORM_SHEETS.filter((s) => s.campaignDay === dayFilter);
  }, [dayFilter]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedCaseCount = useMemo(() => {
    return SAMPLE_PAPER_FORM_SHEETS.reduce(
      (sum, s) => (selectedSet.has(s.sheetId) ? sum + s.rows.length : sum),
      0,
    );
  }, [selectedSet]);

  const emsDeltas = useMemo(
    () => buildEmsDeltasFromSelectedSheets(selectedIds),
    [selectedIds],
  );

  if (!open) return null;

  const toggleSheet = (sheetId: string) => {
    setSelectedIds((prev) =>
      prev.includes(sheetId) ? prev.filter((id) => id !== sheetId) : [...prev, sheetId],
    );
  };

  const selectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleSheets.forEach((s) => next.add(s.sheetId));
      return Array.from(next);
    });
  };

  const clearVisible = () => {
    const visibleSet = new Set(visibleSheets.map((s) => s.sheetId));
    setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0 || selectedCaseCount === 0) {
      setError('กรุณาเลือกแบบฟอร์มอย่างน้อย 1 แผ่นก่อนนำเข้าข้อมูล');
      return;
    }

    setImporting(true);
    setError(null);
    setProgress({ done: 0, total: selectedCaseCount });
    try {
      await onImport(selectedIds, syncEmsDispatch, (done, total) => {
        setProgress({ done, total });
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'ไม่สามารถบันทึกข้อมูลจากแบบฟอร์มได้ กรุณาลองใหม่อีกครั้ง',
      );
    } finally {
      setImporting(false);
      setProgress(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-form-import-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[93vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-blue-100 text-blue-800 rounded-lg shrink-0">
              <FileImage className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="sample-form-import-title"
                className="text-base font-bold text-slate-900 truncate"
              >
                นำเข้าข้อมูลจากภาพแบบฟอร์มทั้ง 12 แผ่น ({TOTAL_SAMPLE_CASES_COUNT} ราย · 29–30 ธ.ค. 2569)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                โรงพยาบาลศูนย์บุรีรัมย์ · สรุปงานบริการการแพทย์ฉุกเฉิน 1669 และห้องฉุกเฉิน (ER)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="overflow-y-auto p-5 space-y-4 flex-1">
            {/* PDPA & Scope Notice */}
            <div className="flex items-start gap-3 p-3.5 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-950 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-blue-950">
                  ถอดรหัสจากภาพแบบฟอร์มทั้ง 12 แผ่นเรียบร้อยแล้ว (คัดกรองไม่เก็บชื่อ-สกุล / HN / เลขบัตร 13 หลัก)
                </p>
                <p className="text-sky-900">
                  วันที่ 29 ธ.ค. 2569 จำนวน <strong>14 ราย</strong> (5 แผ่น) และวันที่ 30 ธ.ค. 2569 จำนวน{' '}
                  <strong>21 ราย</strong> (7 แผ่น) รวม <strong>35 ราย</strong> โดยตัดแถวที่ขีดฆ่าสีแดงในแผ่นที่ 6 (ซ้ำกับแผ่นที่ 1) ออกให้อัตโนมัติ
                </p>
              </div>
            </div>

            {/* Filter & Selection Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setDayFilter('all')}
                  className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    dayFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  ทั้งหมด (12 แผ่น · 35 ราย)
                </button>
                <button
                  type="button"
                  onClick={() => setDayFilter(1)}
                  className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    dayFilter === 1 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  29 ธ.ค. (5 แผ่น · 14 ราย)
                </button>
                <button
                  type="button"
                  onClick={() => setDayFilter(2)}
                  className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    dayFilter === 2 ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  30 ธ.ค. (7 แผ่น · 21 ราย)
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={selectAllVisible}
                  className="px-2.5 py-1 font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                >
                  เลือกทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={clearVisible}
                  className="px-2.5 py-1 font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                >
                  ล้างที่เลือก
                </button>
              </div>
            </div>

            {/* 12 Sheets List */}
            <div className="space-y-2.5">
              {visibleSheets.map((sheet) => {
                const isSelected = selectedSet.has(sheet.sheetId);
                const isExpanded = expandedSheetId === sheet.sheetId;
                const shiftMeta = ER_SHIFTS.find((s) => s.code === sheet.defaultShiftCode);

                return (
                  <div
                    key={sheet.sheetId}
                    className={`border rounded-xl overflow-hidden transition-colors ${
                      isSelected ? 'border-blue-300 bg-white' : 'border-slate-200 bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div className="p-3 flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSheet(sheet.sheetId)}
                        disabled={importing}
                        aria-label={`เลือก${sheet.title}`}
                        className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0 cursor-pointer"
                      />

                      <img
                        src={sheet.imagePath}
                        alt={sheet.title}
                        onClick={() =>
                          setExpandedSheetId((prev) =>
                            prev === sheet.sheetId ? null : sheet.sheetId,
                          )
                        }
                        className="w-16 h-11 object-cover rounded-md border border-slate-200 shrink-0 bg-white cursor-pointer"
                      />

                      <div
                        onClick={() =>
                          setExpandedSheetId((prev) =>
                            prev === sheet.sheetId ? null : sheet.sheetId,
                          )
                        }
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{sheet.title}</span>
                          <span className="px-2 py-0.5 text-[11px] font-semibold bg-blue-50 text-blue-800 rounded tabular-nums">
                            {sheet.rows.length} ราย
                          </span>
                          {shiftMeta && (
                            <span className="text-[11px] text-slate-500">
                              · {shiftMeta.fullLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          ผู้รายงาน: {sheet.reporterName}
                          {sheet.formNote ? ` · ${sheet.formNote}` : ''}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSheetId((prev) =>
                            prev === sheet.sheetId ? null : sheet.sheetId,
                          )
                        }
                        className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md cursor-pointer shrink-0"
                        aria-label={isExpanded ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-3 pt-2 border-t border-slate-100 bg-slate-50/70 space-y-2">
                        {sheet.formNote && (
                          <div className="flex items-start gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{sheet.formNote}</span>
                          </div>
                        )}
                        <div className="space-y-1.5">
                          {sheet.rows.map((row) => (
                            <div
                              key={row.rowNo}
                              className="p-2.5 bg-white border border-slate-200/80 rounded-lg space-y-0.5"
                            >
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{row.summaryLabel}</span>
                              </div>
                              <p className="text-[11px] text-slate-600 pl-5 leading-relaxed">
                                {row.details}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 1669 Sync Toggle + Preview */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncEmsDispatch}
                  onChange={(e) => setSyncEmsDispatch(e.target.checked)}
                  disabled={importing}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span className="text-xs text-slate-800 leading-relaxed">
                  <strong>
                    อัปเดตยอดเข้าสู่หน้า &quot;สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ (1669)&quot; ด้วย
                  </strong>
                  <span className="block text-[11px] text-slate-600 mt-0.5">
                    ระบบจะบวกยอดออกเหตุหน่วย ALS / BLS / FR (Trauma อ.เมือง + ยอด Admit), ยอดหน่วย รพช., ยอดรับ Refer และยอดรับรายงาน case ทั้งหมด ตามวันและเวรจริงของแต่ละแผ่น
                  </span>
                </span>
              </label>

              {syncEmsDispatch && emsDeltas.length > 0 && (
                <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg">
                  <table className="w-full text-[11px] border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                        <th className="py-1.5 px-2.5 text-left font-semibold">วัน / เวร</th>
                        <th className="py-1.5 px-2 text-right font-semibold">ALS เมือง</th>
                        <th className="py-1.5 px-2 text-right font-semibold">BLS เมือง</th>
                        <th className="py-1.5 px-2 text-right font-semibold">FR เมือง</th>
                        <th className="py-1.5 px-2 text-right font-semibold">รพช. (ALS/BLS/FR)</th>
                        <th className="py-1.5 px-2 text-right font-semibold">รับ Refer</th>
                        <th className="py-1.5 px-2.5 text-right font-semibold">Case ทั้งหมด</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {emsDeltas.map((item) => {
                        const communityTotal =
                          item.delta.communityAls + item.delta.communityBls + item.delta.communityFr;
                        return (
                          <tr key={`${item.campaignDay}_${item.shiftCode}`}>
                            <td className="py-1.5 px-2.5 font-sans font-medium text-slate-800 whitespace-nowrap">
                              {item.dateLabel} · {item.shiftLabel}
                            </td>
                            <td className="py-1.5 px-2 text-right text-slate-700">
                              +{item.delta.buriramAlsTraumaOut}
                              {item.delta.buriramAlsTraumaAdmit > 0
                                ? ` (Admit ${item.delta.buriramAlsTraumaAdmit})`
                                : ''}
                            </td>
                            <td className="py-1.5 px-2 text-right text-slate-700">
                              +{item.delta.blsTraumaOut}
                              {item.delta.blsTraumaAdmit > 0
                                ? ` (Admit ${item.delta.blsTraumaAdmit})`
                                : ''}
                            </td>
                            <td className="py-1.5 px-2 text-right text-slate-700">
                              +{item.delta.frTraumaOut}
                              {item.delta.frTraumaAdmit > 0
                                ? ` (Admit ${item.delta.frTraumaAdmit})`
                                : ''}
                            </td>
                            <td className="py-1.5 px-2 text-right text-slate-700">
                              +{communityTotal} ({item.delta.communityAls}/{item.delta.communityBls}/
                              {item.delta.communityFr})
                            </td>
                            <td className="py-1.5 px-2 text-right text-blue-700 font-semibold">
                              +{item.delta.referAndWardCoord}
                            </td>
                            <td className="py-1.5 px-2.5 text-right text-emerald-700 font-bold">
                              +{item.delta.totalCaseReports}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {progress && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-blue-900 tabular-nums">
                  <span>กำลังบันทึกข้อมูลลงฐานข้อมูล...</span>
                  <span>
                    {progress.done} / {progress.total} ราย
                  </span>
                </div>
                <div className="h-2 w-full bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-700 transition-all duration-150"
                    style={{
                      width: `${Math.min(100, Math.round((progress.done / Math.max(1, progress.total)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600 tabular-nums">
              เลือกแล้ว <strong className="text-slate-900">{selectedIds.length}</strong> /{' '}
              {SAMPLE_PAPER_FORM_SHEETS.length} แผ่น (
              <strong className="text-blue-800">{selectedCaseCount}</strong> ราย)
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={importing}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={importing || selectedCaseCount === 0}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                {importing
                  ? `กำลังบันทึก (${progress?.done ?? 0}/${progress?.total ?? selectedCaseCount})...`
                  : `ยืนยันนำเข้า ${selectedCaseCount} รายลงระบบ`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
