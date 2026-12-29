import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../lib/firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isQuotaError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '', isQuotaError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ';
    const isQuotaError =
      raw.includes('Quota exceeded') || raw.includes('Free daily') || raw.includes('resource-exhausted');

    let readable = raw;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.error === 'string') {
        readable = `${parsed.operationType?.toUpperCase() || 'FIRESTORE'} (${parsed.path || '-'}): ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }

    return {
      hasError: true,
      errorMessage: readable,
      isQuotaError,
    };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const upgradeUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIRESTORE_DATABASE_ID}/data?openUpgradeDialog=true`;

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-8">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-lg bg-red-50 text-red-700 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-3">
              <h1 className="text-lg font-semibold text-slate-900">
                {this.state.isQuotaError
                  ? 'โควตาการใช้งานฐานข้อมูลประจำวันเต็มแล้ว'
                  : 'พบข้อผิดพลาดในการประมวลผลข้อมูล'}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {this.state.isQuotaError
                  ? 'ระบบถึงขีดจำกัดการอ่านหรือเขียนข้อมูลฟรีประจำวันแล้ว โควตาจะรีเซ็ตในวันถัดไป (เวลาเที่ยงคืนตามเวลา Pacific) หรือสามารถอัปเกรดแผนการใช้งานได้ที่ Firebase Console'
                  : 'ระบบไม่สามารถดำเนินการคำขอล่าสุดได้ กรุณารีเฟรชหน้าเว็บหรือตรวจสอบสิทธิ์การเข้าถึงบัญชีของคุณ'}
              </p>
              <div className="text-xs font-mono text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3 break-all">
                {this.state.errorMessage}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-4 h-4" />
                  โหลดหน้าใหม่
                </button>
                {this.state.isQuotaError && (
                  <a
                    href={upgradeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    ตรวจสอบโควตาใน Firebase Console
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
