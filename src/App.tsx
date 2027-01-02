import { useEffect, useState } from 'react';
import {
  ClipboardList,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Radio,
  Settings,
  Stethoscope,
  Table2,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfficerSignInModal } from './components/OfficerSignInModal';
import { EdCombinedDashboard } from './components/EdCombinedDashboard';
import { ErOverviewDashboard } from './components/ErOverviewDashboard';
import { Form1ShiftTableView } from './components/Form1ShiftTableView';
import { Form2SummaryTableView } from './components/Form2SummaryTableView';
import { PatientCasesLogView } from './components/PatientCasesLogView';
import { Ny2569ComparisonView } from './components/Ny2569ComparisonView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { ShiftEditModal } from './components/ShiftEditModal';
import { PatientCaseModal } from './components/PatientCaseModal';
import { EmsDispatchDashboard } from './components/EmsDispatchDashboard';
import { EmsDispatchTableView } from './components/EmsDispatchTableView';
import { EmsDispatchEditModal } from './components/EmsDispatchEditModal';
import { SampleFormImportModal } from './components/SampleFormImportModal';
import { useErCampaignData } from './hooks/useErCampaignData';
import { useEmsDispatchData } from './hooks/useEmsDispatchData';
import { HOSPITAL_LOGO_URL } from './lib/assets';
import {
  buildCaseInputsFromSelectedSheets,
  buildEmsDeltasFromSelectedSheets,
} from './data/samplePaperFormCases';
import {
  createEmptyShiftCounts,
  getErDateCodeForDay,
  getShiftId,
  ShiftCode,
} from './types/erReport';
import {
  createEmptyEmsDispatchCounts,
  EMS_COUNT_KEYS,
  EmsDispatchCounts,
} from './types/emsDispatch';

type ActiveTab =
  | 'combined'
  | 'overview'
  | 'form1'
  | 'form2'
  | 'ems1669'
  | 'ny2569'
  | 'cases'
  | 'settings';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: typeof LayoutDashboard }> = [
  {
    id: 'combined',
    label: 'เวชศาสตร์ฉุกเฉิน โรงพยาบาลบุรีรัมย์ (แดชบอร์ดรวม)',
    icon: Stethoscope,
  },
  { id: 'overview', label: 'ภาพรวมและกราฟ ER อุบัติเหตุจราจร', icon: LayoutDashboard },
  { id: 'form1', label: 'ตารางที่ 1 (รายเวร ด/ช/บ)', icon: Table2 },
  { id: 'form2', label: 'ตารางที่ 2 (สรุป รพ.บุรีรัมย์)', icon: FileSpreadsheet },
  {
    id: 'ems1669',
    label: 'สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์',
    icon: Radio,
  },
  { id: 'ny2569', label: 'ข้อมูลปี 2569 / เปรียบเทียบ', icon: History },
  { id: 'cases', label: 'ทะเบียนรายเคส (+1)', icon: ClipboardList },
  { id: 'settings', label: 'ตั้งค่าและจัดการข้อมูล', icon: Settings },
];

const TAB_BREADCRUMB: Record<ActiveTab, string> = {
  combined: 'เวชศาสตร์ฉุกเฉิน โรงพยาบาลบุรีรัมย์ · EMERGENCY DEPARTMENT BURIRAM HOSPITAL',
  overview: 'ภาพรวมผู้ป่วยอุบัติเหตุจราจร (ER)',
  form1: 'ตารางที่ 1 · ตารางสรุปผู้ป่วยรายเวร (ด/ช/บ)',
  form2: 'ตารางที่ 2 · ตารางสรุปยอด รพ.บุรีรัมย์',
  ems1669: 'สรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์',
  ny2569: 'ข้อมูลปีใหม่ 2569 และเปรียบเทียบปี 2570',
  cases: 'ทะเบียนบันทึกรายเคสผู้ป่วย',
  settings: 'ตั้งค่าเจ้าหน้าที่และชุดข้อมูล',
};

type PendingAuthAction =
  | { type: 'newCase' }
  | { type: 'sampleImport' }
  | { type: 'editShift'; day: number; shiftCode: ShiftCode }
  | { type: 'editEmsDispatch'; day: number; shiftCode: ShiftCode }
  | null;

