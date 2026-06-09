/**
 * EVENT24: 미래를 설계하는 기술 세미나
 * Main Application Logic (Vanilla JavaScript)
 * Optimized for pure static deployment (e.g. GitHub Pages)
 */

document.addEventListener('DOMContentLoaded', () => {
  initCountdown();
  initNavigation();
  initRegistration();
  initSchedule();
  initSpeakers();
  initVenue();
  initToast();
  initSeatIncrement();
});

/* ==========================================================================
   1. Toast Notification System
   ========================================================================== */
window.showToast = function(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-sm max-w-sm w-full transition-all duration-300 transform translate-y-4 opacity-0`;
  
  if (type === 'success') {
    toast.classList.add('bg-white', 'text-on-surface', 'border-primary', 'dark:bg-slate-800');
    toast.innerHTML = `
      <span class="material-symbols-outlined text-primary" style="font-variation-settings: 'FILL' 1;">check_circle</span>
      <span class="font-medium flex-1">${message}</span>
    `;
  } else if (type === 'error') {
    toast.classList.add('bg-error-container', 'text-on-error-container', 'border-error');
    toast.innerHTML = `
      <span class="material-symbols-outlined text-error" style="font-variation-settings: 'FILL' 1;">error</span>
      <span class="font-medium flex-1">${message}</span>
    `;
  } else {
    toast.classList.add('bg-white', 'text-on-surface', 'border-outline-variant', 'dark:bg-slate-800');
    toast.innerHTML = `
      <span class="material-symbols-outlined text-tertiary" style="font-variation-settings: 'FILL' 1;">info</span>
      <span class="font-medium flex-1">${message}</span>
    `;
  }

  container.appendChild(toast);
  
  // Animate Entrance
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  });

  // Animate Exit & Remove
  setTimeout(() => {
    toast.classList.add('translate-y-[-4px]', 'opacity-0');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
};

/* ==========================================================================
   2. Tab Navigation & Screen Swapping
   ========================================================================== */
function initNavigation() {
  const tabs = document.querySelectorAll('.bottom-nav-tab');
  const sections = document.querySelectorAll('.app-screen');
  const registerCtaButtons = document.querySelectorAll('.register-link-btn');

  function switchView(targetViewId) {
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });

    sections.forEach(sec => {
      if (sec.id === targetViewId) {
        sec.classList.remove('hidden');
        // Entrance animation
        sec.classList.add('animate-fade-in');
      } else {
        sec.classList.add('hidden');
        sec.classList.remove('animate-fade-in');
      }
    });

    // Update Bottom Nav Style
    tabs.forEach(tab => {
      const view = tab.getAttribute('data-view');
      const icon = tab.querySelector('.material-symbols-outlined');
      if (view === targetViewId) {
        // Active Style (In accordance to Momentum Pulse layout)
        tab.className = 'bottom-nav-tab flex flex-col items-center justify-center bg-primary-fixed text-on-primary-fixed rounded-full px-5 py-1.5 active:scale-95 transition-all duration-200';
        if (icon) icon.style.fontVariationSettings = "'FILL' 1";
      } else {
        // Inactive Style
        tab.className = 'bottom-nav-tab flex flex-col items-center justify-center text-secondary hover:text-primary active:scale-95 transition-all duration-200';
        if (icon) icon.style.fontVariationSettings = "'FILL' 0";
      }
    });

    // Hash update if appropriate (optional, lets keep standard spa flow)
    if (history.pushState) {
      history.pushState(null, null, '#' + targetViewId);
    } else {
      location.hash = '#' + targetViewId;
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = tab.getAttribute('data-view');
      switchView(targetView);
    });
  });

  // Handle all "Register" and inline jumping buttons
  registerCtaButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetView = btn.getAttribute('data-view') || 'home';
      switchView(targetView);
      
      // If going to home and register section is requested
      if (btn.classList.contains('scroll-to-register')) {
        setTimeout(() => {
          const registerEl = document.getElementById('register-section');
          if (registerEl) {
            registerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 150);
      }
    });
  });

  // Handle Initial Hash routing on load
  const currentHash = window.location.hash.replace('#', '');
  if (['home', 'schedule', 'speakers', 'venue'].includes(currentHash)) {
    switchView(currentHash);
  } else {
    // Default to home
    switchView('home');
  }
}

/* ==========================================================================
   3. Smart Live Countdown
   ========================================================================== */
function initCountdown() {
  const countdownEl = document.getElementById('countdown');
  if (!countdownEl) return;

  // Set the countdown target: 3 days in the future from the user's first load of the day,
  // to make sure it always remains an active countdown regardless of when they run it!
  let targetTime = localStorage.getItem('event24_countdown_target');
  
  if (!targetTime) {
    const defaultTarget = new Date();
    defaultTarget.setDate(defaultTarget.getDate() + 2); // 2 days
    defaultTarget.setHours(23, 59, 59, 0);
    targetTime = defaultTarget.getTime().toString();
    localStorage.setItem('event24_countdown_target', targetTime);
  }

  const destination = parseInt(targetTime);

  function update() {
    const now = new Date().getTime();
    let distance = destination - now;

    // If countdown expires, reset it dynamically to maintain the urgent visual appeal
    if (distance < 0) {
      const nextTarget = new Date();
      nextTarget.setDate(nextTarget.getDate() + 2);
      nextTarget.setHours(23, 59, 59, 0);
      localStorage.setItem('event24_countdown_target', nextTarget.getTime().toString());
      distance = nextTarget.getTime() - now;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    countdownEl.innerText = `${String(days).padStart(2, '0')}일 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  setInterval(update, 1000);
  update();
}

