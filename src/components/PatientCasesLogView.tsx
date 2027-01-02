import { useMemo, useState } from 'react';
import { FileImage, Plus, Trash2 } from 'lucide-react';
import {
  ALCOHOL_LABELS,
  DETAILED_VEHICLE_LABELS,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  ErPatientCase,
  INJURED_ROLE_LABELS,
  ORIGIN_LABELS,
  OUTCOME_LABELS,
  REFER_STATUS_LABELS,
  ROAD_TYPE_LABELS,
  SAFETY_LABELS,
  ShiftCode,
  TRANSPORT_BY_LABELS,
  TREATMENT_OUTCOME_LABELS,
  VEHICLE_LABELS,
} from '../types/erReport';

interface PatientCasesLogViewProps {
  cases: ErPatientCase[];
  currentUid: string | undefined;
  isAdmin: boolean;
  loading: boolean;
  onOpenNewCase: () => void;
  onOpenSampleImport?: () => void;
  onDeleteCase: (patientCase: ErPatientCase) => Promise<void>;
}

export function PatientCasesLogView({
  cases,
  currentUid,
  isAdmin,
  loading,
  onOpenNewCase,
  onOpenSampleImport,
  onDeleteCase,
}: PatientCasesLogViewProps) {
  const [dayFilter, setDayFilter] = useState<number | 'all'>('all');
  const [shiftFilter, setShiftFilter] = useState<ShiftCode | 'all'>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return cases.filter((c) => {
      if (dayFilter !== 'all' && c.campaignDay !== dayFilter) return false;
      if (shiftFilter !== 'all' && c.shiftCode !== shiftFilter) return false;
      return true;
    });
  }, [cases, dayFilter, shiftFilter]);

  const handleDelete = async (item: ErPatientCase) => {
    setDeleting(true);
    try {
      await onDeleteCase(item);
      setConfirmId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ทะเบียนบันทึกรายเคสผู้ป่วย (ไม่ระบุตัวตน)</h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            บันทึกแล้ว {cases.length.toLocaleString('th-TH')} รายการ · การเพิ่มหรือลบเคสจะปรับปรุงยอดตารางที่ 1 และตารางที่ 2 อัตโนมัติ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenSampleImport && (
            <button
              type="button"
              onClick={onOpenSampleImport}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileImage className="w-4 h-4" />
              นำเข้าจากภาพฟอร์ม 12 แผ่น (35 ราย)
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNewCase}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            บันทึกผู้ป่วย (+1 ราย)
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setShiftFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
              shiftFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            ทุกเวร
          </button>
          {ER_SHIFTS.map((s) => (
            <button
              key={s.code}
              type="button"
              onClick={() => setShiftFilter(s.code)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                shiftFilter === s.code ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {s.fullLabel}
            </button>
          ))}
        </div>

        <select
          value={dayFilter}
          onChange={(e) => setDayFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        >
          <option value="all">ทุกวัน (29 ธ.ค. – 4 ม.ค.)</option>
          {ER_CAMPAIGN_DAYS.map((d) => (
            <option key={d.day} value={d.day}>
              วันที่ {d.day} · {d.form1Label}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-11 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">ยังไม่มีรายการเคสผู้ป่วยที่บันทึกทีละราย</p>
            <p className="text-xs text-slate-500">
              กด &quot;บันทึกผู้ป่วย (+1 ราย)&quot; เมื่อมีผู้ป่วยอุบัติเหตุจราจรเข้ารับการรักษา หรือกรอกยอดรวมรายเวรโดยตรงในตารางที่ 1
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="text-left py-3 px-4 whitespace-nowrap">รหัสเคส</th>
                  <th className="text-left py-3 px-3 whitespace-nowrap">วัน / เวร / เวลา</th>
                  <th className="text-left py-3 px-3 whitespace-nowrap">ผู้บาดเจ็บ / ถนน</th>
                  <th className="text-left py-3 px-3 whitespace-nowrap">พาหนะ / คู่กรณี</th>
                  <th className="text-left py-3 px-3 whitespace-nowrap">การนำส่ง / มาตรการ</th>
                  <th className="text-left py-3 px-3 whitespace-nowrap">สถานะ / ผลการรักษา</th>
                  <th className="text-left py-3 px-3">บันทึกย่อ</th>
                  <th className="text-right py-3 px-4 whitespace-nowrap">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const dayLabel =
                    ER_CAMPAIGN_DAYS.find((d) => d.day === item.campaignDay)?.form2Label ||
                    item.reportDate;
                  const shiftLabel =
                    ER_SHIFTS.find((s) => s.code === item.shiftCode)?.shortLabel || item.shiftCode;
                  const canDelete = isAdmin || currentUid === item.reporterUid;
                  const vehicleText = item.injuredVehicleDetail
                    ? DETAILED_VEHICLE_LABELS[item.injuredVehicleDetail]
                    : VEHICLE_LABELS[item.vehicle];
                  const counterpartText = item.counterpartVehicle
                    ? item.counterpartVehicle === 'none'
                      ? 'ล้มเอง/ไม่มี'
                      : DETAILED_VEHICLE_LABELS[item.counterpartVehicle]
                    : null;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors align-top">
                      <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap">
                        {item.caseCode}
                      </td>
                      <td className="py-3 px-3 text-xs tabular-nums whitespace-nowrap">
                        <div className="font-medium text-slate-900">
                          {dayLabel}
                          <span className="text-slate-400 mx-1">·</span>
                          เวร {shiftLabel}
                        </div>
                        {item.incidentTime && (
                          <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                            เวลา {item.incidentTime} น.
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <div className="font-medium text-slate-900 tabular-nums">
                          {item.gender === 'M' ? 'ชาย (ช)' : 'หญิง (ญ)'}
                          {typeof item.age === 'number' && (
                            <>
                              <span className="text-slate-400 mx-1">·</span>
                              {item.age} ปี
                            </>
                          )}
                          <span className="text-slate-400 mx-1">·</span>
                          <span className="font-normal text-slate-600">
                            {ORIGIN_LABELS[item.origin]}
                          </span>
                        </div>
                        {(item.injuredRole || item.roadType) && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.injuredRole ? INJURED_ROLE_LABELS[item.injuredRole] : ''}
                            {item.injuredRole && item.roadType ? ' · ' : ''}
                            {item.roadType ? `ถนน${ROAD_TYPE_LABELS[item.roadType]}` : ''}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-800 whitespace-nowrap">
                        <div className="font-medium">{vehicleText}</div>
                        {counterpartText && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            คู่กรณี: {counterpartText}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <div>
                          <span className="text-slate-700">{SAFETY_LABELS[item.safetyMeasure]}</span>
                          <span className="text-slate-400 mx-1">·</span>
                          <span
                            className={
                              item.alcohol === 'yes'
                                ? 'text-amber-700 font-medium'
                                : 'text-slate-600'
                            }
                          >
                            สุรา: {ALCOHOL_LABELS[item.alcohol]}
                          </span>
                        </div>
                        {item.transportBy && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            นำส่ง: {TRANSPORT_BY_LABELS[item.transportBy]}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <div className="font-medium">
                          <span
                            className={
                              item.outcome === 'dead'
                                ? 'text-red-700'
                                : item.outcome === 'admit'
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                            }
                          >
                            {OUTCOME_LABELS[item.outcome]}
                          </span>
                          {item.treatmentOutcome && (
                            <span className="text-slate-600 font-normal">
                              {' '}
                              · {TREATMENT_OUTCOME_LABELS[item.treatmentOutcome]}
                            </span>
                          )}
                        </div>
                        {(item.referStatus && item.referStatus !== 'none') ||
                        typeof item.treatmentDays === 'number' ? (
                          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                            {item.referStatus && item.referStatus !== 'none'
                              ? `${REFER_STATUS_LABELS[item.referStatus]}${item.referDestination ? ` (${item.referDestination})` : ''}`
                              : ''}
                            {item.referStatus &&
                            item.referStatus !== 'none' &&
                            typeof item.treatmentDays === 'number'
                              ? ' · '
                              : ''}
                            {typeof item.treatmentDays === 'number'
                              ? `รักษา ${item.treatmentDays} วัน`
                              : ''}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 max-w-[200px] truncate">
                        {item.note || '-'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={() => handleDelete(item)}
                              className="px-2 py-1 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded cursor-pointer"
                            >
                              ยืนยันลบ
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="px-2 py-1 text-xs text-slate-600 bg-slate-100 rounded cursor-pointer"
                            >
                              ยกเลิก
                            </button>
                          </div>
                        ) : (
                          canDelete && (
                            <button
                              type="button"
                              onClick={() => setConfirmId(item.id)}
                              title="ลบเคสและลดยอดออกจากตาราง"
                              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
