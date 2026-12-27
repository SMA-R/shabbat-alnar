let messages = JSON.parse(localStorage.getItem('mashabMessages')) || [];
let isSamrahStarted = false;
let isSoundPlaying = false;
let audioCtx = null;
let fireNode = null;

const setupScreen = document.getElementById('setup-screen');
const mashabScreen = document.getElementById('mashab-screen');
const mashabTitle = document.getElementById('mashab-title');
const ownerInput = document.getElementById('owner-name-input');

const fireSoundBtn = document.getElementById('fire-sound-btn');
const tvScreen = document.getElementById('tv-screen');
const toggleTvBtn = document.getElementById('toggle-tv-btn');
const timerDigits = document.getElementById('countdown-timer');

const fireEmoji = document.getElementById('fire-emoji');
const woodCount = document.getElementById('wood-count');
const msgCount = document.getElementById('msg-count');
const foodItems = document.getElementById('food-items');
const nextFoodHint = document.getElementById('next-food-hint');
const messagesList = document.getElementById('messages-list');
const lockStatus = document.getElementById('lock-status');
const toggleSamrahBtn = document.getElementById('toggle-samrah-btn');
const modal = document.getElementById('wood-modal');

// توليد صوت طقطقة النار برمجياً بدون روابط خارجية
function startFireCrackling() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const bufferSize = audioCtx.sampleRate * 3;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    // صوت وهج النار مع طقطقة الحطب العشوائية
    const rumble = (Math.random() * 2 - 1) * 0.04;
    const crackle = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.6 : 0;
    data[i] = rumble + crackle;
  }

  fireNode = audioCtx.createBufferSource();
  fireNode.buffer = buffer;
  fireNode.loop = true;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;

  fireNode.connect(filter);
  filter.connect(audioCtx.destination);
  fireNode.start();
}

function stopFireCrackling() {
  if (fireNode) {
    fireNode.stop();
    fireNode.disconnect();
  }
  if (audioCtx) {
    audioCtx.close();
  }
}

fireSoundBtn.onclick = () => {
  if (isSoundPlaying) {
    stopFireCrackling();
    fireSoundBtn.innerText = '🔇 صوت الحطب';
    fireSoundBtn.classList.remove('active-sound');
  } else {
    startFireCrackling();
    fireSoundBtn.innerText = '🔊 صوت الحطب شغال';
    fireSoundBtn.classList.add('active-sound');
  }
  isSoundPlaying = !isSoundPlaying;
};

// تشغيل المسلسل
document.getElementById('watch-tv-btn').onclick = () => {
  const query = encodeURIComponent('مسلسل وضحى وابن عجلان الحلقة 1');
  window.open('https://youtube.com' + query, '_blank');
};

function openMashab(name) {
  const formattedName = name.startsWith('مشب') ? name : 'مشب ' + name;
  mashabTitle.innerText = '🔥 ' + formattedName;
  setupScreen.classList.add('hidden');
  mashabScreen.classList.remove('hidden');
  renderMashab();
}

const savedName = localStorage.getItem('mashabOwnerName');
if (savedName) {
  openMashab(savedName);
}

document.getElementById('create-mashab-btn').onclick = () => {
  const name = ownerInput.value.trim();
  if (!name) {
    alert('اكتب اسمك أول عشان نفتح لك المشب!');
    return;
  }
  localStorage.setItem('mashabOwnerName', name);
  openMashab(name);
};

document.getElementById('change-name-btn').onclick = () => {
  mashabScreen.classList.add('hidden');
  setupScreen.classList.remove('hidden');
};

document.getElementById('share-btn').onclick = () => {
  const owner = localStorage.getItem('mashabOwnerName') || 'صاحب المشب';
  const shareText = `🔥 حياكم الله في ${owner.startsWith('مشب') ? owner : 'مشب ' + owner}!\nارمِ حطبتك في النار واختر مشروبك، وخلّ سالفتك للسمرة ليلة الجمعة 🪵☕\nرابط المشب: ${window.location.href}`;
  
  navigator.clipboard.writeText(shareText).then(() => {
    alert('✅ تم نسخ رسالة الدعوة والرابط! الصقها الحين في الواتساب أو السناب لأصحابك.');
  }).catch(() => {
    alert(shareText);
  });
};