/* ==========================================================================
   4. Live Reserving & Durable Registration Flow
   ========================================================================== */
function initRegistration() {
  const regForm = document.getElementById('registration-form');
  const formContainer = document.getElementById('form-container');
  const ticketContainer = document.getElementById('ticket-container');
  
  // Ticket fields to populate
  const ticketName = document.getElementById('ticket-user-name');
  const ticketEmail = document.getElementById('ticket-user-email');
  const ticketPhone = document.getElementById('ticket-user-phone');
  const ticketId = document.getElementById('ticket-id-val');
  const ticketDate = document.getElementById('ticket-date-val');
  const ticketQr = document.getElementById('ticket-qr-img');
  const cancelRegBtn = document.getElementById('cancel-reg-btn');

  // Check state in localStorage to see if user is already registered!
  const savedReg = localStorage.getItem('event24_user_registration');

  if (savedReg) {
    const data = JSON.parse(savedReg);
    showTicket(data);
  } else {
    showForm();
  }

  function showTicket(data) {
    formContainer.classList.add('hidden');
    ticketContainer.classList.remove('hidden');
    ticketContainer.classList.add('animate-scale-in');

    // Populate Fields
    ticketName.innerText = data.name;
    ticketEmail.innerText = data.email;
    ticketPhone.innerText = data.phone;
    ticketId.innerText = data.id || 'EV24-43281';
    ticketDate.innerText = data.date || '2024.12.20 (금)';
    
    // Generate lovely dynamic QR Code using Free QR API based on unique Ticket ID
    if (ticketQr) {
      ticketQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=EVENT24-RESERVATION-${data.id}&color=aa3000&bgcolor=ffffff`;
    }
    
    // Smooth scroll inside home view to let them view their ticket
    ticketContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function showForm() {
    ticketContainer.classList.add('hidden');
    formContainer.classList.remove('hidden');
    if (regForm) {
      regForm.reset();
    }
  }

  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('reg-name');
      const emailInput = document.getElementById('reg-email');
      const phoneInput = document.getElementById('reg-phone');

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput.value.trim();

      // Validations
      if (!name) {
        window.showToast('성함을 입력해 주세요.', 'error');
        return;
      }
      if (!email.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) {
        window.showToast('올바른 이메일 형식을 입력해 주세요.', 'error');
        return;
      }
      if (!phone.replace(/[^0-9]/g, '').match(/^010[0-9]{7,8}$/)) {
        window.showToast('올바른 휴대전화 번화(010-XXXX-XXXX)를 입력해 주세요.', 'error');
        return;
      }

      // Generate a Random ticket ID
      const randomId = 'EV24-' + Math.floor(10000 + Math.random() * 90000);
      const today = new Date().toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });

      const regData = {
        name,
        email,
        phone,
        id: randomId,
        date: '2024.12.20 (금)',
        regDateStr: today
      };

      // Save to persistence
      localStorage.setItem('event24_user_registration', JSON.stringify(regData));

      // Trigger standard confirmation
      window.showToast('세미나 예약이 완료되었습니다!', 'success');

      // Update remaining seats counters
      const remainingSeats = localStorage.getItem('event24_remaining_seats');
      if (remainingSeats) {
        const nextSeats = Math.max(0, parseInt(remainingSeats) - 1);
        localStorage.setItem('event24_remaining_seats', nextSeats.toString());
        updateSeatDisplay(nextSeats);
      }

      // Populate & Show Ticket
      showTicket(regData);
    });
  }

  if (cancelRegBtn) {
    cancelRegBtn.addEventListener('click', (e) => {
      if (confirm('정말로 예약을 취소하시겠습니까?')) {
        localStorage.removeItem('event24_user_registration');
        window.showToast('예약이 성공적으로 취소되었습니다.');
        
        // Update remaining seats
        const remainingSeats = localStorage.getItem('event24_remaining_seats');
        if (remainingSeats) {
          const nextSeats = Math.min(100, parseInt(remainingSeats) + 1);
          localStorage.setItem('event24_remaining_seats', nextSeats.toString());
          updateSeatDisplay(nextSeats);
        }

        showForm();
      }
    });
  }
}

/* ==========================================================================
   5. Timetable (Interactive Schedule)
   ========================================================================== */
function initSchedule() {
  const searchInput = document.getElementById('schedule-search');
  const trackFilters = document.querySelectorAll('.track-filter');
  const scheduleItems = document.querySelectorAll('.schedule-grid-item');

  let activeTrack = 'all';
  let searchTerm = '';

  function filterSchedule() {
    scheduleItems.forEach(item => {
      const matchSearch = item.textContent.toLowerCase().includes(searchTerm.toLowerCase());
      const itemTrack = item.getAttribute('data-track');
      const matchTrack = activeTrack === 'all' || itemTrack === activeTrack;

      if (matchSearch && matchTrack) {
        item.classList.remove('hidden');
        item.classList.add('animate-fade-in');
      } else {
        item.classList.add('hidden');
        item.classList.remove('animate-fade-in');
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value;
      filterSchedule();
    });
  }

  trackFilters.forEach(filter => {
    filter.addEventListener('click', () => {
      trackFilters.forEach(f => f.classList.remove('bg-primary', 'text-on-primary', 'active-filter'));
      trackFilters.forEach(f => f.classList.add('bg-surface-container', 'text-secondary'));

      filter.classList.add('bg-primary', 'text-on-primary', 'active-filter');
      filter.classList.remove('bg-surface-container', 'text-secondary');

      activeTrack = filter.getAttribute('data-filter');
      filterSchedule();
    });
  });

  // Schedule expandable detail accordion
  const expandableItems = document.querySelectorAll('.expandable-session');
  expandableItems.forEach(item => {
    item.addEventListener('click', () => {
      const detail = item.querySelector('.session-detail');
      const chevron = item.querySelector('.chevron-icon');
      
      if (detail.classList.contains('hidden')) {
        detail.classList.remove('hidden');
        detail.classList.add('animate-fade-in');
        if (chevron) {
          chevron.style.transform = 'rotate(180deg)';
          chevron.style.transition = 'transform 0.2s ease';
        }
      } else {
        detail.classList.add('hidden');
        if (chevron) {
          chevron.style.transform = 'rotate(0deg)';
        }
      }
    });
  });

  // Calendar Export Integration Utility (generates real ics file prompt)
  const addToCalendarButtons = document.querySelectorAll('.add-to-calendar-btn');
  addToCalendarButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // Stop accordion from expanding
      const title = btn.getAttribute('data-title') || 'EVENT24 세미나';
      const timeStr = btn.getAttribute('data-time') || '10:00';
      
      const startTime = timeStr.trim().split(' ')[0] || '10:00';
      
      // Calculate realistic hours
      const h = parseInt(startTime.split(':')[0]) || 10;
      const m = parseInt(startTime.split(':')[1]) || 0;

      // Construct interactive Google Calendar URL
      const gCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('[EVENT24] ' + title)}&dates=20241220T${String(h-9).padStart(2,'0')}${String(m).padStart(2,'0')}00Z/20241220T${String(h-8).padStart(2,'0')}${String(m).padStart(2,'0')}00Z&details=${encodeURIComponent('미래를 설계하는 기술 세미나 EVENT24 세션으로 귀하를 초대합니다.')}&location=${encodeURIComponent('Seoul Tech Center 15층 컨퍼런스 홀')}`;
      
      window.open(gCalUrl, '_blank');
      window.showToast(`${title} 일정이 구글 캘린더에 연동되었습니다!`);
    });
  });
}

