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

function escapeCsv(val: string | number): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, rows: Array<Array<string | number>>) {
  const csv = '\uFEFF' + rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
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

function countsToForm1Cells(c: ShiftCounts): number[] {
  return [
    c.injuredMale,
    c.injuredFemale,
    c.deadMale,
    c.deadFemale,
    c.mueangInjuredMale,
    c.mueangInjuredFemale,
    c.mueangDeadMale,
    c.mueangDeadFemale,
    c.admitMueangMale,
    c.admitMueangFemale,
    c.dcMueangMale,
    c.dcMueangFemale,
    c.referMale,
    c.referFemale,
    c.vehiclePedestrian,
    c.vehicleBicycle,
    c.vehicleMC,
    c.vehicleCar,
    c.vehiclePickup,
    c.vehicleOther,
    getShiftVehicleTotal(c),
    c.measureNone,
    c.measureHelmet,
    c.measureBelt,
    c.measureUnknown,
    c.alcoholYes,
    c.alcoholNo,
    c.alcoholUnknown,
  ];
}

export function exportForm1ToCsv(shiftMap: Map<string, ErShiftReport>) {
  const header = [
    'วันที่',
    'เวร',
    'บาดเจ็บ(ช)',
    'บาดเจ็บ(ญ)',
    'เสียชีวิต(ช)',
    'เสียชีวิต(ญ)',
    'อ.เมือง บาดเจ็บ(ช)',
    'อ.เมือง บาดเจ็บ(ญ)',
    'อ.เมือง เสียชีวิต(ช)',
    'อ.เมือง เสียชีวิต(ญ)',
    'Admit เมือง(ช)',
    'Admit เมือง(ญ)',
    'D/C เมือง(ช)',
    'D/C เมือง(ญ)',
    'Refer จาก รพช(ช)',
    'Refer จาก รพช(ญ)',
    'เดินเท้า',
    'จักรยาน',
    'MC',
    'เก๋ง',
    'ปิกอัพ',
    'อื่นๆ',
    'พาหนะ รวม',
    'ไม่ใส่/ไม่คาด',
    'ใส่หมวก',
    'เข็มขัด',
    'มาตรการ ไม่ทราบ',
    'สุรา ดื่ม',
    'สุรา ไม่ดื่ม',
    'สุรา ไม่ทราบ',
  ];

  const rows: Array<Array<string | number>> = [
    ['ตารางสรุปจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2570 (29 ธันวาคม 2569 - 4 มกราคม 2570)'],
    header,
  ];

  const allShiftCounts: ShiftCounts[] = [];

  for (const day of ER_CAMPAIGN_DAYS) {
    const dayCounts: ShiftCounts[] = [];
    for (const shift of ER_SHIFTS) {
      const c = shiftMap.get(getShiftId(day.dateCode, shift.code)) || createEmptyShiftCounts();
      dayCounts.push(c);
      allShiftCounts.push(c);
      rows.push([day.form1Label, shift.shortLabel, ...countsToForm1Cells(c)]);
    }
    const daySum = sumShiftCounts(dayCounts);
    rows.push([day.form1Label, 'รวม', ...countsToForm1Cells(daySum)]);
  }

  const grandTotal = sumShiftCounts(allShiftCounts);
  rows.push(['รวมทั้งหมด', '', ...countsToForm1Cells(grandTotal)]);

  downloadCsv('ตารางสรุปผู้ป่วยรายเวร-ปีใหม่2570-รพ.บุรีรัมย์.csv', rows);
}

export function exportForm2ToCsv(shiftMap: Map<string, ErShiftReport>, remarks: string) {
  const header = [
    'วันที่',
    'อำเภอเมือง',
    'Refer',
    'จำนวนผู้บาดเจ็บ รวม',
    'เวร ด',
    'เวร ช',
    'เวร บ',
    'รับต่อเวร รวม',
    'admit',
    'D/C',
    'DEAD',
    'สถานะ รวม',
    'เดินเท้า',
    'จักรยาน',
    'MC',
    'เก๋ง',
    'ปิกอัพ',
    'อื่นๆ',
    'พาหนะ รวม',
  ];

  const rows: Array<Array<string | number>> = [
    ['ตารางสรุปยอดจำนวนผู้ป่วยอุบัติเหตุจราจรช่วงเทศกาลปีใหม่ 2570'],
    ['ระหว่างวันที่ 29 ธันวาคม 2569 - 4 มกราคม 2570 งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์'],
    header,
  ];

  const dailyRows = ER_CAMPAIGN_DAYS.map((day) => buildForm2DailyRow(day, shiftMap));

  for (const r of dailyRows) {
    rows.push([
      r.day.form2Label,
      r.mueangCount,
      r.referCount,
      r.injuredTotal,
      r.shiftD,
      r.shiftM,
      r.shiftA,
      r.shiftTotal,
      r.admit,
      r.dc,
      r.dead,
      r.statusTotal,
      r.vehiclePedestrian,
      r.vehicleBicycle,
      r.vehicleMC,
      r.vehicleCar,
      r.vehiclePickup,
      r.vehicleOther,
      r.vehicleTotal,
    ]);
  }

  const sum = dailyRows.reduce(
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
      vehiclePedestrian: acc.vehiclePedestrian + r.vehiclePedestrian,
      vehicleBicycle: acc.vehicleBicycle + r.vehicleBicycle,
      vehicleMC: acc.vehicleMC + r.vehicleMC,
      vehicleCar: acc.vehicleCar + r.vehicleCar,
      vehiclePickup: acc.vehiclePickup + r.vehiclePickup,
      vehicleOther: acc.vehicleOther + r.vehicleOther,
      vehicleTotal: acc.vehicleTotal + r.vehicleTotal,
    }),
    {
      mueangCount: 0,
      referCount: 0,
      injuredTotal: 0,
      shiftD: 0,
      shiftM: 0,
      shiftA: 0,
      shiftTotal: 0,
      admit: 0,
      dc: 0,
      dead: 0,
      statusTotal: 0,
      vehiclePedestrian: 0,
      vehicleBicycle: 0,
      vehicleMC: 0,
      vehicleCar: 0,
      vehiclePickup: 0,
      vehicleOther: 0,
      vehicleTotal: 0,
    },
  );

  rows.push([
    'รวม',
    sum.mueangCount,
    sum.referCount,
    sum.injuredTotal,
    sum.shiftD,
    sum.shiftM,
    sum.shiftA,
    sum.shiftTotal,
    sum.admit,
    sum.dc,
    sum.dead,
    sum.statusTotal,
    sum.vehiclePedestrian,
    sum.vehicleBicycle,
    sum.vehicleMC,
    sum.vehicleCar,
    sum.vehiclePickup,
    sum.vehicleOther,
    sum.vehicleTotal,
  ]);

  if (remarks.trim()) {
    rows.push([]);
    rows.push(['หมายเหตุ :', remarks.trim()]);
  }

  downloadCsv('ตารางสรุปยอดรายวัน-ปีใหม่2570-รพ.บุรีรัมย์.csv', rows);
}
