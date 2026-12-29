import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ALCOHOL_LABELS,
  AlcoholCode,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  ErVehicleCode,
  GenderCode,
  ORIGIN_LABELS,
  OriginCode,
  OUTCOME_LABELS,
  OutcomeCode,
  PatientCaseInput,
  SAFETY_LABELS,
  SafetyMeasureCode,
  ShiftCode,
  TIME_SLOT_LABELS,
  TimeSlotCode,
  TRANSPORT_LABELS,
  TransportChannelCode,
  TRIAGE_LABELS,
  TriageLevelCode,
  VEHICLE_LABELS,
} from '../types/erReport';

interface PatientCaseModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PatientCaseInput) => Promise<void>;
}

function SegmentedGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <span className="block text-xs font-medium text-slate-700 mb-1.5">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              value === opt.value
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PatientCaseModal({ open, onClose, onSubmit }: PatientCaseModalProps) {
  const [campaignDay, setCampaignDay] = useState(1);
  const [shiftCode, setShiftCode] = useState<ShiftCode>('M');
  const [gender, setGender] = useState<GenderCode>('M');
  const [origin, setOrigin] = useState<OriginCode>('mueang');
  const [outcome, setOutcome] = useState<OutcomeCode>('dc');
  const [vehicle, setVehicle] = useState<ErVehicleCode>('mc');
  const [safetyMeasure, setSafetyMeasure] = useState<SafetyMeasureCode>('none');
  const [alcohol, setAlcohol] = useState<AlcoholCode>('no');
  const [transportChannel, setTransportChannel] = useState<TransportChannelCode>('rescue');
  const [timeSlot, setTimeSlot] = useState<TimeSlotCode>('06_12');
  const [triageLevel, setTriageLevel] = useState<TriageLevelCode>('urgent');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNote('');
  }, [open]);

  const handleShiftChange = (nextShift: ShiftCode) => {
    setShiftCode(nextShift);
    if (nextShift === 'D') setTimeSlot('00_06');
    else if (nextShift === 'M') setTimeSlot('06_12');
    else setTimeSlot('18_24');
  };

  const handleOriginChange = (nextOrigin: OriginCode) => {
    setOrigin(nextOrigin);
    if (nextOrigin === 'refer') setTransportChannel('refer');
    else if (transportChannel === 'refer') setTransportChannel('rescue');
  };

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        campaignDay,
        shiftCode,
        gender,
        origin,
        outcome,
        vehicle,
        safetyMeasure,
        alcohol,
        transportChannel,
        timeSlot,
        triageLevel,
        note,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-case-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="patient-case-title" className="text-base font-semibold text-slate-900">
              บันทึกผู้ป่วยอุบัติเหตุจราจร (+1 ราย)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ระบบจะเพิ่มยอดลงในตารางที่ 1 (รายเวร) และตารางที่ 2 (สรุปยอด รพ.บุรีรัมย์) อัตโนมัติ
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

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">วันที่</label>
              <select
                value={campaignDay}
                onChange={(e) => setCampaignDay(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {ER_CAMPAIGN_DAYS.map((d) => (
                  <option key={d.day} value={d.day}>
                    วันที่ {d.day} · {d.form1Label}
                  </option>
                ))}
              </select>
            </div>

            <SegmentedGroup
              label="เวรที่รับผู้ป่วย"
              value={shiftCode}
              onChange={handleShiftChange}
              options={ER_SHIFTS.map((s) => ({ value: s.code, label: s.fullLabel }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SegmentedGroup
              label="เพศ"
              value={gender}
              onChange={setGender}
              options={[
                { value: 'M', label: 'ชาย (ช)' },
                { value: 'F', label: 'หญิง (ญ)' },
              ]}
            />

            <SegmentedGroup
              label="พื้นที่ / แหล่งที่มา"
              value={origin}
              onChange={handleOriginChange}
              options={[
                { value: 'mueang', label: ORIGIN_LABELS.mueang },
                { value: 'refer', label: ORIGIN_LABELS.refer },
              ]}
            />
          </div>

          <SegmentedGroup
            label="สถานะการรักษา (ตารางที่ 1 & 2)"
            value={outcome}
            onChange={setOutcome}
            options={[
              { value: 'dc', label: `${OUTCOME_LABELS.dc} (กลับบ้าน)` },
              { value: 'admit', label: `${OUTCOME_LABELS.admit} (นอน รพ.)` },
              { value: 'dead', label: `${OUTCOME_LABELS.dead} (เสียชีวิต)` },
            ]}
          />

          <SegmentedGroup
            label="พาหนะ"
            value={vehicle}
            onChange={setVehicle}
            options={(Object.keys(VEHICLE_LABELS) as ErVehicleCode[]).map((key) => ({
              value: key,
              label: VEHICLE_LABELS[key],
            }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SegmentedGroup
              label="มาตรการป้องกัน"
              value={safetyMeasure}
              onChange={setSafetyMeasure}
              options={(Object.keys(SAFETY_LABELS) as SafetyMeasureCode[]).map((key) => ({
                value: key,
                label: SAFETY_LABELS[key],
              }))}
            />

            <SegmentedGroup
              label="สุรา"
              value={alcohol}
              onChange={setAlcohol}
              options={(Object.keys(ALCOHOL_LABELS) as AlcoholCode[]).map((key) => ({
                value: key,
                label: ALCOHOL_LABELS[key],
              }))}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-4">
            <SegmentedGroup
              label="ช่องทางการนำส่ง (แสดงในแดชบอร์ด)"
              value={transportChannel}
              onChange={setTransportChannel}
              options={(Object.keys(TRANSPORT_LABELS) as TransportChannelCode[]).map((key) => ({
                value: key,
                label: TRANSPORT_LABELS[key],
              }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SegmentedGroup
                label="ช่วงเวลาที่เกิดอุบัติเหตุ"
                value={timeSlot}
                onChange={setTimeSlot}
                options={(Object.keys(TIME_SLOT_LABELS) as TimeSlotCode[]).map((key) => ({
                  value: key,
                  label: TIME_SLOT_LABELS[key],
                }))}
              />

              <SegmentedGroup
                label="ระดับความรุนแรง (Triage)"
                value={triageLevel}
                onChange={setTriageLevel}
                options={(Object.keys(TRIAGE_LABELS) as TriageLevelCode[]).map((key) => ({
                  value: key,
                  label: TRIAGE_LABELS[key],
                }))}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-slate-700">
                บันทึกย่อเพิ่มเติม (ไม่ระบุชื่อ-สกุลผู้ป่วย)
              </label>
              <span className="text-xs font-mono text-slate-400 tabular-nums">{note.length}/300</span>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={300}
              placeholder="เช่น Refer จาก รพ.นางรอง, จุดเกิดเหตุแยกกระสัง..."
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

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
              disabled={submitting}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
            >
              {submitting ? 'กำลังบันทึก...' : 'บันทึกผู้ป่วยและอัปเดตตาราง'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