/* ==========================================================================
   6. Speakers Interactive System
   ========================================================================== */
function initSpeakers() {
  const askButtons = document.querySelectorAll('.ask-speaker-btn');
  const modal = document.getElementById('ask-speaker-modal');
  const cancelModalBtn = document.getElementById('modal-cancel');
  const askForm = document.getElementById('ask-speaker-form');
  const speakerNamePlaceholder = document.getElementById('modal-speaker-name');
  const speakerIdInput = document.getElementById('modal-speaker-id');

  askButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const parentCard = btn.closest('.speaker-card');
      const speakerName = parentCard ? parentCard.getAttribute('data-name') : '연사';
      
      if (speakerNamePlaceholder) speakerNamePlaceholder.innerText = speakerName;
      if (speakerIdInput) speakerIdInput.value = speakerName;

      // Open Modal
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex', 'animate-fade-in');
      }
    });
  });

  if (cancelModalBtn) {
    cancelModalBtn.addEventListener('click', () => {
      closeModal();
    });
  }

  // Close modals clicking outside container
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove('flex');
      modal.classList.add('hidden');
    }
    if (askForm) {
      askForm.reset();
    }
  }

  if (askForm) {
    askForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const speakerTarget = speakerIdInput.value;
      const questionText = document.getElementById('modal-question-text').value.trim();
      const questionEmail = document.getElementById('modal-question-email').value.trim();

      if (!questionText) {
        window.showToast('질문 내용을 입력해 주세요.', 'error');
        return;
      }
      if (questionEmail && !questionEmail.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) {
        window.showToast('올바른 이메일 형식을 입력해 주세요.', 'error');
        return;
      }

      // Collect question in local storage to demonstrate full persistence
      const savedQuestions = JSON.parse(localStorage.getItem('event24_speaker_questions') || '[]');
      savedQuestions.push({
        speaker: speakerTarget,
        question: questionText,
        email: questionEmail || 'anonymous',
        date: new Date().toISOString()
      });
      localStorage.setItem('event24_speaker_questions', JSON.stringify(savedQuestions));

      window.showToast(`${speakerTarget} 연사에게 질문이 성공적으로 전달되었습니다!`);
      closeModal();
    });
  }
}

