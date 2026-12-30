import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ALCOHOL_LABELS,
  AlcoholCode,
  deriveTimeSlotFromTime,
  DETAILED_VEHICLE_LABELS,
  DetailedVehicleCode,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  GenderCode,
  INJURED_ROLE_LABELS,
  InjuredRoleCode,
  mapDetailedVehicleToFormVehicle,
  mapTransportByToChannel,
  ORIGIN_LABELS,
  OriginCode,
  OUTCOME_LABELS,
  OutcomeCode,
  PatientCaseInput,
  REFER_STATUS_LABELS,
  ReferStatusCode,
  ROAD_TYPE_LABELS,
  RoadTypeCode,
  SAFETY_LABELS,
  SafetyMeasureCode,
  ShiftCode,
  TIME_SLOT_LABELS,
  TimeSlotCode,
  TRANSPORT_BY_LABELS,
  TransportByCode,
  TREATMENT_OUTCOME_LABELS,
  TreatmentOutcomeCode,
  TRIAGE_LABELS,
  TriageLevelCode,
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
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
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

const DETAILED_VEHICLE_KEYS = Object.keys(DETAILED_VEHICLE_LABELS) as DetailedVehicleCode[];

export function PatientCaseModal({ open, onClose, onSubmit }: PatientCaseModalProps) {
  const [campaignDay, setCampaignDay] = useState(1);
  const [shiftCode, setShiftCode] = useState<ShiftCode>('M');
  const [incidentTime, setIncidentTime] = useState('');
  const [gender, setGender] = useState<GenderCode>('M');
  const [ageInput, setAgeInput] = useState('');
  const [origin, setOrigin] = useState<OriginCode>('mueang');
  const [injuredRole, setInjuredRole] = useState<InjuredRoleCode>('driver');
  const [roadType, setRoadType] = useState<RoadTypeCode>('highway');
  const [injuredVehicleDetail, setInjuredVehicleDetail] = useState<DetailedVehicleCode>('mc');
  const [counterpartVehicle, setCounterpartVehicle] = useState<DetailedVehicleCode>('none');
  const [safetyMeasure, setSafetyMeasure] = useState<SafetyMeasureCode>('none');
  const [alcohol, setAlcohol] = useState<AlcoholCode>('no');
  const [transportBy, setTransportBy] = useState<TransportByCode>('foundation');
  const [outcome, setOutcome] = useState<OutcomeCode>('dc');
  const [referStatus, setReferStatus] = useState<ReferStatusCode>('none');
  const [referDestination, setReferDestination] = useState('');
  const [treatmentOutcome, setTreatmentOutcome] = useState<TreatmentOutcomeCode>('recovered');
  const [treatmentDaysInput, setTreatmentDaysInput] = useState('');
  const [timeSlot, setTimeSlot] = useState<TimeSlotCode>('06_12');
  const [triageLevel, setTriageLevel] = useState<TriageLevelCode>('urgent');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAgeInput('');
    setIncidentTime('');
    setReferDestination('');
    setTreatmentDaysInput('');
    setNote('');
  }, [open]);

  const handleShiftChange = (nextShift: ShiftCode) => {
    setShiftCode(nextShift);
    if (!incidentTime) {
      if (nextShift === 'D') setTimeSlot('00_06');
      else if (nextShift === 'M') setTimeSlot('06_12');
      else setTimeSlot('18_24');
    }
  };

  const handleIncidentTimeChange = (val: string) => {
    setIncidentTime(val);
    const derived = deriveTimeSlotFromTime(val);
    if (derived) {
      setTimeSlot(derived);
    }
  };

  const handleOutcomeChange = (nextOutcome: OutcomeCode) => {
    setOutcome(nextOutcome);
    if (nextOutcome === 'dead') {
      if (!treatmentOutcome.startsWith('dead_')) {
        setTreatmentOutcome('dead_er');
      }
      setTriageLevel('critical');
    } else if (nextOutcome === 'dc') {
      setTreatmentOutcome('recovered');
    } else if (nextOutcome === 'admit' && treatmentOutcome.startsWith('dead_')) {
      setTreatmentOutcome('unknown');
    }
  };

  const handleTreatmentOutcomeChange = (next: TreatmentOutcomeCode) => {
    setTreatmentOutcome(next);
    if (next.startsWith('dead_')) {
      setOutcome('dead');
    } else if (outcome === 'dead') {
      setOutcome(next === 'recovered' ? 'dc' : 'admit');
    }
  };

  const handleInjuredRoleChange = (nextRole: InjuredRoleCode) => {
    setInjuredRole(nextRole);
    if (nextRole === 'pedestrian') {
      setInjuredVehicleDetail('none');
    } else if (injuredVehicleDetail === 'none') {
      setInjuredVehicleDetail('mc');
    }
  };

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const parsedAge = ageInput.trim() === '' ? undefined : Number(ageInput);
      const parsedDays =
        treatmentDaysInput.trim() === '' ? undefined : Number(treatmentDaysInput);
      const mappedVehicle = mapDetailedVehicleToFormVehicle(injuredVehicleDetail);
      const mappedTransportChannel = mapTransportByToChannel(transportBy, origin);

      await onSubmit({
        campaignDay,
        shiftCode,
        incidentTime: incidentTime.trim() || undefined,
        gender,
        age:
          parsedAge !== undefined && Number.isFinite(parsedAge)
            ? Math.max(0, Math.min(120, Math.round(parsedAge)))
            : undefined,
        origin,
        injuredRole,
        roadType,
        vehicle: mappedVehicle,
        injuredVehicleDetail,
        counterpartVehicle,
        safetyMeasure,
        alcohol,
        transportBy,
        transportChannel: mappedTransportChannel,
        outcome,
        referStatus,
        referDestination: referStatus !== 'none' ? referDestination.trim() : undefined,
        treatmentOutcome,
        treatmentDays:
          parsedDays !== undefined && Number.isFinite(parsedDays)
            ? Math.max(0, Math.min(365, Math.round(parsedDays)))
            : undefined,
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
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="patient-case-title" className="text-base font-semibold text-slate-900">
              บันทึกข้อมูลผู้บาดเจ็บอุบัติเหตุจราจร (+1 ราย)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ครบทุกช่องตามแบบฟอร์มโรงพยาบาลศูนย์บุรีรัมย์ · อัปเดตแดชบอร์ด ตารางที่ 1 และตารางที่ 2 อัตโนมัติ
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
          {/* Section 1: วันที่ เวร เวลา เพศ อายุ */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-blue-900 border-b border-slate-100 pb-1.5">
              1. ข้อมูลเวลาและผู้บาดเจ็บ (ไม่ระบุชื่อ-สกุลเพื่อคุ้มครองข้อมูลส่วนบุคคล)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  ข้อมูลประจำวันที่
                </label>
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

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  เวลาเกิดเหตุ / รับตัว
                </label>
                <input
                  type="time"
                  value={incidentTime}
                  onChange={(e) => handleIncidentTimeChange(e.target.value)}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <SegmentedGroup
                  label="เวรที่รับผู้ป่วย"
                  value={shiftCode}
                  onChange={handleShiftChange}
                  options={ER_SHIFTS.map((s) => ({ value: s.code, label: s.fullLabel }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  อายุ (ปี)
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  placeholder="เช่น 28"
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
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
                onChange={setOrigin}
                options={[
                  { value: 'mueang', label: ORIGIN_LABELS.mueang },
                  { value: 'refer', label: ORIGIN_LABELS.refer },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SegmentedGroup
                label="สถานะของผู้บาดเจ็บ"
                value={injuredRole}
                onChange={handleInjuredRoleChange}
                options={(Object.keys(INJURED_ROLE_LABELS) as InjuredRoleCode[]).map((key) => ({
                  value: key,
                  label: INJURED_ROLE_LABELS[key],
                }))}
              />

              <SegmentedGroup
                label="ถนนที่เกิดเหตุ"
                value={roadType}
                onChange={setRoadType}
                options={(Object.keys(ROAD_TYPE_LABELS) as RoadTypeCode[]).map((key) => ({
                  value: key,
                  label: ROAD_TYPE_LABELS[key],
                }))}
              />
            </div>
          </div>

          {/* Section 2: ยานพาหนะ ผู้บาดเจ็บ & คู่กรณี + มาตรการ + สุรา */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h3 className="text-xs font-bold text-blue-900 border-b border-slate-100 pb-1.5">
              2. ยานพาหนะ (ผู้บาดเจ็บ / คู่กรณี) และพฤติกรรมเสี่ยง
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  ยานพาหนะ — ผู้บาดเจ็บ
                </label>
                <select
                  value={injuredVehicleDetail}
                  onChange={(e) => setInjuredVehicleDetail(e.target.value as DetailedVehicleCode)}
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {DETAILED_VEHICLE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {DETAILED_VEHICLE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  ยานพาหนะ — คู่กรณี
                </label>
                <select
                  value={counterpartVehicle}
                  onChange={(e) => setCounterpartVehicle(e.target.value as DetailedVehicleCode)}
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {DETAILED_VEHICLE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {key === 'none' ? 'ไม่มีคู่กรณี (ล้มเอง / เสียหลัก)' : DETAILED_VEHICLE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SegmentedGroup
                label="มาตรการ (ใส่หมวก / คาดเข็มขัด)"
                value={safetyMeasure}
                onChange={setSafetyMeasure}
                options={(Object.keys(SAFETY_LABELS) as SafetyMeasureCode[]).map((key) => ({
                  value: key,
                  label: SAFETY_LABELS[key],
                }))}
              />

              <SegmentedGroup
                label="การดื่มสุรา"
                value={alcohol}
                onChange={setAlcohol}
                options={(Object.keys(ALCOHOL_LABELS) as AlcoholCode[]).map((key) => ({
                  value: key,
                  label: ALCOHOL_LABELS[key],
                }))}
              />
            </div>
          </div>

          {/* Section 3: การนำส่ง ช่วงเวลา และระดับความรุนแรง */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h3 className="text-xs font-bold text-blue-900 border-b border-slate-100 pb-1.5">
              3. การนำส่ง ช่วงเวลา และความรุนแรง (Triage)
            </h3>

            <SegmentedGroup
              label="การนำส่ง (6 ประเภทตามแบบฟอร์ม รพ.ศูนย์บุรีรัมย์)"
              value={transportBy}
              onChange={setTransportBy}
              options={(Object.keys(TRANSPORT_BY_LABELS) as TransportByCode[]).map((key) => ({
                value: key,
                label: TRANSPORT_BY_LABELS[key],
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

          {/* Section 4: Admit, Refer, ผลการรักษา และจำนวนวันที่รักษา */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h3 className="text-xs font-bold text-blue-900 border-b border-slate-100 pb-1.5">
              4. สถานะ Admit · Refer · ผลการรักษา และวันนอนรักษา
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SegmentedGroup
                label="สถานะ (Admit / D/C / DEAD)"
                value={outcome}
                onChange={handleOutcomeChange}
                options={[
                  { value: 'dc', label: `${OUTCOME_LABELS.dc} (ไม่ Admit)` },
                  { value: 'admit', label: `${OUTCOME_LABELS.admit} (นอน รพ.)` },
                  { value: 'dead', label: `${OUTCOME_LABELS.dead} (เสียชีวิต)` },
                ]}
              />

              <SegmentedGroup
                label="การส่งต่อ (Refer)"
                value={referStatus}
                onChange={setReferStatus}
                options={(Object.keys(REFER_STATUS_LABELS) as ReferStatusCode[]).map((key) => ({
                  value: key,
                  label: REFER_STATUS_LABELS[key],
                }))}
              />
            </div>

            {referStatus !== 'none' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  ส่งต่อไปยัง ร.พ. (ระบุชื่อโรงพยาบาลปลายทาง)
                </label>
                <input
                  type="text"
                  value={referDestination}
                  onChange={(e) => setReferDestination(e.target.value)}
                  maxLength={100}
                  placeholder="เช่น รพ.มหาราชนครราชสีมา, รพ.ศรีนครินทร์..."
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  ผลการรักษา (8 ระดับตามแบบฟอร์ม)
                </label>
                <select
                  value={treatmentOutcome}
                  onChange={(e) =>
                    handleTreatmentOutcomeChange(e.target.value as TreatmentOutcomeCode)
                  }
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {(Object.keys(TREATMENT_OUTCOME_LABELS) as TreatmentOutcomeCode[]).map((key) => (
                    <option key={key} value={key}>
                      {TREATMENT_OUTCOME_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  จำนวนวันที่รักษา (วัน)
                </label>
                <input
                  type="number"
                  min={0}
                  max={365}
                  value={treatmentDaysInput}
                  onChange={(e) => setTreatmentDaysInput(e.target.value)}
                  placeholder="เช่น 1"
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  บันทึกย่อเพิ่มเติม (ไม่ระบุชื่อ-สกุลผู้ป่วย)
                </label>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {note.length}/300
                </span>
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
