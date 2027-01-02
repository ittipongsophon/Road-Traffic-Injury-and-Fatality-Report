import React, { useEffect, useState } from 'react';
import { AlertCircle, Save, X } from 'lucide-react';
import { ER_CAMPAIGN_DAYS, ShiftCode } from '../types/erReport';
import {
  computeEmsCallStatTotal,
  computeEmsUnitsGrandTotal,
  computeMueangEmsTotals,
  createEmptyEmsDispatchCounts,
  EMS_CALL_STAT_ROWS,
  EMS_PAPER_SHIFTS,
  EmsDispatchCounts,
  EmsDispatchInput,
  sanitizeEmsDispatchCounts,
} from '../types/emsDispatch';

interface EmsDispatchEditModalProps {
  open: boolean;
  campaignDay: number;
  shiftCode: ShiftCode;
  initialCounts: EmsDispatchCounts;
  initialSummarizerName: string;
  onClose: () => void;
  onSave: (day: number, shiftCode: ShiftCode, input: EmsDispatchInput) => Promise<void>;
}

function CountInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-xs text-slate-700 leading-tight">{label}</span>
      <input
        type="number"
        min={0}
        max={999}
        value={value === 0 ? '' : value}
        placeholder="0"
        onChange={(e) => {
          const parsed = e.target.value === '' ? 0 : Number(e.target.value);
          onChange(Number.isFinite(parsed) ? Math.max(0, Math.min(999, Math.round(parsed))) : 0);
        }}
        className="w-20 h-8 px-2 text-center font-mono text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 tabular-nums shrink-0"
      />
    </div>
  );
}