/* ==========================================================================
   7. Venue (Copy Address Interactive Feedback)
   ========================================================================== */
function initVenue() {
  const copyBtn = document.getElementById('copy-address-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const addressText = '서울 강남구 테헤란로 123 서울테크센터 15층';
      
      navigator.clipboard.writeText(addressText)
        .then(() => {
          window.showToast('주소가 클립보드에 복사되었습니다!', 'success');
        })
        .catch(err => {
          // Fallback
          const area = document.createElement('textarea');
          area.value = addressText;
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
          window.showToast('주소가 복사되었습니다!', 'success');
        });
    });
  }
}

/* ==========================================================================
   8. Ticket/Seat Remaining Dynamic Incrementor
   ========================================================================== */
function initSeatIncrement() {
  // We mock a realistic active reservation scenario: 100 maximum total,
  // decrementing slowly to simulate real-time demand.
  let remaining = localStorage.getItem('event24_remaining_seats');
  
  if (!remaining) {
    remaining = '22'; // Default matching the provided visual rhythm, making it extremely close to selling out
    localStorage.setItem('event24_remaining_seats', remaining);
  }

  const seatsVal = parseInt(remaining);
  updateSeatDisplay(seatsVal);

  // Randomly decrement to show functional tension, but cap to minimum 3
  setInterval(() => {
    let current = parseInt(localStorage.getItem('event24_remaining_seats') || '22');
    if (current > 4 && Math.random() < 0.15) { // 15% chance every 15 seconds to simulate traffic
      current -= 1;
      localStorage.setItem('event24_remaining_seats', current.toString());
      updateSeatDisplay(current);
      window.showToast(`실시간 알림: 세미나 잔여석이 이제 ${current}석 남았습니다!`, 'info');
    }
  }, 18000);
}

function updateSeatDisplay(val) {
  const seatBadges = document.querySelectorAll('.remaining-seats-badge');
  const seatProgress = document.getElementById('seat-progress-bar');
  
  seatBadges.forEach(badge => {
    badge.innerText = `마감 임박! 잔여 ${val}석`;
  });

  if (seatProgress) {
    // 100 total capacity, fill percentage is (100 - val)%
    const fillPercent = Math.min(100, Math.max(0, 100 - val));
    seatProgress.style.width = `${fillPercent}%`;
  }
}
