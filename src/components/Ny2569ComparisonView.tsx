import { Fragment, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, ExternalLink, Image as ImageIcon, Printer, X, ZoomIn } from 'lucide-react';
import {
  buildForm2DailyRow,
  createEmptyShiftCounts,
  ER_CAMPAIGN_DAYS,
  ER_SHIFTS,
  ErShiftReport,
  getShiftId,
  getShiftVehicleTotal,
  ShiftCounts,
  sumShiftCounts,
} from '../types/erReport';
import {
  NY2569_DAYS,
  NY2569_FORM2_DAILY_ROWS,
  NY2569_FORM2_REMARKS,
  NY2569_FORM2_TOTALS,
  NY2569_PDF_PATH,
  NY2569_SHIFT_MAP,
  NY2569_SOURCE_IMAGES,
  NY2569_SUMMARY_METRICS,
  NY2569_TOTALS,
} from '../data/ny2569Data';
import { HOSPITAL_LOGO_URL } from '../lib/assets';

interface Ny2569ComparisonViewProps {
  shifts2570: ErShiftReport[];
  shiftMap2570: Map<string, ErShiftReport>;
}

type SubView = 'compare' | 'summary2569' | 'table2569' | 'sources2569';

function formatDelta(current: number, baseline: number) {
  const diff = current - baseline;
  const pct = baseline > 0 ? Math.round((diff / baseline) * 100) : 0;
  const sign = diff > 0 ? '+' : '';
  return {
    diff,
    text: `${sign}${diff.toLocaleString('th-TH')} (${sign}${pct}%)`,
  };
}

function renderNum(val: number, emphasize = false) {
  if (val === 0 && !emphasize) return <span className="text-slate-300">0</span>;
  return val.toLocaleString('th-TH');
}

