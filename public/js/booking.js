const form = document.getElementById('bookingForm');
const guestName = document.getElementById('guestName');
const guestPhone = document.getElementById('guestPhone');
const hint = document.getElementById('hint');
const nightsInfo = document.getElementById('nightsInfo');
const totalInfo = document.getElementById('totalInfo');
const submitBtn = document.getElementById('submitBtn');
const toast = document.getElementById('toast');

const checkInDisplay = document.getElementById('checkInDisplay');
const checkOutDisplay = document.getElementById('checkOutDisplay');
const checkInInput = document.getElementById('checkIn');
const checkOutInput = document.getElementById('checkOut');

const calendarTitle = document.getElementById('calendarTitle');
const calendarDays = document.getElementById('calendarDays');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let bookedDates = new Set(); // храним строки "YYYY-MM-DD"
let selectedCheckIn = null;
let selectedCheckOut = null;

// Загружаем занятые даты как строки
fetch('/api/cabins/' + CABIN_ID + '/booked')
  .then(r => r.json())
  .then(function(data) {
    bookedDates = new Set();
    data.forEach(function(b) {
      // b.checkIn и b.checkOut — строки "YYYY-MM-DD"
      const start = new Date(b.checkIn + 'T00:00:00');
      const end = new Date(b.checkOut + 'T00:00:00');
      for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
        bookedDates.add(d.toISOString().slice(0, 10));
      }
    });
    renderCalendar();
  });

function dateToStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function isDateBooked(date) {
  return bookedDates.has(dateToStr(date));
}

function isDatePast(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

function renderCalendar() {
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  calendarTitle.textContent = monthNames[currentMonth] + ' ' + currentYear;
  calendarDays.innerHTML = '';
  
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  
  let startDay = firstDay.getDay() - 1;
  if (startDay < 0) startDay = 6;
  
  for (let i = 0; i < startDay; i++) {
    calendarDays.appendChild(document.createElement('div'));
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(currentYear, currentMonth, day);
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar__day';
    dayEl.textContent = day;
    
    if (isDatePast(date)) {
      dayEl.classList.add('disabled');
    } else if (isDateBooked(date)) {
      dayEl.classList.add('booked');
    } else {
      dayEl.addEventListener('click', function() { selectDate(date); });
    }
    
    if (selectedCheckIn && dateToStr(date) === dateToStr(selectedCheckIn)) dayEl.classList.add('selected');
    if (selectedCheckOut && dateToStr(date) === dateToStr(selectedCheckOut)) dayEl.classList.add('selected');
    if (selectedCheckIn && selectedCheckOut && date > selectedCheckIn && date < selectedCheckOut) dayEl.classList.add('in-range');
    
    calendarDays.appendChild(dayEl);
  }
}

function selectDate(date) {
  if (!selectedCheckIn || (selectedCheckIn && selectedCheckOut)) {
    selectedCheckIn = date;
    selectedCheckOut = null;
    checkInDisplay.textContent = date.toLocaleDateString('ru-RU');
    checkOutDisplay.textContent = 'Не выбрано';
  } else {
    if (date <= selectedCheckIn) {
      hint.textContent = 'Дата выезда должна быть позже заезда';
      return;
    }
    selectedCheckOut = date;
    checkOutDisplay.textContent = date.toLocaleDateString('ru-RU');
    hint.textContent = '';
    updateBookingInfo();
  }
  renderCalendar();
}

function updateBookingInfo() {
  if (selectedCheckIn && selectedCheckOut) {
    const nights = Math.round((selectedCheckOut - selectedCheckIn) / 86400000);
    nightsInfo.textContent = nights + ' ' + (nights === 1 ? 'ночь' : nights < 5 ? 'ночи' : 'ночей');
    totalInfo.textContent = 'Итого: ' + (nights * PRICE).toLocaleString('ru-RU') + ' ₽';
    submitBtn.disabled = false;
    checkInInput.value = dateToStr(selectedCheckIn);
    checkOutInput.value = dateToStr(selectedCheckOut);
  }
}

prevMonthBtn.addEventListener('click', function() {
  currentMonth--;
  if (currentMonth < 0) { currentMonth = 11; currentYear--; }
  renderCalendar();
});

nextMonthBtn.addEventListener('click', function() {
  currentMonth++;
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  renderCalendar();
});

guestPhone.addEventListener('input', function() {
  let d = guestPhone.value.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (!d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);
  let out = '+7';
  if (d.length > 1) out += ' (' + d.slice(1, 4);
  if (d.length >= 5) out += ') ' + d.slice(4, 7);
  if (d.length >= 8) out += '-' + d.slice(7, 9);
  if (d.length >= 10) out += '-' + d.slice(9, 11);
  guestPhone.value = out;
});

function showToast(msg, ok) {
  toast.textContent = msg;
  toast.className = 'toast show ' + (ok ? 'ok' : 'err');
  setTimeout(function() { toast.className = 'toast'; }, 4000);
}

form.addEventListener('submit', function(e) {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = 'Проверяем...';
  fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cabinId: CABIN_ID,
      checkInDate: checkInInput.value,
      checkOutDate: checkOutInput.value,
      guestName: guestName.value,
      guestPhone: guestPhone.value,
    }),
  })
  .then(r => r.json())
  .then(function(data) {
    showToast(data.message, data.ok);
    if (data.ok) setTimeout(function() { window.location.href = '/cabins'; }, 2000);
  })
  .catch(function() { showToast('Ошибка сети', false); })
  .finally(function() {
    submitBtn.textContent = 'Подтвердить бронирование';
    submitBtn.disabled = false;
  });
});