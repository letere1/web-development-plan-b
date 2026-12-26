function amountInCents(value) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Error('Вкажіть суму з точністю до копійок.');
  const cents = Math.round(Number(value) * 100);
  if (!Number.isSafeInteger(cents)) throw new Error('Введена сума завелика.');
  return cents;
}

function billingDate(monthIndex, chargedDay) {
  const year = Math.floor(monthIndex / 12);
  const month = monthIndex % 12;
  if (year < 1 || year > 9999) throw new Error('Дата поповнення виходить за межі календаря.');
  const date = new Date(0);
  date.setUTCFullYear(year, month + 1, 0);
  date.setUTCDate(Math.min(chargedDay || 31, date.getUTCDate()));
  return date;
}

export function nextTopUp(balanceText, feeText, todayText, chargeText = '') {
  const balance = amountInCents(balanceText);
  const fee = amountInCents(feeText);
  if (!fee) throw new Error('Місячний тариф має бути більшим за нуль.');
  const today = new Date(todayText);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayText) || Number.isNaN(today.getTime()) ||
      today.getUTCFullYear() < 1 || today.toISOString().slice(0, 10) !== todayText) {
    throw new Error('Введіть коректну поточну дату.');
  }
  const chargedDay = Number(chargeText);
  if (!Number.isInteger(chargedDay) || chargedDay < 0 || chargedDay > 31) {
    throw new Error('Вкажіть день списання від 1 до 31.');
  }
  let month = today.getUTCFullYear() * 12 + today.getUTCMonth();
  if (billingDate(month, chargedDay) < today) month += 1;
  const covered = Math.floor(balance / fee);
  return { date: billingDate(month + covered, chargedDay), covered, fee };
}