function renderCells2569(c: ShiftCounts, isSummary = false) {
  const vehicleTotal = getShiftVehicleTotal(c);
  const cls = `py-1.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-300 text-xs ${
    isSummary ? 'font-semibold text-slate-900' : 'text-slate-800'
  }`;

  return (
    <>
      <td className={cls}>{renderNum(c.injuredMale, isSummary)}</td>
      <td className={cls}>{renderNum(c.injuredFemale, isSummary)}</td>
      <td className={`${cls} ${c.deadMale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.deadMale, isSummary)}
      </td>
      <td className={`${cls} ${c.deadFemale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.deadFemale, isSummary)}
      </td>
      <td className={cls}>{renderNum(c.mueangInjuredMale, isSummary)}</td>
      <td className={cls}>{renderNum(c.mueangInjuredFemale, isSummary)}</td>
      <td className={`${cls} ${c.mueangDeadMale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.mueangDeadMale, isSummary)}
      </td>
      <td className={`${cls} ${c.mueangDeadFemale > 0 ? 'text-red-700 font-semibold' : ''}`}>
        {renderNum(c.mueangDeadFemale, isSummary)}
      </td>
      <td className={cls}>{renderNum(c.admitMueangMale, isSummary)}</td>
      <td className={cls}>{renderNum(c.admitMueangFemale, isSummary)}</td>
      <td className={cls}>{renderNum(c.dcMueangMale, isSummary)}</td>
      <td className={cls}>{renderNum(c.dcMueangFemale, isSummary)}</td>
      <td className={cls}>{renderNum(c.referMale, isSummary)}</td>
      <td className={cls}>{renderNum(c.referFemale, isSummary)}</td>
      <td className={cls}>{renderNum(c.vehiclePedestrian, isSummary)}</td>
      <td className={cls}>{renderNum(c.vehicleBicycle, isSummary)}</td>
      <td className={cls}>{renderNum(c.vehicleMC, isSummary)}</td>
      <td className={cls}>{renderNum(c.vehicleCar, isSummary)}</td>
      <td className={cls}>{renderNum(c.vehiclePickup, isSummary)}</td>
      <td className={cls}>{renderNum(c.vehicleOther, isSummary)}</td>
      <td className={`${cls} bg-amber-50/80 font-semibold text-slate-900`}>
        {renderNum(vehicleTotal, true)}
      </td>
      <td className={cls}>{renderNum(c.measureNone, isSummary)}</td>
      <td className={cls}>{renderNum(c.measureHelmet, isSummary)}</td>
      <td className={cls}>{renderNum(c.measureBelt, isSummary)}</td>
      <td className={cls}>{renderNum(c.measureUnknown, isSummary)}</td>
      <td className={`${cls} ${c.alcoholYes > 0 ? 'text-amber-800 font-semibold' : ''}`}>
        {renderNum(c.alcoholYes, isSummary)}
      </td>
      <td className={cls}>{renderNum(c.alcoholNo, isSummary)}</td>
      <td className="py-1.5 px-1.5 text-center font-mono tabular-nums text-xs text-slate-800">
        {renderNum(c.alcoholUnknown, isSummary)}
      </td>
    </>
  );
}

function downloadCsv(filename: string, rows: Array<Array<string | number>>) {
  const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function export2569Form1Csv() {
  const header = [
    'วันที่', 'เวร',
    'บาดเจ็บ(ช)', 'บาดเจ็บ(ญ)', 'เสียชีวิต(ช)', 'เสียชีวิต(ญ)',
    'อ.เมือง บาดเจ็บ(ช)', 'อ.เมือง บาดเจ็บ(ญ)', 'อ.เมือง เสียชีวิต(ช)', 'อ.เมือง เสียชีวิต(ญ)',
    'Admit เมือง(ช)', 'Admit เมือง(ญ)', 'D/C เมือง(ช)', 'D/C เมือง(ญ)',
    'Refer จาก รพช(ช)', 'Refer จาก รพช(ญ)',
    'เดินเท้า', 'จักรยาน', 'MC', 'เก๋ง', 'ปิกอัพ', 'อื่นๆ', 'พาหนะ รวม',
    'ไม่ใส่/ไม่คาด', 'ใส่หมวก', 'เข็มขัด', 'มาตรการ ไม่ทราบ',
    'สุรา ดื่ม', 'สุรา ไม่ดื่ม', 'สุรา ไม่ทราบ',
  ];

  const toCells = (c: ShiftCounts) => [
    c.injuredMale, c.injuredFemale, c.deadMale, c.deadFemale,
    c.mueangInjuredMale, c.mueangInjuredFemale, c.mueangDeadMale, c.mueangDeadFemale,
    c.admitMueangMale, c.admitMueangFemale, c.dcMueangMale, c.dcMueangFemale,
    c.referMale, c.referFemale,
    c.vehiclePedestrian, c.vehicleBicycle, c.vehicleMC, c.vehicleCar, c.vehiclePickup, c.vehicleOther,
    getShiftVehicleTotal(c),
    c.measureNone, c.measureHelmet, c.measureBelt, c.measureUnknown,
    c.alcoholYes, c.alcoholNo, c.alcoholUnknown,
  ];

  const rows: Array<Array<string | number>> = [
    ['ตารางสรุปจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2569 (30 ธันวาคม 2568 - 5 มกราคม 2569)'],
    header,
  ];

  for (const day of NY2569_DAYS) {
    const list: ShiftCounts[] = [];
    for (const s of ER_SHIFTS) {
      const c = NY2569_SHIFT_MAP.get(getShiftId(day.dateCode, s.code)) || createEmptyShiftCounts();
      list.push(c);
      rows.push([day.form1Label, s.shortLabel, ...toCells(c)]);
    }
    rows.push([day.form1Label, 'รวม', ...toCells(sumShiftCounts(list))]);
  }
  rows.push(['รวมทั้งหมด', '', ...toCells(NY2569_TOTALS)]);

  downloadCsv('ตารางที่1-รายเวร-ปีใหม่2569-รพ.บุรีรัมย์.csv', rows);
}

function export2569Form2Csv() {
  const rows: Array<Array<string | number>> = [
    ['ตารางสรุปยอดจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2569 (30 ธันวาคม 2568 - 5 มกราคม 2569) งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์'],
    [
      'วันที่',
      'อำเภอเมือง', 'Refer', 'ผู้บาดเจ็บรวม',
      'เวรดึก (ด)', 'เวรเช้า (ช)', 'เวรบ่าย (บ)', 'รับต่อเวรรวม',
      'admit', 'D/C', 'DEAD', 'สถานะรวม',
      'เดินเท้า', 'จักรยาน', 'MC', 'เก๋ง', 'ปิกอัพ', 'อื่นๆ', 'พาหนะรวม',
    ],
    ...NY2569_FORM2_DAILY_ROWS.map((r) => [
      r.day.form2Label,
      r.mueangCount, r.referCount, r.injuredTotal,
      r.shiftD, r.shiftM, r.shiftA, r.shiftTotal,
      r.admit, r.dc, r.dead, r.statusTotal,
      r.vehiclePedestrian, r.vehicleBicycle, r.vehicleMC, r.vehicleCar, r.vehiclePickup, r.vehicleOther, r.vehicleTotal,
    ]),
    [
      'รวม',
      NY2569_FORM2_TOTALS.mueangCount, NY2569_FORM2_TOTALS.referCount, NY2569_FORM2_TOTALS.injuredTotal,
      NY2569_FORM2_TOTALS.shiftD, NY2569_FORM2_TOTALS.shiftM, NY2569_FORM2_TOTALS.shiftA, NY2569_FORM2_TOTALS.shiftTotal,
      NY2569_FORM2_TOTALS.admit, NY2569_FORM2_TOTALS.dc, NY2569_FORM2_TOTALS.dead, NY2569_FORM2_TOTALS.statusTotal,
      NY2569_FORM2_TOTALS.vehiclePedestrian, NY2569_FORM2_TOTALS.vehicleBicycle, NY2569_FORM2_TOTALS.vehicleMC,
      NY2569_FORM2_TOTALS.vehicleCar, NY2569_FORM2_TOTALS.vehiclePickup, NY2569_FORM2_TOTALS.vehicleOther, NY2569_FORM2_TOTALS.vehicleTotal,
    ],
    ['หมายเหตุ', NY2569_FORM2_REMARKS.join(' / ')],
  ];

  downloadCsv('ตารางที่2-สรุปยอด-ปีใหม่2569-รพ.บุรีรัมย์.csv', rows);
}

export function Ny2569ComparisonView({
  shifts2570,
  shiftMap2570,
}: Ny2569ComparisonViewProps) {
  const [subView, setSubView] = useState<SubView>('compare');
  const [zoomedImage, setZoomedImage] = useState<(typeof NY2569_SOURCE_IMAGES)[number] | null>(null);

  const totals2570 = useMemo(() => sumShiftCounts(shifts2570), [shifts2570]);

  const dailyRows2570 = useMemo(
    () => ER_CAMPAIGN_DAYS.map((day) => buildForm2DailyRow(day, shiftMap2570)),
    [shiftMap2570],
  );

  const form2Totals2570 = useMemo(() => {
    return dailyRows2570.reduce(
      (acc, r) => ({
        mueangCount: acc.mueangCount + r.mueangCount,
        referCount: acc.referCount + r.referCount,
        injuredTotal: acc.injuredTotal + r.injuredTotal,
        shiftD: acc.shiftD + r.shiftD,
        shiftM: acc.shiftM + r.shiftM,
        shiftA: acc.shiftA + r.shiftA,
        shiftTotal: acc.shiftTotal + r.shiftTotal,
        admit: acc.admit + r.admit,
        dc: acc.dc + r.dc,
        dead: acc.dead + r.dead,
        statusTotal: acc.statusTotal + r.statusTotal,
        vehicleMC: acc.vehicleMC + r.vehicleMC,
        vehicleTotal: acc.vehicleTotal + r.vehicleTotal,
      }),
      {
        mueangCount: 0, referCount: 0, injuredTotal: 0,
        shiftD: 0, shiftM: 0, shiftA: 0, shiftTotal: 0,
        admit: 0, dc: 0, dead: 0, statusTotal: 0,
        vehicleMC: 0, vehicleTotal: 0,
      },
    );
  }, [dailyRows2570]);

  const metrics2570 = useMemo(() => {
    const totalInjured = totals2570.injuredMale + totals2570.injuredFemale;
    const totalDead = totals2570.deadMale + totals2570.deadFemale;
    return {
      totalPatients: totalInjured + totalDead,
      totalInjured,
      totalDead,
      mueangTotal: form2Totals2570.mueangCount,
      mueangDead: totals2570.mueangDeadMale + totals2570.mueangDeadFemale,
      referTotal: form2Totals2570.referCount,
      referDead: totals2570.referDead,
      admitTotal: form2Totals2570.admit,
      dcTotal: form2Totals2570.dc,
      admitMueang: totals2570.admitMueangMale + totals2570.admitMueangFemale,
      dcMueang: totals2570.dcMueangMale + totals2570.dcMueangFemale,
      shiftD: form2Totals2570.shiftD,
      shiftM: form2Totals2570.shiftM,
      shiftA: form2Totals2570.shiftA,
      vehicleMC: totals2570.vehicleMC,
      measureNone: totals2570.measureNone,
      alcoholYes: totals2570.alcoholYes,
    };
  }, [totals2570, form2Totals2570]);

  const dayCompareChartData = useMemo(() => {
    return [1, 2, 3, 4, 5, 6, 7].map((dayNum, idx) => ({
      label: `วันที่ ${dayNum}`,
      datePair: `${NY2569_DAYS[idx].shortLabel} / ${ER_CAMPAIGN_DAYS[idx].shortLabel}`,
      ปี2569: NY2569_FORM2_DAILY_ROWS[idx].injuredTotal,
      ปี2570: dailyRows2570[idx].shiftTotal,
    }));
  }, [dailyRows2570]);

  const shiftCompareChartData = useMemo(() => {
    return [
      { label: 'เวรดึก (ด)', ปี2569: NY2569_FORM2_TOTALS.shiftD, ปี2570: metrics2570.shiftD },
      { label: 'เวรเช้า (ช)', ปี2569: NY2569_FORM2_TOTALS.shiftM, ปี2570: metrics2570.shiftM },
      { label: 'เวรบ่าย (บ)', ปี2569: NY2569_FORM2_TOTALS.shiftA, ปี2570: metrics2570.shiftA },
    ];
  }, [metrics2570]);

  const comparisonRows = useMemo(
    () => [
      {
        label: 'ผู้ป่วยอุบัติเหตุสะสมรวมทั้งหมด',
        v69: NY2569_SUMMARY_METRICS.totalPatients,
        v70: metrics2570.totalPatients,
        sub69: `อ.เมือง ${NY2569_FORM2_TOTALS.mueangCount} · Refer ${NY2569_FORM2_TOTALS.referCount}`,
        sub70: `อ.เมือง ${metrics2570.mueangTotal} · Refer ${metrics2570.referTotal}`,
      },
      {
        label: 'ผู้ป่วยในเขตอำเภอเมือง',
        v69: NY2569_FORM2_TOTALS.mueangCount,
        v70: metrics2570.mueangTotal,
        sub69: `Admit เมือง ${NY2569_SUMMARY_METRICS.admitMueang} · D/C เมือง ${NY2569_SUMMARY_METRICS.dcMueang}`,
        sub70: `Admit เมือง ${metrics2570.admitMueang} · D/C เมือง ${metrics2570.dcMueang}`,
      },
      {
        label: 'ผู้ป่วยส่งต่อ (Refer จาก รพช.)',
        v69: NY2569_FORM2_TOTALS.referCount,
        v70: metrics2570.referTotal,
        sub69: `Dead Refer รพช. ${NY2569_SUMMARY_METRICS.referDead} ราย`,
        sub70: `Dead Refer รพช. ${metrics2570.referDead} ราย`,
      },
      {
        label: 'ผู้ป่วยรับไว้รักษา (Admit รวม)',
        v69: NY2569_FORM2_TOTALS.admit,
        v70: metrics2570.admitTotal,
        sub69: `ร้อยละ ${Math.round((NY2569_FORM2_TOTALS.admit / NY2569_FORM2_TOTALS.statusTotal) * 100)} ของผู้ป่วยทั้งหมด`,
        sub70:
          metrics2570.totalPatients > 0
            ? `ร้อยละ ${Math.round((metrics2570.admitTotal / metrics2570.totalPatients) * 100)} ของผู้ป่วยทั้งหมด`
            : 'ยังไม่มีข้อมูล',
      },
      {
        label: 'ผู้ป่วยจำหน่ายกลับบ้าน (D/C รวม)',
        v69: NY2569_FORM2_TOTALS.dc,
        v70: metrics2570.dcTotal,
        sub69: `ร้อยละ ${Math.round((NY2569_FORM2_TOTALS.dc / NY2569_FORM2_TOTALS.statusTotal) * 100)} ของผู้ป่วยทั้งหมด`,
        sub70:
          metrics2570.totalPatients > 0
            ? `ร้อยละ ${Math.round((metrics2570.dcTotal / metrics2570.totalPatients) * 100)} ของผู้ป่วยทั้งหมด`
            : 'ยังไม่มีข้อมูล',
      },
      {
        label: 'ผู้เสียชีวิตสะสม (DEAD)',
        v69: NY2569_FORM2_TOTALS.dead,
        v70: metrics2570.totalDead,
        sub69: 'ในเมือง 2 ราย · Refer รพช. 1 ราย',
        sub70: `ในเมือง ${metrics2570.mueangDead} ราย · Refer รพช. ${metrics2570.referDead} ราย`,
      },
      {
        label: 'ผู้ป่วยรับต่อเวร (ด / ช / บ)',
        v69: NY2569_FORM2_TOTALS.shiftTotal,
        v70: form2Totals2570.shiftTotal,
        sub69: `ด ${NY2569_FORM2_TOTALS.shiftD} · ช ${NY2569_FORM2_TOTALS.shiftM} · บ ${NY2569_FORM2_TOTALS.shiftA}`,
        sub70: `ด ${metrics2570.shiftD} · ช ${metrics2570.shiftM} · บ ${metrics2570.shiftA}`,
      },
      {
        label: 'พาหนะ: รถจักรยานยนต์ (MC)',
        v69: NY2569_FORM2_TOTALS.vehicleMC,
        v70: totals2570.vehicleMC,
        sub69: `จากพาหนะทั้งหมด ${NY2569_FORM2_TOTALS.vehicleTotal} ราย (87%)`,
        sub70: `จากพาหนะทั้งหมด ${getShiftVehicleTotal(totals2570)} ราย`,
      },
      {
        label: 'มาตรการ: ไม่ใส่หมวก / ไม่คาดเข็มขัด',
        v69: NY2569_TOTALS.measureNone,
        v70: totals2570.measureNone,
        sub69: `ใส่หมวก ${NY2569_TOTALS.measureHelmet} · เข็มขัด ${NY2569_TOTALS.measureBelt} · ไม่ทราบ ${NY2569_TOTALS.measureUnknown}`,
        sub70: `ใส่หมวก ${totals2570.measureHelmet} · เข็มขัด ${totals2570.measureBelt} · ไม่ทราบ ${totals2570.measureUnknown}`,
      },
      {
        label: 'ประวัติสุรา: ดื่มสุรา',
        v69: NY2569_TOTALS.alcoholYes,
        v70: totals2570.alcoholYes,
        sub69: `ไม่ดื่ม ${NY2569_TOTALS.alcoholNo} · ไม่ทราบ ${NY2569_TOTALS.alcoholUnknown}`,
        sub70: `ไม่ดื่ม ${totals2570.alcoholNo} · ไม่ทราบ ${totals2570.alcoholUnknown}`,
      },
    ],
    [metrics2570, totals2570, form2Totals2570],
  );

  const table2569Data = useMemo(() => {
    return NY2569_DAYS.map((day) => {
      const shiftRows = ER_SHIFTS.map((shift) => ({
        shift,
        counts: NY2569_SHIFT_MAP.get(getShiftId(day.dateCode, shift.code)) || createEmptyShiftCounts(),
      }));
      return {
        day,
        shiftRows,
        daySum: sumShiftCounts(shiftRows.map((r) => r.counts)),
      };
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Header & Sub-View Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ข้อมูลปีใหม่ 2569 (ฐานจริง) และเปรียบเทียบปี 2570
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            ฐานข้อมูลจริง รพ.บุรีรัมย์ 30 ธันวาคม 2568 – 5 มกราคม 2569 (151 ราย) · เทียบกับปีใหม่ 2570 (29 ธ.ค. 2569 – 4 ม.ค. 2570)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubView('compare')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                subView === 'compare' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              เปรียบเทียบ 2569 vs 2570
            </button>
            <button
              type="button"
              onClick={() => setSubView('summary2569')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                subView === 'summary2569' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              ตารางสรุปยอด 2569 (ตาราง 2)
            </button>
            <button
              type="button"
              onClick={() => setSubView('table2569')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                subView === 'table2569' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              ตารางรายเวร 2569 (ตาราง 1)
            </button>
            <button
              type="button"
              onClick={() => setSubView('sources2569')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                subView === 'sources2569' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              ภาพต้นฉบับ (3)
            </button>
          </div>

          <button
            type="button"
            onClick={subView === 'table2569' ? export2569Form1Csv : export2569Form2Csv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {subView === 'table2569' ? 'CSV รายเวร 2569' : 'CSV สรุปยอด 2569'}
          </button>
          <a
            href={NY2569_PDF_PATH}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            PDF ต้นฉบับ
          </a>
        </div>
      </div>

      {/* Sub-view 1: Year-over-Year Comparison */}
      {subView === 'compare' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            {[
              {
                title: 'ผู้ป่วยอุบัติเหตุสะสมรวม',
                v70: metrics2570.totalPatients,
                v69: NY2569_SUMMARY_METRICS.totalPatients,
                unit: 'ราย',
              },
              {
                title: 'ผู้ป่วย Admit รวม (เมือง + Refer)',
                v70: metrics2570.admitTotal,
                v69: NY2569_SUMMARY_METRICS.admitTotal,
                unit: 'ราย',
              },
              {
                title: 'ผู้เสียชีวิตสะสม (DEAD)',
                v70: metrics2570.totalDead,
                v69: NY2569_SUMMARY_METRICS.totalDead,
                unit: 'ราย',
              },
              {
                title: 'ผู้ป่วยส่งต่อ (Refer จาก รพช.)',
                v70: metrics2570.referTotal,
                v69: NY2569_SUMMARY_METRICS.referTotal,
                unit: 'ราย',
              },
            ].map((card) => {
              const delta = formatDelta(card.v70, card.v69);
              return (
                <div key={card.title} className="p-5">
                  <p className="text-xs font-medium text-slate-500">{card.title}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                      {card.v70.toLocaleString('th-TH')}
                    </span>
                    <span className="text-xs text-slate-500">
                      ปี 2570 ({card.unit})
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 tabular-nums">
                    ฐานปี 2569: <strong className="font-mono">{card.v69.toLocaleString('th-TH')}</strong>{' '}
                    ·{' '}
                    <span
                      className={
                        delta.diff > 0
                          ? 'text-red-700 font-medium'
                          : delta.diff < 0
                            ? 'text-emerald-700 font-medium'
                            : 'text-slate-500'
                      }
                    >
                      {delta.text}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>

          {/* Charts Row: 7-Day YoY + Shift Distribution YoY */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    เปรียบเทียบจำนวนผู้ป่วยรายวัน (วันที่ 1 – วันที่ 7 ของรอบควบคุมเข้มข้น)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    ปีใหม่ 2569 (30 ธ.ค. 68 – 5 ม.ค. 69 · รวม 151 ราย) เทียบกับ ปีใหม่ 2570 (29 ธ.ค. 69 – 4 ม.ค. 70)
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs inline-block" />
                    ปีใหม่ 2569
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-blue-700 rounded-xs inline-block" />
                    ปีใหม่ 2570
                  </span>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dayCompareChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="ปี2569" name="ปีใหม่ 2569 (ราย)" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={22} />
                    <Bar dataKey="ปี2570" name="ปีใหม่ 2570 (ราย)" fill="#1D4ED8" radius={[4, 4, 0, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">
                  เปรียบเทียบผู้ป่วยแยกตามเวร (ด / ช / บ)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  ปี 2569: ด 52 · ช 26 · บ 73 (รวม 151)
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shiftCompareChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="ปี2569" name="ปีใหม่ 2569 (ราย)" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={24} />
                    <Bar dataKey="ปี2570" name="ปีใหม่ 2570 (ราย)" fill="#1D4ED8" radius={[4, 4, 0, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Day-by-Day 7-Day Side-by-Side Comparison */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                ตารางเปรียบเทียบรายวัน (วันที่ 1 – วันที่ 7) : ปีใหม่ 2569 เทียบ ปีใหม่ 2570
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse min-w-[920px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 text-xs font-semibold text-slate-700">
                    <th rowSpan={2} className="py-2.5 px-4 text-left border-r border-slate-200">รอบวัน</th>
                    <th colSpan={5} className="py-2 px-2 text-center border-r border-slate-200 bg-amber-50/80 text-amber-900">
                      ปีใหม่ 2569 (30 ธ.ค. 68 – 5 ม.ค. 69)
                    </th>
                    <th colSpan={5} className="py-2 px-2 text-center border-r border-slate-200 bg-blue-50/70 text-blue-900">
                      ปีใหม่ 2570 (29 ธ.ค. 69 – 4 ม.ค. 70)
                    </th>
                    <th rowSpan={2} className="py-2.5 px-4 text-right whitespace-nowrap">ผลต่างยอดรวม</th>
                  </tr>
                  <tr className="border-b border-slate-300 bg-slate-50 text-[11px] font-medium text-slate-600">
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">อ.เมือง</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">Refer</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">Admit</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">DEAD</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200 bg-amber-50/60 font-semibold">รวม 69</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">อ.เมือง</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">Refer</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">Admit</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200">DEAD</th>
                    <th className="py-1.5 px-2 text-center border-r border-slate-200 bg-blue-50/50 font-semibold">รวม 70</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {NY2569_FORM2_DAILY_ROWS.map((r69, idx) => {
                    const r70 = dailyRows2570[idx];
                    const delta = formatDelta(r70.shiftTotal, r69.injuredTotal);
                    return (
                      <tr key={r69.day.dateCode} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 border-r border-slate-200 whitespace-nowrap">
                          <div className="font-semibold text-slate-900">วันที่ {r69.day.day}</div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {r69.day.shortLabel} / {r70.day.shortLabel}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200">{r69.mueangCount}</td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200">{r69.referCount}</td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200">{r69.admit}</td>
                        <td className={`py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200 ${r69.dead > 0 ? 'text-red-700 font-semibold' : 'text-slate-400'}`}>
                          {r69.dead}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums font-semibold text-slate-900 bg-amber-50/40 border-r border-slate-200">
                          {r69.injuredTotal}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200">{r70.mueangCount}</td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200">{r70.referCount}</td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200">{r70.admit}</td>
                        <td className={`py-2.5 px-2 text-center font-mono tabular-nums border-r border-slate-200 ${r70.dead > 0 ? 'text-red-700 font-semibold' : 'text-slate-400'}`}>
                          {r70.dead}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono tabular-nums font-semibold text-blue-700 bg-blue-50/30 border-r border-slate-200">
                          {r70.shiftTotal}
                        </td>
                        <td
                          className={`py-2.5 px-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                            delta.diff > 0
                              ? 'text-red-700'
                              : delta.diff < 0
                                ? 'text-emerald-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {delta.text}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-slate-100 border-t-2 border-slate-300 font-bold text-slate-900">
                    <td className="py-3 px-4 border-r border-slate-200">รวม 7 วัน</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-200">{NY2569_FORM2_TOTALS.mueangCount}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-200">{NY2569_FORM2_TOTALS.referCount}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-200">{NY2569_FORM2_TOTALS.admit}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums text-red-700 border-r border-slate-200">{NY2569_FORM2_TOTALS.dead}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums bg-amber-100/70 border-r border-slate-200">{NY2569_FORM2_TOTALS.injuredTotal}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-200">{form2Totals2570.mueangCount}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-200">{form2Totals2570.referCount}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-200">{form2Totals2570.admit}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums text-red-700 border-r border-slate-200">{form2Totals2570.dead}</td>
                    <td className="py-3 px-2 text-center font-mono tabular-nums text-blue-800 bg-blue-100/60 border-r border-slate-200">{form2Totals2570.shiftTotal}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                      {formatDelta(form2Totals2570.shiftTotal, NY2569_FORM2_TOTALS.injuredTotal).text}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Metric-by-Metric Comparison Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                ตารางเปรียบเทียบตัวชี้วัดหลัก (ปีใหม่ 2569 เทียบ ปีใหม่ 2570)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="text-left py-3 px-6">รายการตัวชี้วัด</th>
                    <th className="text-right py-3 px-4 whitespace-nowrap">ปีใหม่ 2569 (ฐานจริง)</th>
                    <th className="text-right py-3 px-4 whitespace-nowrap">ปีใหม่ 2570 (ปัจจุบัน)</th>
                    <th className="text-right py-3 px-6 whitespace-nowrap">ผลต่าง (2570 เทียบ 2569)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparisonRows.map((row) => {
                    const delta = formatDelta(row.v70, row.v69);
                    return (
                      <tr key={row.label} className="hover:bg-slate-50">
                        <td className="py-3 px-6 font-medium text-slate-900">{row.label}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="font-mono font-semibold text-slate-900 tabular-nums">
                            {row.v69.toLocaleString('th-TH')}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">{row.sub69}</div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="font-mono font-semibold text-blue-700 tabular-nums">
                            {row.v70.toLocaleString('th-TH')}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">{row.sub70}</div>
                        </td>
                        <td
                          className={`py-3 px-6 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                            delta.diff > 0
                              ? 'text-red-700'
                              : delta.diff < 0
                                ? 'text-emerald-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {delta.text}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sub-view 2: Exact Official Form 2 Summary Table for 2569 (Matches Image 1 verbatim) */}
      {subView === 'summary2569' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col items-center text-center relative">
            <img
              src={HOSPITAL_LOGO_URL}
              alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
              className="h-16 sm:h-20 w-auto mx-auto object-contain mb-2"
            />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              ตารางสรุปยอดจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2569
            </h2>
            <p className="text-sm font-medium text-slate-800 tabular-nums mt-0.5">
              ระหว่างวันที่ 30 ธันวาคม 2568 - 5 มกราคม 2569
            </p>
            <p className="text-sm font-semibold text-slate-800">
              งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print sm:absolute sm:right-6 sm:top-6 mt-3 sm:mt-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              พิมพ์ตารางสรุป 2569
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[980px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-xs font-semibold text-slate-900">
                  <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-300 text-center">วันที่</th>
                  <th colSpan={3} className="py-2 px-2 border-r border-slate-300 text-center">จำนวนผู้บาดเจ็บ</th>
                  <th colSpan={4} className="py-2 px-2 border-r border-slate-300 text-center">ผู้ป่วยที่รับต่อเวร</th>
                  <th colSpan={4} className="py-2 px-2 border-r border-slate-300 text-center">สถานะ</th>
                  <th colSpan={7} className="py-2 px-2 text-center">พาหนะ</th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-400 text-xs font-medium text-slate-800">
                  <th className="py-2 px-2 border-r border-slate-300 text-center">อำเภอเมือง</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">Refer</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center bg-slate-100 font-semibold">รวม</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">ด</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">ช</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">บ</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center bg-slate-100 font-semibold">รวม</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">admit</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">D/C</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">DEAD</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center bg-slate-100 font-semibold">รวม</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">เดินเท้า</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">จักรยาน</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">MC</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">เก๋ง</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">ปิกอัพ</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">อื่นๆ</th>
                  <th className="py-2 px-2 text-center bg-slate-100 font-semibold">รวม</th>
                </tr>
              </thead>
              <tbody>
                {NY2569_FORM2_DAILY_ROWS.map((row) => (
                  <tr key={row.day.dateCode} className="border-b border-slate-300 bg-amber-50/45 hover:bg-amber-50/80 text-sm">
                    <td className="py-2.5 px-3 border-r border-slate-300 text-center font-mono tabular-nums font-medium text-slate-900">
                      {row.day.form2Label}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.mueangCount}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.referCount}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-semibold">{row.injuredTotal}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.shiftD}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.shiftM}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.shiftA}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-semibold">{row.shiftTotal}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-amber-800">{row.admit}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-emerald-800">{row.dc}</td>
                    <td className={`py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums ${row.dead > 0 ? 'text-red-700 font-semibold' : 'text-slate-400'}`}>
                      {row.dead}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-semibold">{row.statusTotal}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.vehiclePedestrian}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.vehicleBicycle}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums font-medium">{row.vehicleMC}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.vehicleCar}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.vehiclePickup}</td>
                    <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{row.vehicleOther}</td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums font-semibold">{row.vehicleTotal}</td>
                  </tr>
                ))}
                <tr className="bg-blue-100/75 border-t-2 border-slate-400 font-bold text-sm text-slate-900">
                  <td className="py-3 px-3 border-r border-slate-300 text-center">รวม</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.mueangCount}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.referCount}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.injuredTotal}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.shiftD}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.shiftM}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.shiftA}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.shiftTotal}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-amber-900">{NY2569_FORM2_TOTALS.admit}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-emerald-900">{NY2569_FORM2_TOTALS.dc}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums text-red-800">{NY2569_FORM2_TOTALS.dead}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.statusTotal}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehiclePedestrian}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehicleBicycle}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehicleMC}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehicleCar}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehiclePickup}</td>
                  <td className="py-3 px-2 border-r border-slate-300 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehicleOther}</td>
                  <td className="py-3 px-2 text-center font-mono tabular-nums">{NY2569_FORM2_TOTALS.vehicleTotal}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-slate-200 text-sm text-slate-800 space-y-1">
            <p className="font-semibold">หมายเหตุ :</p>
            {NY2569_FORM2_REMARKS.map((line) => (
              <p key={line} className="font-medium text-slate-900">
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Sub-view 3: Exact Full Form 1 Table from 2569 (Matches Image 3 & PDF) */}
      {subView === 'table2569' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden print:border-0">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col items-center text-center relative">
            <img
              src={HOSPITAL_LOGO_URL}
              alt="โรงพยาบาลบุรีรัมย์ Buriram Hospital"
              className="h-16 sm:h-20 w-auto mx-auto object-contain mb-2"
            />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              ตารางสรุปจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2569
            </h2>
            <p className="text-sm font-medium text-slate-700 tabular-nums mt-0.5">
              ระหว่างวันที่ 30 ธันวาคม 2568 - 5 มกราคม 2569 (ข้อมูลจริงจากเอกสารอ้างอิง รพ.บุรีรัมย์)
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print sm:absolute sm:right-6 sm:top-6 mt-3 sm:mt-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              พิมพ์ตารางรายเวร 2569
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1260px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-[11px] font-semibold text-slate-800">
                  <th rowSpan={2} className="py-2 px-3 border-r border-slate-300 text-center sticky left-0 z-20 bg-slate-100 min-w-[126px]">
                    วันที่
                  </th>
                  <th rowSpan={2} className="py-2 px-2 border-r border-slate-300 text-center sticky left-[126px] z-20 bg-slate-100 min-w-[46px]">
                    เวร
                  </th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">จำนวนผู้บาดเจ็บ</th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">จำนวนผู้เสียชีวิต</th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">อำเภอเมือง (บาดเจ็บ)</th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">อำเภอเมือง (เสียชีวิต)</th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">Admit เมือง</th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">D/C เมือง</th>
                  <th colSpan={2} className="py-1.5 px-1.5 border-r border-slate-300 text-center">Refer จาก รพช</th>
                  <th colSpan={7} className="py-1.5 px-1.5 border-r border-slate-300 text-center">พาหนะ</th>
                  <th colSpan={4} className="py-1.5 px-1.5 border-r border-slate-300 text-center">มาตรการ</th>
                  <th colSpan={3} className="py-1.5 px-1.5 text-center">สุรา</th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-400 text-[11px] font-medium text-slate-700">
                  {Array.from({ length: 7 }).flatMap((_, idx) => [
                    <th key={`m69-${idx}`} className="py-1.5 px-1 border-r border-slate-300 text-center w-8">ช</th>,
                    <th key={`f69-${idx}`} className="py-1.5 px-1 border-r border-slate-300 text-center w-8">ญ</th>,
                  ])}
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">เดินเท้า</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">จักรยาน</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">MC</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">เก๋ง</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ปิกอัพ</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">อื่นๆ</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap bg-amber-50 font-semibold">รวม</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ไม่ใส่/ไม่คาด</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ใส่หมวก</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">เข็มขัด</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ไม่ทราบ</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ดื่ม</th>
                  <th className="py-1.5 px-1 border-r border-slate-300 text-center whitespace-nowrap">ไม่ดื่ม</th>
                  <th className="py-1.5 px-1 text-center whitespace-nowrap">ไม่ทราบ</th>
                </tr>
              </thead>
              <tbody>
                {table2569Data.map(({ day, shiftRows, daySum }) => (
                  <Fragment key={day.dateCode}>
                    {shiftRows.map(({ shift, counts }, idx) => (
                      <tr key={`${day.dateCode}-${shift.code}`} className="border-b border-slate-200 hover:bg-slate-50">
                        {idx === 0 && (
                          <td
                            rowSpan={4}
                            className="py-2 px-2.5 border-r border-b border-slate-300 bg-amber-300/75 text-center text-xs font-semibold text-slate-900 whitespace-nowrap align-middle sticky left-0 z-10"
                          >
                            {day.form1Label}
                          </td>
                        )}
                        <td className="py-1.5 px-2 border-r border-slate-300 text-center text-xs font-medium text-slate-800 bg-white sticky left-[126px] z-10">
                          {shift.shortLabel}
                        </td>
                        {renderCells2569(counts, false)}
                      </tr>
                    ))}
                    <tr className="border-b-2 border-slate-300 bg-slate-100/85">
                      <td className="py-1.5 px-2 border-r border-slate-300 text-center text-xs font-bold text-slate-900 bg-slate-100 sticky left-[126px] z-10">
                        รวม
                      </td>
                      {renderCells2569(daySum, true)}
                    </tr>
                  </Fragment>
                ))}
                <tr className="bg-amber-100/80 border-t-2 border-slate-400">
                  <td
                    colSpan={2}
                    className="py-2.5 px-3 border-r border-slate-300 text-center text-xs font-bold text-slate-900 sticky left-0 z-10 bg-amber-100"
                  >
                    รวมทั้งหมด
                  </td>
                  {renderCells2569(NY2569_TOTALS, true)}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-view 4: Original 3 Reference Images Gallery */}
      {subView === 'sources2569' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                ภาพเอกสารตารางข้อมูลต้นฉบับ เทศกาลปีใหม่ 2569 (3 ภาพ)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                คลิกที่ภาพเพื่อขยายดูรายละเอียดเทียบตัวเลขกับตารางในระบบได้ทันที
              </p>
            </div>
            <a
              href={NY2569_PDF_PATH}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              เปิดไฟล์ PDF ต้นฉบับ
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {NY2569_SOURCE_IMAGES.map((img) => (
              <div
                key={img.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{img.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{img.caption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setZoomedImage(img)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    ขยายเต็มจอ
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomedImage(img)}
                  className="w-full block p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-zoom-in text-left"
                >
                  <img
                    src={img.src}
                    alt={img.title}
                    className="w-full h-auto max-h-[520px] object-contain mx-auto rounded border border-slate-200 bg-white"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal for Zooming Source Images */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 no-print"
          onClick={() => setZoomedImage(null)}
        >
          <div
            className="bg-white rounded-xl max-w-[96vw] max-h-[94vh] flex flex-col overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{zoomedImage.title}</p>
                <p className="text-xs text-slate-500 truncate">{zoomedImage.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                aria-label="ปิดหน้าต่างขยายภาพ"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto bg-slate-50">
              <img
                src={zoomedImage.src}
                alt={zoomedImage.title}
                className="max-w-full h-auto mx-auto rounded border border-slate-200 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
