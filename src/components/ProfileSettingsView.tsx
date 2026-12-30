import React, { useEffect, useState } from 'react';
import { Check, Lock, LogIn, Save, Trash2 } from 'lucide-react';
import {
  CAMPAIGN_DAYS,
  FIELD_LIMITS,
  PROVINCES_BY_REGION,
  Region,
  REGIONS,
  UserProfile,
} from '../types/report';

interface ProfileSettingsViewProps {
  isSignedIn: boolean;
  onRequestSignIn: () => void;
  profile: UserProfile | null;
  email: string | null | undefined;
  isAdmin: boolean;
  shiftsCount: number;
  casesCount: number;
  emsDispatchCount?: number;
  hasSummaryRemarks: boolean;
  clearing: boolean;
  onSaveProfile: (input: {
    displayName: string;
    agency: string;
    province: string;
    region: Region;
  }) => Promise<void>;
  onClearAllData: () => Promise<void>;
}

export function ProfileSettingsView({
  isSignedIn,
  onRequestSignIn,
  profile,
  email,
  isAdmin,
  shiftsCount,
  casesCount,
  emsDispatchCount = 0,
  hasSummaryRemarks,
  clearing,
  onSaveProfile,
  onClearAllData,
}: ProfileSettingsViewProps) {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [agency, setAgency] = useState(profile?.agency || 'งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์');
  const [region, setRegion] = useState<Region>(profile?.region || 'ตะวันออกเฉียงเหนือ');
  const [province, setProvince] = useState(profile?.province || 'บุรีรัมย์');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setAgency(profile.agency);
    setRegion(profile.region);
    setProvince(profile.province);
  }, [profile]);

  const provincesInRegion = PROVINCES_BY_REGION[region] || ['กรุงเทพมหานคร'];

  const handleRegionChange = (nextRegion: Region) => {
    setRegion(nextRegion);
    const list = PROVINCES_BY_REGION[nextRegion];
    if (!list.includes(province)) setProvince(list[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !agency.trim()) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveProfile({
        displayName: displayName.trim(),
        agency: agency.trim(),
        province,
        region,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const hasDataToClear =
    shiftsCount > 0 || casesCount > 0 || emsDispatchCount > 0 || hasSummaryRemarks;

  const handleClearAll = async () => {
    setClearedNotice(false);
    await onClearAllData();
    setConfirmClear(false);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">ตั้งค่าบัญชีเจ้าหน้าที่และชุดข้อมูล</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          กำหนดค่าเริ่มต้นของหน่วยงานและจังหวัดประจำตัว เพื่อความรวดเร็วในการบันทึกรายงานภาคสนาม
        </p>
      </div>

      {!isSignedIn ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                เข้าสู่ระบบเจ้าหน้าที่เพื่อแก้ไขข้อมูลและตั้งค่าบัญชี
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                ขณะนี้คุณกำลังใช้งานในโหมดดูรายงาน การตั้งค่าบัญชีเจ้าหน้าที่และการจัดการชุดข้อมูลปีใหม่ 2570 สงวนสิทธิ์เฉพาะเจ้าหน้าที่ที่เข้าสู่ระบบแล้วเท่านั้น
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            เข้าสู่ระบบเจ้าหน้าที่
          </button>
        </div>
      ) : (
        <>
          {/* Officer Profile Form */}
          <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">ข้อมูลเจ้าหน้าที่ผู้รายงาน</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              อีเมลบัญชี: {email || '-'} · บทบาท:{' '}
              <span className="font-medium text-slate-800">
                {isAdmin ? 'ผู้ดูแลระบบศูนย์รายงานกลาง' : 'เจ้าหน้าที่รายงานภาคสนาม'}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ชื่อ-นามสกุล เจ้าหน้าที่
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={FIELD_LIMITS.displayNameMax}
              required
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              หน่วยงาน / ศูนย์ปฏิบัติการ
            </label>
            <input
              type="text"
              value={agency}
              onChange={(e) => setAgency(e.target.value)}
              maxLength={FIELD_LIMITS.agencyMax}
              required
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              ภูมิภาคประจำพื้นที่
            </label>
            <select
              value={region}
              onChange={(e) => handleRegionChange(e.target.value as Region)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              จังหวัดประจำพื้นที่
            </label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {provincesInRegion.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-4">
          <div className="text-xs text-emerald-700 font-medium">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                บันทึกข้อมูลเจ้าหน้าที่เรียบร้อยแล้ว
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
          </button>
        </div>
      </form>

      {/* 2570 Data Management */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              จัดการข้อมูลรอบเทศกาลปีใหม่ 2570
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              ปัจจุบันบันทึกข้อมูลปีใหม่ 2570 แล้ว{' '}
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {shiftsCount}
              </span>{' '}
              เวร,{' '}
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {casesCount}
              </span>{' '}
              เคสรายบุคคล และ{' '}
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {emsDispatchCount}
              </span>{' '}
              เวร 1669 (การล้างข้อมูลจะไม่กระทบข้อมูลอ้างอิงปีใหม่ 2569)
            </p>
          </div>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={clearing || !hasDataToClear}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              ล้างข้อมูลปีใหม่ 2570 ทั้งหมด
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                disabled={clearing}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={clearing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {clearing ? 'กำลังล้างข้อมูล...' : 'ยืนยันลบข้อมูลทั้งหมด'}
              </button>
            </div>
          )}
        </div>
        {clearedNotice && (
          <p className="text-xs font-medium text-emerald-700">
            ล้างข้อมูลรอบเทศกาลปีใหม่ 2570 ทั้งหมดเรียบร้อยแล้ว
          </p>
        )}
      </div>
        </>
      )}

      {/* Campaign Schedule Reference */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-3">
          ปฏิทินรอบรายงานช่วงควบคุมเข้มข้น 7 วัน (ปีใหม่ 2570)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {CAMPAIGN_DAYS.map((day) => (
            <div
              key={day.day}
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs"
            >
              <p className="font-semibold text-slate-900">วันที่ {day.day}</p>
              <p className="font-mono text-slate-600 tabular-nums mt-0.5">{day.dateCode}</p>
              <p className="text-slate-500 mt-0.5">{day.shortLabel}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
