import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Lock, X } from 'lucide-react';
import { HOSPITAL_LOGO_URL } from '../lib/assets';
import { GOOGLE_CLIENT_ID } from '../lib/firebase';

interface OfficerSignInModalProps {
  open: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSignInWithIdToken: (idToken: string) => Promise<void>;
  signingIn: boolean;
  error: string | null;
  actionDescription?: string | null;
}

export function OfficerSignInModal({
  open,
  onClose,
  onSignIn,
  onSignInWithIdToken,
  signingIn,
  error,
  actionDescription,
}: OfficerSignInModalProps) {
  const [gisReady, setGisReady] = useState(false);
  const [gisTimedOut, setGisTimedOut] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);
  const idTokenHandlerRef = useRef(onSignInWithIdToken);
  idTokenHandlerRef.current = onSignInWithIdToken;

  useEffect(() => {
    if (!open) {
      setGisReady(false);
      setGisTimedOut(false);
      return;
    }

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
      } else if (attempts >= 40) {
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
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="officer-signin-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <img
            src={HOSPITAL_LOGO_URL}
            alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
            className="h-11 w-auto object-contain"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างเข้าสู่ระบบ"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 id="officer-signin-title" className="text-lg font-bold text-slate-900">
                เข้าสู่ระบบเจ้าหน้าที่ห้องฉุกเฉิน
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {actionDescription
                  ? `กรุณาเข้าสู่ระบบด้วยบัญชี Google เพื่อ${actionDescription}`
                  : 'กรุณาเข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึก แก้ไข หรือลบข้อมูลรายงาน'}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 flex flex-col items-center">
            {GOOGLE_CLIENT_ID && !gisTimedOut ? (
              <div className="min-h-[44px] flex items-center justify-center">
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
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <span>
                  {signingIn ? 'กำลังเปิดหน้าต่างยืนยันตัวตน...' : 'เข้าสู่ระบบด้วยบัญชี Google'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {signingIn && gisReady && (
              <p className="text-xs font-medium text-blue-700">กำลังตรวจสอบสิทธิ์เข้าใช้งาน...</p>
            )}

            {GOOGLE_CLIENT_ID && !gisTimedOut && (
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="text-xs font-medium text-slate-500 hover:text-blue-700 underline underline-offset-2 disabled:opacity-60 cursor-pointer"
              >
                หรือเข้าสู่ระบบผ่านหน้าต่างสำรอง (Firebase Auth)
              </button>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500">
              การดูกราฟและตารางสรุปไม่ต้องเข้าสู่ระบบ
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer shrink-0"
            >
              ดูรายงานต่อ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
