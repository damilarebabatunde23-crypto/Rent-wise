import { formatMoney } from '../context/CurrencyContext';

export function formatCurrency(amount, currencyCode = 'USD') {
  return formatMoney(amount, currencyCode);
}

export function downloadReceiptPNG({ payment, tenant, property, unit, landlord, currency = 'USD' }) {
  const canvas = document.createElement('canvas');
  const scale = 2;
  const width = 760;
  const hasUtilities = payment.utilities && Object.values(payment.utilities).some((v) => Number(v) > 0);
  const height = hasUtilities ? 1020 : 920;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  // Outer Card
  roundRect(ctx, 32, 32, width - 64, height - 64, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top Accent Banner
  roundRectTop(ctx, 32, 32, width - 64, 136, 24);
  const grad = ctx.createLinearGradient(32, 32, width - 32, 168);
  grad.addColorStop(0, '#6C5CE7');
  grad.addColorStop(1, '#42B4F5');
  ctx.fillStyle = grad;
  ctx.fill();

  // Brand Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RentWise', 68, 92);
  ctx.font = '500 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText(landlord?.companyName || 'Estate & Property Management', 68, 118);

  // Official Receipt Badge
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('OFFICIAL RENT RECEIPT', width - 68, 88);
  ctx.font = '500 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(`Receipt #${payment.id}`, width - 68, 114);
  ctx.textAlign = 'left';

  // Status Pill
  const isPaid = payment.status === 'Paid';
  roundRect(ctx, 68, 196, 140, 34, 17);
  ctx.fillStyle = isPaid ? '#DCFCE7' : '#FEF3C7';
  ctx.fill();
  ctx.fillStyle = isPaid ? '#15803D' : '#B45309';
  ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isPaid ? '● PAID IN FULL' : `● ${payment.status.toUpperCase()}`, 84, 218);

  // Amount Paid Highlight
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`TOTAL AMOUNT (${currency})`, width - 68, 206);
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(formatCurrency(payment.amount, currency), width - 68, 242);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(68, 268);
  ctx.lineTo(width - 68, 268);
  ctx.stroke();

  // Two Columns: Received From / Property Details
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RECEIVED FROM (TENANT)', 68, 304);
  ctx.fillText('PROPERTY & UNIT', 400, 304);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(tenant?.name || 'Tenant', 68, 330);
  ctx.fillText(property?.name || 'Property', 400, 330);

  ctx.fillStyle = '#475569';
  ctx.font = '400 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(tenant?.email || '', 68, 354);
  ctx.fillText(tenant?.phone || '', 68, 376);
  ctx.fillText(`${unit?.number || 'Unit'} • ${property?.type || ''}`, 400, 354);
  ctx.fillText(property?.address || '', 400, 376);

  // Payment Details Box
  const rows = [
    ['Billing Period', payment.period || 'Monthly Rent'],
    ['Payment Date', payment.paidDate || 'Pending'],
    ['Original Due Date', payment.dueDate],
    ['Payment Method', payment.method],
    ['Reference ID', payment.id],
  ];

  if (hasUtilities) {
    const utilTotal = Object.values(payment.utilities).reduce((s, v) => s + Number(v || 0), 0);
    const baseRent = Math.max(0, Number(payment.amount) - utilTotal);
    rows.push(['Base Apartment Rent', formatCurrency(baseRent, currency)]);
    rows.push([
      'Estate Service & Utilities',
      formatCurrency(utilTotal, currency),
    ]);
  }
  rows.push(['Notes', payment.notes || 'Standard monthly rent payment']);

  const boxHeight = rows.length * 32 + 34;
  roundRect(ctx, 68, 412, width - 136, boxHeight, 16);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.stroke();

  rows.forEach(([label, val], idx) => {
    const y = 446 + idx * 32;
    ctx.fillStyle = '#64748B';
    ctx.font = '500 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label, 92, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(String(val), width - 92, y);
    ctx.textAlign = 'left';
  });

  const summaryY = 412 + boxHeight + 24;
  roundRect(ctx, 68, summaryY, width - 136, 68, 16);
  ctx.fillStyle = '#111827';
  ctx.fill();
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Balance Remaining for Period', 92, summaryY + 39);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#34D399';
  ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(isPaid ? formatCurrency(0, currency) : formatCurrency(payment.amount, currency), width - 92, summaryY + 41);
  ctx.textAlign = 'left';

  // Signature & Footer
  const footerY = summaryY + 116;
  ctx.fillStyle = '#475569';
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Issued by: ${landlord?.fullName || 'Estate Manager'}`, 68, footerY);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${landlord?.email || 'billing@rentwise.io'} • ${landlord?.phone || ''}`, 68, footerY + 22);
  ctx.fillText('Generated electronically by RentWise Estate Management Platform. Valid without physical signature.', 68, footerY + 56);

  const link = document.createElement('a');
  link.download = `RentWise-Receipt-${payment.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function exportPaymentsCSV(payments, tenants, properties, currency = 'USD') {
  const headers = ['Receipt ID', 'Tenant', 'Property', 'Period', `Amount (${currency})`, 'Status', 'Method', 'Due Date', 'Paid Date'];
  const lines = payments.map((p) => {
    const t = tenants.find((x) => x.id === p.tenantId);
    const prop = properties.find((x) => x.id === p.propertyId);
    return [
      p.id,
      `"${t?.name || 'Unknown'}"`,
      `"${prop?.name || 'Unknown'}"`,
      `"${p.period}"`,
      `"${formatCurrency(p.amount, currency)}"`,
      p.status,
      p.method,
      p.dueDate,
      p.paidDate || '',
    ].join(',');
  });
  const csv = [headers.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `RentWise-Payment-History-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportFinancialsCSV(payments, expenses, properties, currency = 'USD') {
  const headers = ['Estate', `Rent Income (${currency})`, `Operating Expenses (${currency})`, `Net Operating Income (${currency})`];
  const lines = properties.map((prop) => {
    const inc = payments
      .filter((p) => p.propertyId === prop.id && p.status === 'Paid')
      .reduce((s, p) => s + Number(p.amount), 0);
    const exp = expenses
      .filter((e) => e.propertyId === prop.id)
      .reduce((s, e) => s + Number(e.amount), 0);
    return [
      `"${prop.name}"`,
      `"${formatCurrency(inc, currency)}"`,
      `"${formatCurrency(exp, currency)}"`,
      `"${formatCurrency(inc - exp, currency)}"`,
    ].join(',');
  });
  const csv = [headers.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `RentWise-PnL-Report-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function roundRectTop(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
