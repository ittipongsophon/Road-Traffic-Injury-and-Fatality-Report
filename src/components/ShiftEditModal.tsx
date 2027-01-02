import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  createEmptyShiftCounts,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  getShiftPatientTotal,
  getShiftVehicleTotal,
  ShiftCode,
  ShiftCounts,
} from '../types/erReport';

interface ShiftEditModalProps {
  open: boolean;
  campaignDay: number;
  shiftCode: ShiftCode;
  initialCounts: ShiftCounts;
  onClose: () => void;
  onSave: (campaignDay: number, shiftCode: ShiftCode, counts: ShiftCounts) => Promise<void>;
}

function NumberCell({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-slate-600 mb-1 truncate">{label}</label>
      <input
        type="number"
        min={0}
        max={999}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(999, Number(e.target.value) || 0)))}
        className="w-full h-9 px-2.5 text-sm font-mono tabular-nums text-right bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
      />
    </div>
  );
}

export function ShiftEditModal({
  open,
  campaignDay,
  shiftCode,
  initialCounts,
  onClose,
  onSave,
}: ShiftEditModalProps) {
  const [counts, setCounts] = useState<ShiftCounts>(createEmptyShiftCounts());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCounts({ ...initialCounts });
      setSaveError(null);
    }
  }, [open, initialCounts]);

  if (!open) return null;

  const dayObj = ER_CAMPAIGN_DAYS.find((d) => d.day === campaignDay) || ER_CAMPAIGN_DAYS[0];
  const shiftObj = ER_SHIFTS.find((s) => s.code === shiftCode) || ER_SHIFTS[0];

  const setField = (key: keyof ShiftCounts, val: number) => {
    setCounts((prev) => ({ ...prev, [key]: val }));
  };

  const totalPatients = getShiftPatientTotal(counts);
  const totalVehicles = getShiftVehicleTotal(counts);
  const totalMeasures =
    counts.measureNone + counts.measureHelmet + counts.measureBelt + counts.measureUnknown;
  const totalAlcohol = counts.alcoholYes + counts.alcoholNo + counts.alcoholUnknown;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(campaignDay, shiftCode, counts);
      onClose();
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'ไม่สามารถบันทึกยอดประจำเวรได้ กรุณาตรวจสอบสิทธิ์การเข้าสู่ระบบแล้วลองใหม่',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shift-edit-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="shift-edit-title" className="text-base font-semibold text-slate-900">
              บันทึกยอดประจำเวร · {dayObj.form1Label} · {shiftObj.fullLabel}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              ช่วงเวลาปฏิบัติงาน {shiftObj.hours} · ยอดที่บันทึกจะอัปเดตทั้งตารางที่ 1 และตารางที่ 2 อัตโนมัติ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reconciliation Strip */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
          <span className="text-slate-600">
            ยอดผู้ป่วยรวม:{' '}
            <strong className="font-mono text-slate-900 tabular-nums">{totalPatients}</strong> ราย
          </span>
          <span className={totalVehicles !== totalPatients ? 'text-amber-700' : 'text-slate-600'}>
            พาหนะรวม:{' '}
            <strong className="font-mono tabular-nums">{totalVehicles}</strong>
          </span>
          <span className={totalMeasures !== totalPatients ? 'text-amber-700' : 'text-slate-600'}>
            มาตรการรวม:{' '}
            <strong className="font-mono tabular-nums">{totalMeasures}</strong>
          </span>
          <span className={totalAlcohol !== totalPatients ? 'text-amber-700' : 'text-slate-600'}>
            สุรารวม:{' '}
            <strong className="font-mono tabular-nums">{totalAlcohol}</strong>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
          {/* Group 1: Overall Injured & Dead */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 pb-1.5 border-b border-slate-200">
              1. ยอดรวมผู้บาดเจ็บและผู้เสียชีวิต (ทุกพื้นที่ในเวรนี้)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <NumberCell
                label="ผู้บาดเจ็บ (ช)"
                value={counts.injuredMale}
                onChange={(v) => setField('injuredMale', v)}
              />
              <NumberCell
                label="ผู้บาดเจ็บ (ญ)"
                value={counts.injuredFemale}
                onChange={(v) => setField('injuredFemale', v)}
              />
              <NumberCell
                label="ผู้เสียชีวิต (ช)"
                value={counts.deadMale}
                onChange={(v) => setField('deadMale', v)}
              />
              <NumberCell
                label="ผู้เสียชีวิต (ญ)"
                value={counts.deadFemale}
                onChange={(v) => setField('deadFemale', v)}
              />
            </div>
          </div>

          {/* Group 2: อำเภอเมือง */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 pb-1.5 border-b border-slate-200">
              2. ผู้ป่วยในเขตอำเภอเมือง (บาดเจ็บ / เสียชีวิต / Admit / D/C)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <NumberCell
                label="อ.เมือง บาดเจ็บ (ช)"
                value={counts.mueangInjuredMale}
                onChange={(v) => setField('mueangInjuredMale', v)}
              />
              <NumberCell
                label="อ.เมือง บาดเจ็บ (ญ)"
                value={counts.mueangInjuredFemale}
                onChange={(v) => setField('mueangInjuredFemale', v)}
              />
              <NumberCell
                label="อ.เมือง เสียชีวิต (ช)"
                value={counts.mueangDeadMale}
                onChange={(v) => setField('mueangDeadMale', v)}
              />
              <NumberCell
                label="อ.เมือง เสียชีวิต (ญ)"
                value={counts.mueangDeadFemale}
                onChange={(v) => setField('mueangDeadFemale', v)}
              />
              <NumberCell
                label="Admit เมือง (ช)"
                value={counts.admitMueangMale}
                onChange={(v) => setField('admitMueangMale', v)}
              />
              <NumberCell
                label="Admit เมือง (ญ)"
                value={counts.admitMueangFemale}
                onChange={(v) => setField('admitMueangFemale', v)}
              />
              <NumberCell
                label="D/C เมือง (ช)"
                value={counts.dcMueangMale}
                onChange={(v) => setField('dcMueangMale', v)}
              />
              <NumberCell
                label="D/C เมือง (ญ)"
                value={counts.dcMueangFemale}
                onChange={(v) => setField('dcMueangFemale', v)}
              />
            </div>
          </div>

          {/* Group 3: Refer จาก รพช */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 pb-1.5 border-b border-slate-200">
              3. ผู้ป่วย Refer จาก รพช. (และสถานะสำหรับสรุปตารางที่ 2)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <NumberCell
                label="Refer รพช (ช)"
                value={counts.referMale}
                onChange={(v) => setField('referMale', v)}
              />
              <NumberCell
                label="Refer รพช (ญ)"
                value={counts.referFemale}
                onChange={(v) => setField('referFemale', v)}
              />
              <NumberCell
                label="Refer Admit"
                value={counts.referAdmit}
                onChange={(v) => setField('referAdmit', v)}
              />
              <NumberCell
                label="Refer D/C"
                value={counts.referDc}
                onChange={(v) => setField('referDc', v)}
              />
              <NumberCell
                label="Refer DEAD"
                value={counts.referDead}
                onChange={(v) => setField('referDead', v)}
              />
            </div>
          </div>

          {/* Group 4: พาหนะ */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 pb-1.5 border-b border-slate-200">
              4. จำแนกตามพาหนะ (รวม {totalVehicles} ราย)
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              <NumberCell
                label="เดินเท้า"
                value={counts.vehiclePedestrian}
                onChange={(v) => setField('vehiclePedestrian', v)}
              />
              <NumberCell
                label="จักรยาน"
                value={counts.vehicleBicycle}
                onChange={(v) => setField('vehicleBicycle', v)}
              />
              <NumberCell
                label="MC"
                value={counts.vehicleMC}
                onChange={(v) => setField('vehicleMC', v)}
              />
              <NumberCell
                label="เก๋ง"
                value={counts.vehicleCar}
                onChange={(v) => setField('vehicleCar', v)}
              />
              <NumberCell
                label="ปิกอัพ"
                value={counts.vehiclePickup}
                onChange={(v) => setField('vehiclePickup', v)}
              />
              <NumberCell
                label="อื่นๆ"
                value={counts.vehicleOther}
                onChange={(v) => setField('vehicleOther', v)}
              />
            </div>
          </div>

          {/* Group 5: มาตรการ & สุรา */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900 pb-1.5 border-b border-slate-200">
                5. มาตรการป้องกัน
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <NumberCell
                  label="ไม่ใส่/ไม่คาด"
                  value={counts.measureNone}
                  onChange={(v) => setField('measureNone', v)}
                />
                <NumberCell
                  label="ใส่หมวก"
                  value={counts.measureHelmet}
                  onChange={(v) => setField('measureHelmet', v)}
                />
                <NumberCell
                  label="เข็มขัด"
                  value={counts.measureBelt}
                  onChange={(v) => setField('measureBelt', v)}
                />
                <NumberCell
                  label="ไม่ทราบ"
                  value={counts.measureUnknown}
                  onChange={(v) => setField('measureUnknown', v)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900 pb-1.5 border-b border-slate-200">
                6. การดื่มสุรา
              </h3>
              <div className="grid grid-cols-3 gap-3">
                <NumberCell
                  label="ดื่ม"
                  value={counts.alcoholYes}
                  onChange={(v) => setField('alcoholYes', v)}
                />
                <NumberCell
                  label="ไม่ดื่ม"
                  value={counts.alcoholNo}
                  onChange={(v) => setField('alcoholNo', v)}
                />
                <NumberCell
                  label="ไม่ทราบ"
                  value={counts.alcoholUnknown}
                  onChange={(v) => setField('alcoholUnknown', v)}
                />
              </div>
            </div>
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
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึกยอดประจำเวร'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
