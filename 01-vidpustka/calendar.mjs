const dayMs = 86400000;
const lowerBound = Date.parse('0001-01-01') / dayMs;
const upperBound = Date.parse('9999-12-31') / dayMs;

export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Виберіть коректну дату.');
  const day = Date.parse(value) / dayMs;
  if (!Number.isInteger(day) || day < lowerBound || day > upperBound || formatDate(day) !== value) {
    throw new Error('Виберіть коректну дату.');
  }
  return day;
}

export function formatDate(day) {
  return new Date(day * dayMs).toISOString().slice(0, 10);
}

function offsetByEligibleDays(origin, length, direction, holidays) {
  if (!Number.isInteger(length) || length < 1) throw new Error('Вкажіть цілу тривалість від 1 дня.');
  let endpoint = origin + direction * (length - 1);
  const sorted = [...holidays].sort((left, right) => direction * (left - right));
  for (const holiday of sorted) {
    if ((holiday - origin) * direction >= 0 && (endpoint - holiday) * direction >= 0) {
      endpoint += direction;
    }
  }
  if (endpoint < lowerBound || endpoint > upperBound) throw new Error('Дата виходить за межі календаря.');
  return endpoint;
}

export function calculate(mode, startValue, endValue, length, holidays) {
  if (mode === 'start') {
    const end = parseDate(endValue);
    return { start: offsetByEligibleDays(end, length, -1, holidays), end, length };
  }
  const start = parseDate(startValue);
  if (mode === 'end') {
    return { start, end: offsetByEligibleDays(start, length, 1, holidays), length };
  }
  const end = parseDate(endValue);
  if (end < start) throw new Error('Дата завершення має бути не раніше дати початку.');
  const excluded = [...holidays].filter(day => day >= start && day <= end).length;
  return { start, end, length: end - start + 1 - excluded };
}