function WorkspaceApp() {
  const {
    user,
    profile,
    authReady,
    isAdmin,
    signingIn,
    authError,
    signIn,
    signInWithIdToken,
    signOut,
    saveProfile,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<ActiveTab>('combined');
  const [emsViewMode, setEmsViewMode] = useState<'dashboard' | 'table'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [caseModalOpen, setCaseModalOpen] = useState(false);
  const [sampleImportModalOpen, setSampleImportModalOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [signInActionDesc, setSignInActionDesc] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAuthAction>(null);

  const [editingShift, setEditingShift] = useState<{ day: number; shiftCode: ShiftCode } | null>(
    null,
  );
  const [editingEmsDispatch, setEditingEmsDispatch] = useState<{
    day: number;
    shiftCode: ShiftCode;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    if (!user) return;
    if (signInModalOpen) {
      setSignInModalOpen(false);
      setSignInActionDesc(null);
    }
    if (pendingAction) {
      const action = pendingAction;
      setPendingAction(null);
      if (action.type === 'newCase') {
        setCaseModalOpen(true);
      } else if (action.type === 'sampleImport') {
        setSampleImportModalOpen(true);
      } else if (action.type === 'editShift') {
        setEditingShift({ day: action.day, shiftCode: action.shiftCode });
      } else if (action.type === 'editEmsDispatch') {
        setEditingEmsDispatch({ day: action.day, shiftCode: action.shiftCode });
      }
    }
  }, [user, signInModalOpen, pendingAction]);

  const openSignInPrompt = (description?: string, nextAction: PendingAuthAction = null) => {
    setSignInActionDesc(description ?? null);
    setPendingAction(nextAction);
    setSignInModalOpen(true);
  };

  const handleOpenNewCase = () => {
    if (!user) {
      openSignInPrompt('บันทึกผู้ป่วยรายใหม่ (+1 ราย)', { type: 'newCase' });
      return;
    }
    setCaseModalOpen(true);
  };

  const handleOpenSampleImport = () => {
    if (!user) {
      openSignInPrompt('นำเข้าข้อมูลจากภาพแบบฟอร์มทั้ง 12 แผ่น (29–30 ธ.ค. 2569 · 35 ราย)', {
        type: 'sampleImport',
      });
      return;
    }
    setSampleImportModalOpen(true);
  };

  const handleEditShift = (day: number, shiftCode: ShiftCode) => {
    if (!user) {
      openSignInPrompt('แก้ไขยอดผู้ป่วยประจำเวรในตารางที่ 1', {
        type: 'editShift',
        day,
        shiftCode,
      });
      return;
    }
    setEditingShift({ day, shiftCode });
  };

  const handleEditEmsDispatch = (day: number, shiftCode: ShiftCode) => {
    if (!user) {
      openSignInPrompt(
        'บันทึกหรือแก้ไขข้อมูลสรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์',
        {
          type: 'editEmsDispatch',
          day,
          shiftCode,
        },
      );
      return;
    }
    setEditingEmsDispatch({ day, shiftCode });
  };

  const {
    shifts,
    shiftMap,
    cases,
    summaryNote,
    loading,
    clearing,
    saveShiftReport,
    addPatientCase,
    deletePatientCase,
    saveSummaryRemarks,
    clearAll2570Data,
  } = useErCampaignData(authReady, user?.uid, Boolean(user?.emailVerified), profile);

  const {
    dispatchReports,
    dispatchMap,
    loadingDispatch,
    saveEmsDispatchShift,
    clearEmsDispatchData,
  } = useEmsDispatchData(authReady, user?.uid, Boolean(user?.emailVerified), profile);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-blue-700 rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-600">กำลังเชื่อมต่อระบบรายงานผู้ป่วยอุบัติเหตุจราจร ปีใหม่ 2570...</p>
        </div>
      </div>
    );
  }

  const editingShiftInitialCounts = editingShift
    ? shiftMap.get(getShiftId(getErDateCodeForDay(editingShift.day), editingShift.shiftCode)) ||
      createEmptyShiftCounts()
    : createEmptyShiftCounts();

  const editingEmsReport = editingEmsDispatch
    ? dispatchMap.get(
        getShiftId(getErDateCodeForDay(editingEmsDispatch.day), editingEmsDispatch.shiftCode),
      )
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 no-print">
        <div className="py-4 px-3 flex items-center justify-center border-b border-slate-200">
          <img
            src={HOSPITAL_LOGO_URL}
            alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
            className="h-14 w-full object-contain"
          />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="เมนูหลัก">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-start gap-3 px-3 py-2.5 text-sm font-medium text-left leading-snug rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          {user ? (
            <>
              <div className="px-2">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {profile?.displayName || user.displayName || 'เจ้าหน้าที่ห้องฉุกเฉิน'}
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {profile?.agency || 'งานผู้ป่วยอุบัติเหตุและฉุกเฉิน รพ.บุรีรัมย์'}
                </p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                ออกจากระบบ
              </button>
            </>
          ) : (
            <>
              <div className="px-2">
                <p className="text-xs font-semibold text-slate-700">โหมดดูรายงานสาธารณะ</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  ดูกราฟและตารางได้ทันที เข้าสู่ระบบเมื่อต้องการบันทึกหรือแก้ไข
                </p>
              </div>
              <button
                type="button"
                onClick={() => openSignInPrompt()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                เข้าสู่ระบบเจ้าหน้าที่
              </button>
            </>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200">
            <div className="py-3.5 px-3 flex items-center justify-between gap-2 border-b border-slate-200">
              <img
                src={HOSPITAL_LOGO_URL}
                alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
                className="h-12 w-auto max-w-[205px] object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="ปิดเมนู"
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-start gap-3 px-3 py-2.5 text-sm font-medium text-left leading-snug rounded-lg ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              {user ? (
                <button
                  type="button"
                  onClick={signOut}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  ออกจากระบบ
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openSignInPrompt();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  เข้าสู่ระบบเจ้าหน้าที่
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 min-h-16 py-2.5 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="เปิดเมนูนำทาง"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-lg sm:text-xl lg:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                ศูนย์รายงานข้อมูลเทศกาลปีใหม่ 2570
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">
                {TAB_BREADCRUMB[activeTab]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!user && (
              <button
                type="button"
                onClick={() => openSignInPrompt()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>เข้าสู่ระบบเจ้าหน้าที่</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenNewCase}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>บันทึกผู้ป่วย (+1 ราย)</span>
            </button>
          </div>
        </header>

        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg no-print">
            {toastMessage}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto print:p-0 print:max-w-none">
          {activeTab === 'combined' && (
            <EdCombinedDashboard
              shifts={shifts}
              shiftMap={shiftMap}
              cases={cases}
              dispatchMap={dispatchMap}
              loading={loading || loadingDispatch}
              onOpenNewCase={handleOpenNewCase}
              onOpenEmsEntry={() => handleEditEmsDispatch(1, 'M')}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'overview' && (
            <ErOverviewDashboard
              shifts={shifts}
              shiftMap={shiftMap}
              cases={cases}
              loading={loading}
              onOpenNewCase={handleOpenNewCase}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'form1' && (
            <Form1ShiftTableView
              shiftMap={shiftMap}
              loading={loading}
              onEditShift={handleEditShift}
              onOpenNewCase={handleOpenNewCase}
            />
          )}

          {activeTab === 'form2' && (
            <Form2SummaryTableView
              shiftMap={shiftMap}
              summaryNote={summaryNote}
              loading={loading}
              isSignedIn={Boolean(user)}
              onRequestSignIn={() => openSignInPrompt('แก้ไขหมายเหตุในตารางสรุปยอด')}
              onSaveRemarks={async (remarks) => {
                if (!user) {
                  openSignInPrompt('แก้ไขหมายเหตุในตารางสรุปยอด');
                  return;
                }
                await saveSummaryRemarks(remarks);
                showToast('บันทึกหมายเหตุตารางสรุปยอดแล้ว');
              }}
              onEditShift={handleEditShift}
              onOpenNewCase={handleOpenNewCase}
            />
          )}

          {activeTab === 'ems1669' &&
            (emsViewMode === 'dashboard' ? (
              <EmsDispatchDashboard
                dispatchMap={dispatchMap}
                loading={loadingDispatch}
                onEditShift={handleEditEmsDispatch}
                onSwitchToTable={() => setEmsViewMode('table')}
                onOpenSampleImport={handleOpenSampleImport}
              />
            ) : (
              <EmsDispatchTableView
                dispatchMap={dispatchMap}
                loading={loadingDispatch}
                onEditShift={handleEditEmsDispatch}
                onSwitchToDashboard={() => setEmsViewMode('dashboard')}
                onOpenSampleImport={handleOpenSampleImport}
              />
            ))}

          {activeTab === 'ny2569' && (
            <Ny2569ComparisonView shifts2570={shifts} shiftMap2570={shiftMap} />
          )}

          {activeTab === 'cases' && (
            <PatientCasesLogView
              cases={cases}
              currentUid={user?.uid}
              isAdmin={isAdmin}
              loading={loading}
              onOpenNewCase={handleOpenNewCase}
              onOpenSampleImport={handleOpenSampleImport}
              onDeleteCase={async (item) => {
                if (!user) {
                  openSignInPrompt('ลบเคสผู้ป่วย');
                  return;
                }
                await deletePatientCase(item);
                showToast('ลบเคสและปรับยอดในตารางทั้ง 2 เรียบร้อยแล้ว');
              }}
            />
          )}

          {activeTab === 'settings' && (
            <ProfileSettingsView
              isSignedIn={Boolean(user)}
              onRequestSignIn={() => openSignInPrompt('ตั้งค่าบัญชีเจ้าหน้าที่และจัดการข้อมูล')}
              profile={profile}
              email={user?.email}
              isAdmin={isAdmin}
              shiftsCount={shifts.length}
              casesCount={cases.length}
              emsDispatchCount={dispatchReports.length}
              hasSummaryRemarks={Boolean(summaryNote?.remarks?.trim())}
              clearing={clearing}
              onSaveProfile={saveProfile}
              onClearAllData={async () => {
                if (!user) {
                  openSignInPrompt('ล้างข้อมูลรอบเทศกาลปีใหม่ 2570');
                  return;
                }
                await Promise.all([clearAll2570Data(isAdmin), clearEmsDispatchData(isAdmin)]);
                showToast('ล้างข้อมูลรอบเทศกาลปีใหม่ 2570 ทั้งหมดเรียบร้อยแล้ว');
              }}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <OfficerSignInModal
        open={signInModalOpen}
        onClose={() => {
          setSignInModalOpen(false);
          setSignInActionDesc(null);
          setPendingAction(null);
        }}
        onSignIn={signIn}
        onSignInWithIdToken={signInWithIdToken}
        signingIn={signingIn}
        error={authError}
        actionDescription={signInActionDesc}
      />
      <PatientCaseModal
        open={caseModalOpen}
        onClose={() => setCaseModalOpen(false)}
        onSubmit={async (data) => {
          await addPatientCase(data);
          showToast('บันทึกผู้ป่วยและอัปเดตตารางที่ 1 และตารางที่ 2 แล้ว');
        }}
      />

      <ShiftEditModal
        open={Boolean(editingShift)}
        campaignDay={editingShift?.day ?? 1}
        shiftCode={editingShift?.shiftCode ?? 'D'}
        initialCounts={editingShiftInitialCounts}
        onClose={() => setEditingShift(null)}
        onSave={async (day, shiftCode, counts) => {
          await saveShiftReport(day, shiftCode, counts);
          showToast('บันทึกยอดประจำเวรและคำนวณตารางสรุปใหม่แล้ว');
        }}
      />

      <EmsDispatchEditModal
        open={Boolean(editingEmsDispatch)}
        campaignDay={editingEmsDispatch?.day ?? 1}
        shiftCode={editingEmsDispatch?.shiftCode ?? 'M'}
        initialCounts={editingEmsReport || createEmptyEmsDispatchCounts()}
        initialSummarizerName={editingEmsReport?.summarizerName || ''}
        onClose={() => setEditingEmsDispatch(null)}
        onSave={async (day, shiftCode, input) => {
          await saveEmsDispatchShift(day, shiftCode, input);
          showToast(
            'บันทึกข้อมูลสรุปงานบริการการแพทย์ฉุกเฉินและศูนย์รับแจ้งเหตุและสั่งการ โรงพยาบาลบุรีรัมย์เรียบร้อยแล้ว',
          );
        }}
      />

      <SampleFormImportModal
        open={sampleImportModalOpen}
        onClose={() => setSampleImportModalOpen(false)}
        onImport={async (selectedSheetIds, syncEmsDispatch, onProgress) => {
          const caseInputs = buildCaseInputsFromSelectedSheets(selectedSheetIds);
          const total = caseInputs.length;
          onProgress(0, total);
          for (let i = 0; i < caseInputs.length; i += 1) {
            await addPatientCase(caseInputs[i]);
            onProgress(i + 1, total);
          }

          if (syncEmsDispatch) {
            const emsDeltas = buildEmsDeltasFromSelectedSheets(selectedSheetIds);
            for (const entry of emsDeltas) {
              const targetId = getShiftId(getErDateCodeForDay(entry.campaignDay), entry.shiftCode);
              const existing = dispatchMap.get(targetId);
              const baseCounts = existing || createEmptyEmsDispatchCounts();
              const mergedCounts: EmsDispatchCounts = { ...baseCounts };
              for (const key of EMS_COUNT_KEYS) {
                mergedCounts[key] = Math.min(999, (baseCounts[key] || 0) + (entry.delta[key] || 0));
              }
              await saveEmsDispatchShift(entry.campaignDay, entry.shiftCode, {
                ...mergedCounts,
                summarizerName: existing?.summarizerName || entry.summarizerLabel,
              });
            }
          }

          showToast(
            syncEmsDispatch
              ? `นำเข้าข้อมูล ${total} ราย และอัปเดตสรุปงานบริการการแพทย์ฉุกเฉิน 1669 + ตาราง ER เรียบร้อยแล้ว`
              : `นำเข้าข้อมูล ${total} รายเข้าทะเบียนรายเคส ตารางที่ 1 และตารางที่ 2 เรียบร้อยแล้ว`,
          );
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <WorkspaceApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
