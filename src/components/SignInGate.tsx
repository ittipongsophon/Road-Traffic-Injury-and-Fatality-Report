import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BarChart3, ClipboardCheck, Table2 } from 'lucide-react';

import { HERO_HIGHWAY_IMAGE_URL, HOSPITAL_LOGO_URL } from '../lib/assets';
import { GOOGLE_CLIENT_ID } from '../lib/firebase';

interface SignInGateProps {
  onSignIn: () => Promise<void>;
  onSignInWithIdToken: (idToken: string) => Promise<void>;
  signingIn: boolean;
  error: string | null;
}

const HERO_IMAGE_PATH = HERO_HIGHWAY_IMAGE_URL;

export function SignInGate({
  onSignIn,
  onSignInWithIdToken,
  signingIn,
  error,
}: SignInGateProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const [gisTimedOut, setGisTimedOut] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const signInBoxRef = useRef<HTMLDivElement | null>(null);
  const idTokenHandlerRef = useRef(onSignInWithIdToken);
  idTokenHandlerRef.current = onSignInWithIdToken;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setGisTimedOut(true);
      return;
    }

    let cancelled = false;
    let attempts = 0;

    const tryInitGis = () => {
      if (cancelled) return true;
      const gsi = window.google?.accounts?.id;
      const container = googleBtnRef.current;
      if (!gsi || !container) {
        return false;
      }

      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential) {
            void idTokenHandlerRef.current(response.credential);
          }
        },
        ux_mode: 'popup',
        itp_support: true,
        cancel_on_tap_outside: true,
      });

      container.innerHTML = '';
      gsi.renderButton(container, {
        type: 'standard',
        theme: 'filled_blue',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: 280,
        locale: 'th',
      });
      setGisReady(true);
      return true;
    };

    if (tryInitGis()) {
      return () => {
        cancelled = true;
      };
    }

    const timer = window.setInterval(() => {
      attempts += 1;
      if (tryInitGis()) {
        window.clearInterval(timer);
      } else if (attempts >= 50) {
        window.clearInterval(timer);
        if (!cancelled) {
          setGisTimedOut(true);
        }
      }
    }, 150);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const handleHeaderSignInClick = () => {
    if (gisReady && signInBoxRef.current) {
      signInBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      try {
        window.google?.accounts?.id?.prompt();
      } catch {
        // Ignore prompt errors; the rendered Google button stays interactive
      }
      return;
    }
    void onSignIn();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 lg:px-10 min-h-20 py-2.5 flex items-center justify-between gap-8">
        <img
          src={HOSPITAL_LOGO_URL}
          alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
          className="h-14 sm:h-16 w-auto object-contain shrink-0"
        />
        <nav className="hidden md:flex items-center gap-4 text-sm text-slate-600">
          <span className="whitespace-nowrap shrink-0">งานผู้ป่วยอุบัติเหตุและฉุกเฉิน</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="whitespace-nowrap shrink-0 tabular-nums">29 ธ.ค. 2569 – 4 ม.ค. 2570</span>
        </nav>
        <button
          type="button"
          onClick={handleHeaderSignInClick}
          disabled={signingIn}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {signingIn ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบเจ้าหน้าที่'}
        </button>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 lg:px-10 py-12 lg:py-16 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-blue-700">
                งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์
              </p>
              <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                ศูนย์รายงานข้อมูลเทศกาลปีใหม่ 2570
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                ระบบสรุปยอดผู้ป่วยอุบัติเหตุจราจรรายเวร (ดึก · เช้า · บ่าย) และสรุปยอดประจำวันอัตโนมัติตามแบบฟอร์มมาตรฐานทั้ง 2 ตาราง ระหว่างวันที่ 29 ธันวาคม 2569 – 4 มกราคม 2570
              </p>
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-6">
              <div className="flex items-start gap-3.5">
                <Table2 className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    ตารางที่ 1 · สรุปจำนวนผู้ป่วยรายเวร (ด / ช / บ / รวม)
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    ครบทุกช่อง บาดเจ็บ/เสียชีวิต (ช/ญ), อำเภอเมือง, Admit เมือง, D/C เมือง, Refer จาก รพช, พาหนะ 6 ประเภท, มาตรการ และสุรา
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <ClipboardCheck className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    ตารางที่ 2 · สรุปยอดรายวัน โรงพยาบาลบุรีรัมย์ (คำนวณอัตโนมัติ)
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    รวมยอดอำเภอเมือง/Refer, ผู้ป่วยที่รับต่อเวร ด/ช/บ, สถานะ admit/D/C/DEAD, พาหนะ และช่องหมายเหตุพร้อมพิมพ์ A4
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <BarChart3 className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    ซิงค์ข้อมูลเรียลไทม์ระหว่างเวร พร้อมส่งออกไฟล์ Excel (CSV)
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    รองรับทั้งการบันทึกผู้ป่วยทีละราย (+1) และการปรับปรุงยอดประจำเวรโดยตรง ลดความผิดพลาดจากการบวกมือ
                  </p>
                </div>
              </div>
            </div>

            <div ref={signInBoxRef} id="google-signin-box" className="space-y-3 pt-2">
              <div className="flex flex-col items-start gap-2.5">
                {GOOGLE_CLIENT_ID && !gisTimedOut ? (
                  <div className="min-h-[44px] flex items-center">
                    <div
                      ref={googleBtnRef}
                      className={signingIn ? 'opacity-60 pointer-events-none' : ''}
                    />
                    {!gisReady && (
                      <span className="text-xs text-slate-500">
                        กำลังเตรียมปุ่มเข้าสู่ระบบด้วยบัญชี Google...
                      </span>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={signingIn}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {signingIn ? 'กำลังเปิดหน้าต่างยืนยันตัวตน...' : 'เข้าสู่ระบบด้วยบัญชี Google'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {signingIn && gisReady && (
                  <p className="text-xs font-medium text-blue-700">
                    กำลังตรวจสอบสิทธิ์เข้าใช้งาน...
                  </p>
                )}

                {GOOGLE_CLIENT_ID && !gisTimedOut && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    disabled={signingIn}
                    className="text-xs font-medium text-slate-500 hover:text-blue-700 underline underline-offset-2 disabled:opacity-60 cursor-pointer"
                  >
                    หรือเข้าสู่ระบบผ่านหน้าต่างสำรอง (กรณีปุ่ม Google ใช้งานไม่ได้)
                  </button>
                )}
              </div>

              {error && (
                <p className="text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}
              <p className="text-xs text-slate-500">
                ยืนยันตัวตนเจ้าหน้าที่ด้วยบัญชี Google เพื่อบันทึกและดูข้อมูลร่วมกันทุกเวรปฏิบัติงาน
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="ภาพทางหลวงประเทศไทยช่วงพลบค่ำเทศกาลปีใหม่"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex items-center justify-center p-8">
                  <div className="text-center space-y-2">
                    <p className="text-lg font-semibold text-white">งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์</p>
                    <p className="text-sm text-slate-300 tabular-nums">29 ธ.ค. 2569 – 4 ม.ค. 2570</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <p className="text-xs font-medium text-slate-300 tabular-nums">
                  ระหว่างวันที่ 29 ธันวาคม 2569 – 4 มกราคม 2570
                </p>
                <p className="text-lg font-semibold mt-1">
                  งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
