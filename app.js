const STORAGE_KEY = 'yawarakaMemoData';

const appState = {
  data: {
    goal: "",
    records: {}
  },
  viewDate: new Date(),
  selectedDateStr: null,
  selectedEmoji: '😊',

  load() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this.data = JSON.parse(stored);
    }
  },
  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    this.render();
  },
  addRecord(dateStr, emoji) {
    this.data.records[dateStr] = emoji;
    this.save();
    showToast('今日もいい感じ！✨');
  },
  deleteRecord(dateStr) {
    delete this.data.records[dateStr];
    this.save();
    showToast('取り消しました');
  },
  getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },
  getMonthlyCount() {
    const year = this.viewDate.getFullYear();
    const month = String(this.viewDate.getMonth() + 1).padStart(2, '0');
    let count = 0;
    Object.keys(this.data.records).forEach(key => {
      if (key.startsWith(`${year}-${month}`)) count++;
    });
    return count;
  },
  render() {
    renderUI();
  }
};

const elements = {
  homePage: document.getElementById('home-page'),
  goalPage: document.getElementById('goal-page'),
  
  goalDisplayContainer: document.getElementById('goal-display-container'),
  goalDisplayText: document.getElementById('goal-display-text'),
  goalInput: document.getElementById('goal-input'),
  saveGoalBtn: document.getElementById('save-goal-btn'),
  cancelGoalBtn: document.getElementById('cancel-goal-btn'),
  
  todayStatusContainer: document.getElementById('today-status-container'),
  quickRecordBtn: document.getElementById('quick-record-btn'),
  
  prevMonthBtn: document.getElementById('prev-month-btn'),
  nextMonthBtn: document.getElementById('next-month-btn'),
  calendarMonthDisplay: document.getElementById('calendar-month-display'),
  calendarGrid: document.getElementById('calendar-grid'),
  monthlyStatsText: document.getElementById('monthly-stats-text'),
  
  modalOverlay: document.getElementById('record-modal-overlay'),
  recordModal: document.getElementById('record-modal'),
  recordModalDate: document.getElementById('record-modal-date'),
  recordModalSubtitle: document.getElementById('record-modal-subtitle'),
  recordModalDeleteContainer: document.getElementById('record-modal-delete-container'),
  modalDeleteBtn: document.getElementById('modal-delete-btn'),
  cancelRecordBtn: document.getElementById('cancel-record-btn'),
  saveRecordBtn: document.getElementById('save-record-btn'),
  emojiBtns: document.querySelectorAll('.emoji-btn'),
  emojiPromptText: document.getElementById('emoji-prompt-text'),
};

function renderUI() {
  // Goal
  if (appState.data.goal.trim() !== '') {
    elements.goalDisplayText.textContent = appState.data.goal;
  } else {
    elements.goalDisplayText.textContent = "ここをタップして目的を設定";
  }

  // Today's Status
  const todayStr = appState.getTodayStr();
  const todayRecord = appState.data.records[todayStr];
  if (todayRecord) {
    elements.todayStatusContainer.innerHTML = `今日：できた ${todayRecord}`;
    elements.quickRecordBtn.style.display = 'none';
  } else {
    elements.todayStatusContainer.innerHTML = `今日：まだ`;
    elements.quickRecordBtn.style.display = 'inline-block';
  }

  // Calendar Header & Stats
  const year = appState.viewDate.getFullYear();
  const month = appState.viewDate.getMonth() + 1;
  elements.calendarMonthDisplay.textContent = `${year}年${month}月`;
  elements.monthlyStatsText.innerHTML = `今月：${appState.getMonthlyCount()}日できた 🎉`;

  // Calendar Grid
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  
  let gridHTML = `<div class="day-header">日</div><div class="day-header">月</div><div class="day-header">火</div><div class="day-header">水</div><div class="day-header">木</div><div class="day-header">金</div><div class="day-header">土</div>`;
  
  for (let i = 0; i < firstDay; i++) {
    gridHTML += `<div class="calendar-cell empty"></div>`;
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const record = appState.data.records[dateStr];
    
    // highlight today
    const isToday = (dateStr === todayStr);
    const classes = ['calendar-cell'];
    if (isToday) classes.push('today');
    
    const content = record ? `<div class="record-emoji">${record}</div>` : `<div class="date-num">${day}</div>`;
    
    gridHTML += `<div class="${classes.join(' ')}" onclick="openModal('${dateStr}', ${month}, ${day})">${content}</div>`;
  }
  
  elements.calendarGrid.innerHTML = gridHTML;
}

// Modal handling
window.openModal = function(dateStr, month, day) {
  appState.selectedDateStr = dateStr;
  elements.recordModalDate.textContent = `${month}月${day}日`;
  
  const existingRecord = appState.data.records[dateStr];
  
  if (existingRecord) {
    elements.recordModalSubtitle.innerHTML = `今日：できた ${existingRecord}`;
    elements.recordModalDeleteContainer.style.display = 'block';
    elements.emojiPromptText.textContent = '絵文字変更';
    appState.selectedEmoji = existingRecord;
  } else {
    elements.recordModalSubtitle.textContent = '今日やったよ！';
    elements.recordModalDeleteContainer.style.display = 'none';
    elements.emojiPromptText.textContent = '絵文字を選択';
    appState.selectedEmoji = '😊';
  }
  
  updateEmojiSelection();
  
  elements.modalOverlay.classList.remove('hidden');
  elements.recordModal.classList.remove('hidden');
};

function closeModal() {
  elements.modalOverlay.classList.add('hidden');
  elements.recordModal.classList.add('hidden');
}

function updateEmojiSelection() {
  elements.emojiBtns.forEach(btn => {
    if (btn.dataset.emoji === appState.selectedEmoji) {
      btn.classList.add('selected');
    } else {
      btn.classList.remove('selected');
    }
  });
}

// Events
elements.goalDisplayContainer.addEventListener('click', () => {
  elements.homePage.classList.add('hidden');
  elements.goalPage.classList.remove('hidden');
  elements.goalInput.value = appState.data.goal;
});

elements.cancelGoalBtn.addEventListener('click', () => {
  elements.goalPage.classList.add('hidden');
  elements.homePage.classList.remove('hidden');
});

elements.saveGoalBtn.addEventListener('click', () => {
  appState.data.goal = elements.goalInput.value.trim();
  appState.save();
  elements.goalPage.classList.add('hidden');
  elements.homePage.classList.remove('hidden');
});

elements.quickRecordBtn.addEventListener('click', () => {
  appState.addRecord(appState.getTodayStr(), '😊');
});

elements.prevMonthBtn.addEventListener('click', () => {
  appState.viewDate.setMonth(appState.viewDate.getMonth() - 1);
  appState.render();
});

elements.nextMonthBtn.addEventListener('click', () => {
  appState.viewDate.setMonth(appState.viewDate.getMonth() + 1);
  appState.render();
});

elements.cancelRecordBtn.addEventListener('click', closeModal);
elements.modalOverlay.addEventListener('click', closeModal);

elements.modalDeleteBtn.addEventListener('click', () => {
  if (appState.selectedDateStr) {
    appState.deleteRecord(appState.selectedDateStr);
    closeModal();
  }
});

elements.emojiBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    appState.selectedEmoji = e.target.dataset.emoji;
    updateEmojiSelection();
  });
});

elements.saveRecordBtn.addEventListener('click', () => {
  if (appState.selectedDateStr) {
    appState.addRecord(appState.selectedDateStr, appState.selectedEmoji);
    closeModal();
  }
});

function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.getElementById('toast-container').appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Init
appState.load();
appState.render();