export function EmsDispatchEditModal({
  open,
  campaignDay,
  shiftCode,
  initialCounts,
  initialSummarizerName,
  onClose,
  onSave,
}: EmsDispatchEditModalProps) {
  const [counts, setCounts] = useState<EmsDispatchCounts>(createEmptyEmsDispatchCounts());
  const [summarizerName, setSummarizerName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCounts({ ...initialCounts });
      setSummarizerName(initialSummarizerName || '');
      setSaveError(null);
    }
  }, [open, initialCounts, initialSummarizerName, campaignDay, shiftCode]);

  if (!open) return null;

  const dayMeta = ER_CAMPAIGN_DAYS.find((d) => d.day === campaignDay) || ER_CAMPAIGN_DAYS[0];
  const shiftMeta = EMS_PAPER_SHIFTS.find((s) => s.code === shiftCode) || EMS_PAPER_SHIFTS[0];

  const update = (key: keyof EmsDispatchCounts, val: number) => {
    setCounts((prev) => ({ ...prev, [key]: val }));
  };

  const mueangTotals = computeMueangEmsTotals(counts);
  const unitsGrandTotal = computeEmsUnitsGrandTotal(counts);
  const callStatTotal = computeEmsCallStatTotal(counts);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(campaignDay, shiftCode, {
        ...sanitizeEmsDispatchCounts(counts),
        summarizerName: summarizerName.trim(),
      });
      onClose();
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'ไม่สามารถบันทึกข้อมูลประจำเวรได้ กรุณาตรวจสอบสิทธิ์การเข้าสู่ระบบแล้วลองใหม่',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              บันทึกข้อมูลออกเหตุหน่วยบริการ & ศูนย์ 1669
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              วันที่ {dayMeta.form1Label} · {shiftMeta.fullLabel} ({shiftMeta.hours})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: หน่วยบริการ อ.เมือง & รพช */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">
                1. สถิติการออกเหตุหน่วยบริการ (T = Trauma / N = Non-trauma)
              </h3>
              <span className="text-xs font-mono tabular-nums text-blue-800 bg-blue-50 px-2.5 py-1 rounded-md">
                รวมออกเหตุทั้งหมด: <strong>{unitsGrandTotal}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* รพ.บุรีรัมย์ ALS */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <p className="text-xs font-bold text-blue-900 pb-1 border-b border-slate-200">
                  รพ.บุรีรัมย์ ALS
                </p>
                <CountInput
                  label="T · ออก"
                  value={counts.buriramAlsTraumaOut}
                  onChange={(v) => update('buriramAlsTraumaOut', v)}
                />
                <CountInput
                  label="T · Admit"
                  value={counts.buriramAlsTraumaAdmit}
                  onChange={(v) => update('buriramAlsTraumaAdmit', v)}
                />
                <CountInput
                  label="N · ออก"
                  value={counts.buriramAlsNonTraumaOut}
                  onChange={(v) => update('buriramAlsNonTraumaOut', v)}
                />
                <CountInput
                  label="N · Admit"
                  value={counts.buriramAlsNonTraumaAdmit}
                  onChange={(v) => update('buriramAlsNonTraumaAdmit', v)}
                />
              </div>

              {/* หน่วยกู้ชีพ BLS */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <p className="text-xs font-bold text-blue-900 pb-1 border-b border-slate-200">
                  หน่วยกู้ชีพ BLS
                </p>
                <CountInput
                  label="T · ออก"
                  value={counts.blsTraumaOut}
                  onChange={(v) => update('blsTraumaOut', v)}
                />
                <CountInput
                  label="T · Admit"
                  value={counts.blsTraumaAdmit}
                  onChange={(v) => update('blsTraumaAdmit', v)}
                />
                <CountInput
                  label="N · ออก"
                  value={counts.blsNonTraumaOut}
                  onChange={(v) => update('blsNonTraumaOut', v)}
                />
                <CountInput
                  label="N · Admit"
                  value={counts.blsNonTraumaAdmit}
                  onChange={(v) => update('blsNonTraumaAdmit', v)}
                />
              </div>

              {/* หน่วยกู้ชีพ FR */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <p className="text-xs font-bold text-blue-900 pb-1 border-b border-slate-200">
                  หน่วยกู้ชีพ FR
                </p>
                <CountInput
                  label="T · ออก"
                  value={counts.frTraumaOut}
                  onChange={(v) => update('frTraumaOut', v)}
                />
                <CountInput
                  label="T · Admit"
                  value={counts.frTraumaAdmit}
                  onChange={(v) => update('frTraumaAdmit', v)}
                />
                <CountInput
                  label="N · ออก"
                  value={counts.frNonTraumaOut}
                  onChange={(v) => update('frNonTraumaOut', v)}
                />
                <CountInput
                  label="N · Admit"
                  value={counts.frNonTraumaAdmit}
                  onChange={(v) => update('frNonTraumaAdmit', v)}
                />
              </div>
            </div>

            {/* Auto-summed อำเภอเมือง + รพช */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-lg space-y-2">
                <p className="text-xs font-bold text-blue-950">
                  รวม อำเภอเมือง (คำนวณอัตโนมัติ)
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                  <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-sky-100">
                    <span className="text-slate-600">T ออก</span>
                    <strong className="text-slate-900">{mueangTotals.traumaOut}</strong>
                  </div>
                  <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-sky-100">
                    <span className="text-slate-600">T Admit</span>
                    <strong className="text-slate-900">{mueangTotals.traumaAdmit}</strong>
                  </div>
                  <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-sky-100">
                    <span className="text-slate-600">N ออก</span>
                    <strong className="text-slate-900">{mueangTotals.nonTraumaOut}</strong>
                  </div>
                  <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-sky-100">
                    <span className="text-slate-600">N Admit</span>
                    <strong className="text-slate-900">{mueangTotals.nonTraumaAdmit}</strong>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
                <p className="text-xs font-bold text-slate-800 pb-1 border-b border-slate-200">
                  รพช (โรงพยาบาลชุมชน)
                </p>
                <CountInput
                  label="ALS"
                  value={counts.communityAls}
                  onChange={(v) => update('communityAls', v)}
                />
                <CountInput
                  label="BLS"
                  value={counts.communityBls}
                  onChange={(v) => update('communityBls', v)}
                />
                <CountInput
                  label="FR"
                  value={counts.communityFr}
                  onChange={(v) => update('communityFr', v)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: การรับแจ้งเหตุและประสานงาน 1669 */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">
                2. สถิติการรับแจ้งเหตุ ประสานงาน และเหตุการณ์สำคัญ
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                รวมทั้งหมด: <strong>{callStatTotal}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 p-4 bg-slate-50 border border-slate-200 rounded-lg">
              {EMS_CALL_STAT_ROWS.map((row) => (
                <CountInput
                  key={row.key}
                  label={row.label}
                  value={counts[row.key]}
                  onChange={(v) => update(row.key, v)}
                />
              ))}
            </div>
          </div>

          {/* Section 3: ผู้สรุป */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ผู้สรุปประจำเวร
            </label>
            <input
              type="text"
              value={summarizerName}
              onChange={(e) => setSummarizerName(e.target.value)}
              maxLength={60}
              placeholder="ระบุชื่อหรือชื่อย่อเจ้าหน้าที่ผู้สรุปประจำเวร"
              className="w-full sm:w-80 h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          {saveError && (
            <div className="flex items-start gap-2 px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลประจำเวร'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