function startCountdown() {
  setInterval(() => {
    const now = new Date();
    const target = new Date(now);
    const daysUntilThursday = (4 - now.getDay() + 7) % 7;
    target.setDate(now.getDate() + daysUntilThursday);
    target.setHours(21, 0, 0, 0);

    if (now > target) {
      target.setDate(target.getDate() + 7);
    }

    const diff = target - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    timerDigits.innerText = `${days} يوم : ${hours} ساعة : ${minutes} دقيقة : ${seconds} ثانية`;
  }, 1000);
}
startCountdown();

toggleTvBtn.onclick = () => {
  tvScreen.classList.toggle('hidden');
  toggleTvBtn.innerText = tvScreen.classList.contains('hidden') ? 'إظهار' : 'تصغير';
};

document.getElementById('open-modal-btn').onclick = () => {
  modal.classList.remove('hidden');
};

document.getElementById('close-modal-btn').onclick = () => {
  modal.classList.add('hidden');
};

toggleSamrahBtn.onclick = () => {
  isSamrahStarted = !isSamrahStarted;
  if (isSamrahStarted) {
    toggleSamrahBtn.innerText = '🔒 قفل السوالف';
    lockStatus.innerText = '🔥 بدأت السمرة! تقدر تقرأ سوالف أصحابك الحين';
  } else {
    toggleSamrahBtn.innerText = '🌙 فتح تجريبي للسوالف';
    lockStatus.innerText = '🔒 السوالف مقفلة لين يخلص العداد وتبدأ السمرة';
  }
  renderMashab();
};

function updateFood(currentCount) {
  let foods = ['☕ قهوة وتمر'];
  let hint = '';

  if (currentCount >= 3) foods.push('🥞 صاج مراصيع');
  if (currentCount >= 5) foods.push('🍯 حنيني دافئ');
  if (currentCount >= 8) foods.push('🍲 قدر كبسة على الجمر');

  if (currentCount < 3) {
    hint = `باقي ${3 - currentCount} حطبة وتنزل المراصيع!`;
  } else if (currentCount < 5) {
    hint = `باقي ${5 - currentCount} حطبة ويجهز الحنيني!`;
  } else if (currentCount < 8) {
    hint = `باقي ${8 - currentCount} حطبة وننصب قدر الكبسة!`;
  } else {
    hint = 'ما شاء الله! اكتملت وليمة الشتاء 🔥';
  }

  foodItems.innerText = foods.join(' • ');
  nextFoodHint.innerText = hint;
}

function renderMashab() {
  const count = messages.length;
  woodCount.innerText = count;
  msgCount.innerText = count;

  let newSize = 60 + (count * 6);
  fireEmoji.style.fontSize = Math.min(newSize, 110) + 'px';
  updateFood(count);

  messagesList.innerHTML = '';
  messages.forEach(item => {
    const card = document.createElement('div');
    card.className = 'msg-card';
    
    const textClass = isSamrahStarted ? 'msg-body' : 'msg-body blurred-text';
    const textContent = isSamrahStarted ? item.text : 'هذه السالفة مخفية لين تبدأ السمرة وتنفتح الكراتين';

    card.innerHTML = `
      <div class="msg-header">
        <span>👤 ${item.sender} (حطب ${item.wood})</span>
        <span>${item.drink}</span>
      </div>
      <div class="${textClass}">${textContent}</div>
    `;
    messagesList.appendChild(card);
  });
}

document.getElementById('submit-wood-btn').onclick = () => {
  const senderName = document.getElementById('sender-name').value.trim();
  const message = document.getElementById('message-text').value.trim();
  const wood = document.getElementById('wood-type').value;
  const drink = document.getElementById('drink-type').value;

  if (!senderName || !message) {
    alert('فضلاً اكتب اسمك وسالفتك قبل ما ترمي الحطبة!');
    return;
  }

  messages.push({
    sender: senderName,
    wood: wood,
    drink: drink,
    text: message
  });

  localStorage.setItem('mashabMessages', JSON.stringify(messages));
  renderMashab();

  alert('تسلم يا ' + senderName + '! انرمت حطبتك في النار 🔥');
  
  document.getElementById('sender-name').value = '';
  document.getElementById('message-text').value = '';
  modal.classList.add('hidden');
};
