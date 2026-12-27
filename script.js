let messages = JSON.parse(localStorage.getItem('mashabMessages')) || [];
let userProfile = JSON.parse(localStorage.getItem('mashabProfile')) || {
  name: '',
  gender: 'girl',
  outfit: 'farwah'
};

let isSamrahStarted = false;
let isSoundPlaying = false;
let audioCtx = null;
let fireNode = null;

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

function setupOptionGroup(groupId, callback) {
  const buttons = document.querySelectorAll(`#${groupId} .opt-btn`);
  buttons.forEach(btn => {
    btn.onclick = () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      callback(btn.dataset.val);
    };
  });
}

setupOptionGroup('setup-gender', val => userProfile.gender = val);
setupOptionGroup('setup-outfit', val => userProfile.outfit = val);
setupOptionGroup('modal-gender', val => userProfile.gender = val);
setupOptionGroup('modal-outfit', val => userProfile.outfit = val);

function renderCamp() {
  const titleName = userProfile.name.startsWith('مخيم') ? userProfile.name : 'مخيم ' + userProfile.name;
  document.getElementById('mashab-title').innerText = '⛺ ' + titleName;

  const headwear = document.getElementById('char-headwear');
  const coat = document.getElementById('char-coat');
  if (headwear && coat) {
    headwear.setAttribute('fill', userProfile.gender === 'boy' ? '#d32f2f' : '#212121');
    coat.setAttribute('fill', userProfile.outfit === 'farwah' ? '#5d4037' : '#8d6e63');
  }

  document.getElementById('setup-screen').classList.add('hidden');
  document.getElementById('mashab-screen').classList.remove('hidden');
  renderMessagesAndFood();
}

if (userProfile.name) {
  renderCamp();
}

document.getElementById('create-mashab-btn').onclick = () => {
  const nameVal = document.getElementById('owner-name-input').value.trim();
  if (!nameVal) {
    alert('اكتب اسمك أول عشان ننصب لك المخيم!');
    return;
  }
  userProfile.name = nameVal;
  localStorage.setItem('mashabProfile', JSON.stringify(userProfile));
  renderCamp();
};

document.getElementById('open-char-modal').onclick = () => {
  document.getElementById('edit-owner-name').value = userProfile.name;
  openModal('char-modal');
};

document.getElementById('save-char-btn').onclick = () => {
  const newName = document.getElementById('edit-owner-name').value.trim();
  if (newName) userProfile.name = newName;
  localStorage.setItem('mashabProfile', JSON.stringify(userProfile));
  renderCamp();
  closeModal('char-modal');
};

document.getElementById('open-tv-modal').onclick = () => openModal('tv-modal');
document.getElementById('open-modal-btn').onclick = () => openModal('wood-modal');
document.getElementById('open-messages-btn').onclick = () => openModal('messages-modal');

document.getElementById('watch-tv-btn').onclick = () => {
  const query = encodeURIComponent('مسلسل وضحى وابن عجلان الحلقة 1');
  window.open('https://youtube.com' + query, '_blank');
};

function startFireCrackling() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const bufferSize = audioCtx.sampleRate * 3;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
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

const fireSoundBtn = document.getElementById('fire-sound-btn');
fireSoundBtn.onclick = () => {
  if (isSoundPlaying) {
    stopFireCrackling();
    fireSoundBtn.innerText = '🔇';
    fireSoundBtn.classList.remove('active-sound');
  } else {
    startFireCrackling();
    fireSoundBtn.innerText = '🔊';
    fireSoundBtn.classList.add('active-sound');
  }
  isSoundPlaying = !isSoundPlaying;
};

document.getElementById('share-btn').onclick = () => {
  const titleName = userProfile.name.startsWith('مخيم') ? userProfile.name : 'مخيم ' + userProfile.name;
  const shareText = `⛺🔥 حياكم الله في ${titleName}!\nليلة قمرا ونجوم.. ارمِ حطبتك في النار وخلّ سالفتك للسمرة 🪵☕\nالرابط: ${window.location.href}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText).then(() => {
      alert('✅ تم نسخ رسالة الدعوة والرابط! الصقها الحين لأصحابك.');
    });
  } else {
    alert(shareText);
  }
};

setInterval(() => {
  const now = new Date();
  const target = new Date(now);
  const daysUntilThursday = (4 - now.getDay() + 7) % 7;
  target.setDate(now.getDate() + daysUntilThursday);
  target.setHours(21, 0, 0, 0);
  if (now > target) target.setDate(target.getDate() + 7);

  const diff = target - now;
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById('countdown-timer').innerText = `${d}ي : ${h}س : ${m}د : ${s}ث`;
}, 1000);

document.getElementById('toggle-samrah-btn').onclick = function() {
  isSamrahStarted = !isSamrahStarted;
  this.innerText = isSamrahStarted ? '🔒 قفل' : '🌙 فتح تجريبي';
  document.getElementById('lock-status').innerText = isSamrahStarted ? '🔥 بدأت السمرة!' : '🔒 مقفلة لين يخلص العداد';
  renderMessagesAndFood();
};

function renderMessagesAndFood() {
  const count = messages.length;
  document.getElementById('wood-count').innerText = count;
  document.getElementById('msg-count').innerText = count;

  const flames = document.getElementById('svg-flames');
  if (flames) {
    const scale = Math.min(1 + (count * 0.08), 1.6);
    flames.style.transform = `scale(${scale})`;
  }

  let foods = ['☕ قهوة وتمر'];
  let hint = '';
  if (count >= 3) foods.push('🥞 مراصيع');
  if (count >= 5) foods.push('🍯 حنيني');
  if (count >= 8) foods.push('🍲 كبسة');

  if (count < 3) hint = `باقي ${3 - count} حطبة وتنزل المراصيع!`;
  else if (count < 5) hint = `باقي ${5 - count} حطبة ويجهز الحنيني!`;
  else if (count < 8) hint = `باقي ${8 - count} حطبة وننصب قدر الكبسة!`;
  else hint = 'ما شاء الله! اكتملت وليمة المخيم 🔥';

  document.getElementById('food-items').innerText = foods.join(' • ');
  document.getElementById('next-food-hint').innerText = hint;

  const list = document.getElementById('messages-list');
  list.innerHTML = '';
  messages.forEach(item => {
    const card = document.createElement('div');
    card.className = 'msg-card';
    const textClass = isSamrahStarted ? 'msg-body' : 'msg-body blurred-text';
    const textContent = isSamrahStarted ? item.text : 'هذه السالفة مخفية لين تبدأ السمرة';

    card.innerHTML = `
      <div class="msg-header">
        <span>👤 ${item.sender} (حطب ${item.wood})</span>
        <span>${item.drink}</span>
      </div>
      <div class="${textClass}">${textContent}</div>
    `;
    list.appendChild(card);
  });
}

document.getElementById('submit-wood-btn').onclick = () => {
  const senderName = document.getElementById('sender-name').value.trim();
  const message = document.getElementById('message-text').value.trim();
  const wood = document.getElementById('wood-type').value;
  const drink = document.getElementById('drink-type').value;

  if (!senderName || !message) {
    alert('فضلاً اكتب اسمك وسالفتك!');
    return;
  }

  messages.push({ sender: senderName, wood, drink, text: message });
  localStorage.setItem('mashabMessages', JSON.stringify(messages));
  renderMessagesAndFood();

  alert('تسلم يا ' + senderName + '! انرمت حطبتك في النار 🔥');
  document.getElementById('sender-name').value = '';
  document.getElementById('message-text').value = '';
  closeModal('wood-modal');
};
