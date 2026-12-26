import { calculate, formatDate, parseDate } from './calendar.mjs';

const form = document.querySelector('#calculator');
const mode = document.querySelector('#mode');
const result = document.querySelector('#result');
const holidayField = document.querySelector('#holiday');
const holidayList = document.querySelector('#holidays');
const holidays = new Set();
const fields = Object.fromEntries(['start', 'end', 'length'].map(id => [id, document.getElementById(id)]));
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' });

function updateMode() {
  for (const [id, input] of Object.entries(fields)) {
    input.disabled = id === mode.value;
    input.closest('label').hidden = input.disabled;
  }
  result.textContent = '';
}

function renderHolidays() {
  holidayList.replaceChildren();
  for (const day of [...holidays].sort((a, b) => a - b)) {
    const item = document.createElement('li');
    const text = dateFormat.format(day * 86400000);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Вилучити';
    remove.setAttribute('aria-label', `Вилучити ${text}`);
    remove.addEventListener('click', () => {
      holidays.delete(day);
      renderHolidays();
      result.textContent = '';
      holidayField.focus();
    });
    item.append(text, remove);
    holidayList.append(item);
  }
}

mode.addEventListener('change', updateMode);
form.addEventListener('input', () => { result.textContent = ''; });
document.querySelector('#add-holiday').addEventListener('click', () => {
  try {
    const day = parseDate(holidayField.value);
    holidays.add(day);
    renderHolidays();
    holidayField.value = '';
    result.textContent = '';
  } catch (error) {
    result.textContent = error.message;
  }
});

form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const calculation = calculate(mode.value, fields.start.value, fields.end.value, Number(fields.length.value), holidays);
    const messages = {
      length: `Тривалість відпустки: ${calculation.length} дн.`,
      start: `Початок відпустки: ${formatDate(calculation.start)}.`,
      end: `Завершення відпустки: ${formatDate(calculation.end)}.`
    };
    const warnings = [];
    if (new Date(calculation.start * 86400000).getUTCDay() === 0) warnings.push('Початок припадає на неділю.');
    if (new Date(calculation.end * 86400000).getUTCDay() === 0) warnings.push('Завершення припадає на неділю.');
    result.textContent = [messages[mode.value], ...warnings].join(' ');
  } catch (error) {
    result.textContent = error.message;
  }
});
updateMode();
