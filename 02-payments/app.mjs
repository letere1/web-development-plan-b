import { nextTopUp } from './payments.mjs';

const form = document.querySelector('#calculator');
const day = document.querySelector('#day');
const today = document.querySelector('#today');
const result = document.querySelector('#result');
const decimal = new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' });
const startup = new Date();
today.value = [
  startup.getFullYear(),
  String(startup.getMonth() + 1).padStart(2, '0'),
  String(startup.getDate()).padStart(2, '0')
].join('-');

for (let value = 1; value <= 31; value += 1) day.add(new Option(String(value), String(value)));

form.addEventListener('input', () => { result.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const balance = document.querySelector('#balance').value;
    const fee = document.querySelector('#fee').value;
    const next = nextTopUp(balance, fee, today.value, day.value);
    const date = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeZone: 'UTC' }).format(next.date);
    result.textContent = `Поповніть рахунок до ${date} включно. Сума поповнення за місячним тарифом: ${decimal.format(next.fee / 100)}. Балансу вистачить на ${next.covered} списань.`;
  } catch (error) {
    result.textContent = error.message;
  }
});
