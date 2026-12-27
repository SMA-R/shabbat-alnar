let savedMsgs = localStorage.getItem('mashabMessages');
let messages = savedMsgs ? JSON.parse(savedMsgs) : new Array();

let savedProf = localStorage.getItem('mashabProfile');
let userProfile = savedProf ? JSON.parse(savedProf) : {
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

function updateActiveButtons(groupId, activeValue) {
  const buttons = document.querySelectorAll('#' + groupId + ' .opt-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-val') === activeValue) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function setupOptionGroup(groupId, callback) {
  const buttons = document.querySelectorAll('#' + groupId + ' .opt-btn');
  buttons.forEach(btn => {
    btn.onclick = function() {
      const val = this.getAttribute('data-val');
      updateActiveButtons(groupId, val);
      callback(val);
    };
  });
}

setupOptionGroup('setup-gender', function(val) { userProfile.gender = val; });
setupOptionGroup('setup-outfit', function(val) { userProfile.outfit = val; });
setupOptionGroup('modal-gender', function(val) { userProfile.gender = val; });
setupOptionGroup('modal-outfit', function(val) { userProfile.outfit = val; });

function renderCamp() {
  const titleName = userProfile.name.startsWith('مخيم') ? userProfile.name : 'مخيم ' + userProfile.name;
  document.getElementById('mashab-title').innerText = '⛺ ' + titleName;

  const headwear = document.getElementById('char-headwear');
  const agal = document.getElementById('char-agal');
  const coat = document.getElementById('char-coat');
  const furTrim = document.getElementById('char-fur-trim');
  const shawlWrap = document.getElementById('char-shawl-wrap');

  if (headwear && agal) {
    if (userProfile.gender === 'boy') {
      headwear.setAttribute('fill', '#c62828');
      agal.classList.remove('hidden');
    } else {
      headwear.setAttribute('fill', '#1c1c1c');
      agal.classList.add('hidden');
    }
  }

  if (coat && furTrim && shawlWrap) {
    if (userProfile.outfit === 'farwah') {
      coat.setAttribute('fill', '#4e342e');
      furTrim.classList.remove('hidden');
      shawlWrap.classList.add('hidden');
    } else {
      coat.setAttribute('fill', '#795548');
      furTrim.classList.add('hidden');
      shawlWrap.classList.remove('hidden');
    }
  }

  document.getElementById('setup-screen').classList.add('hidden');
  document.getElementById('mashab-screen').classList.remove('hidden');
  renderMessagesAndFood();
}

if (userProfile.name) {
  renderCamp();
}

document.getElementById('create-mashab-btn').onclick = function() {
  const nameVal = document.getElementById('owner-name-input').value.trim();
  if (!nameVal) {
    alert('اكتب اسمك أول عشان ننصب لك المخيم!');
    return;
  }
  userProfile.name = nameVal;
  localStorage.setItem('mashabProfile', JSON.stringify(userProfile));
  renderCamp();
};

document.getElementById('open-char-modal').onclick = function() {
  document.getElementById('edit-owner-name').value = userProfile.name;
  updateActiveButtons('modal-gender', userProfile.gender);
  updateActiveButtons('modal-outfit', userProfile.outfit);
  openModal('char-modal');
};

document.getElementById('save-char-btn').onclick = function() {
  const newName = document.getElementById('edit-owner-name').value.trim();
  if (newName) userProfile.name = newName;
  localStorage.setItem('mashabProfile', JSON.stringify(userProfile));
  renderCamp();
  closeModal('char-modal');
};

document.getElementById('open-tv-modal').onclick = function() { openModal('tv-modal'); };
document.getElementById('open-modal-btn').onclick = function() { openModal('wood-modal'); };
document.getElementById('open-messages-btn').onclick = function() { openModal('messages-modal'); };

document.getElementById('watch-tv-btn').onclick = function() {
  const query = encodeURIComponent('مسلسل وضحى وابن عجلان الحلقة 1');
  window.open('https://youtube.com' + query, '_blank');
};

function startFireCrackling() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();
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
fireSoundBtn.onclick = function() {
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

document.getElementById('share-btn').onclick = function() {
  const titleName = userProfile.name.startsWith('مخيم') ? userProfile.name : 'مخيم ' + userProfile.name;
  const shareText = '⛺🔥 حياكم الله في ' + titleName + '!\nليلة قمرا ونجوم.. ارمِ حطبتك في النار وخلّ سالفتك للسمرة 🪵☕\nالرابط: ' + window.location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText).then(function() {
      alert('✅ تم نسخ رسالة الدعوة والرابط! الصقها الحين لأصحابك.');
    });
  } else {
    alert(shareText);
  }
};

setInterval(function() {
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

  document.getElementById('countdown-timer').innerText = d + 'ي : ' + h + 'س : ' + m + 'د : ' + s + 'ث';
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
    flames.style.transform = 'scale(' + scale + ')';
  }

  let foods = ['☕ قهوة وتمر'];
  let hint = '';
  if (count >= 3) foods.push('🥞 مراصيع');
  if (count >= 5) foods.push('🍯 حنيني');
  if (count >= 8) foods.push('🍲 كبسة');

  if (count < 3) hint = 'باقي ' + (3 - count) + ' حطبة وتنزل المراصيع!';
  else if (count < 5) hint = 'باقي ' + (5 - count) + ' حطبة ويجهز الحنيني!';
  else if (count < 8) hint = 'باقي ' + (8 - count) + ' حطبة وننصب قدر الكبسة!';
  else hint = 'ما شاء الله! اكتملت وليمة المخيم 🔥';

  document.getElementById('food-items').innerText = foods.join(' • ');
  document.getElementById('next-food-hint').innerText = hint;

  const list = document.getElementById('messages-list');
  list.innerHTML = '';
  messages.forEach(function(item) {
    const card = document.createElement('div');
    card.className = 'msg-card';
    const textClass = isSamrahStarted ? 'msg-body' : 'msg-body blurred-text';
    const textContent = isSamrahStarted ? item.text : 'هذه السالفة مخفية لين تبدأ السمرة';

    card.innerHTML = '<div class="msg-header"><span>👤 ' + item.sender + ' (حطب ' + item.wood + ')</span><span>' + item.drink + '</span></div><div class="' + textClass + '">' + textContent + '</div>';
    list.appendChild(card);
  });
}

document.getElementById('submit-wood-btn').onclick = function() {
  const senderName = document.getElementById('sender-name').value.trim();
  const message = document.getElementById('message-text').value.trim();
  const wood = document.getElementById('wood-type').value;
  const drink = document.getElementById('drink-type').value;

  if (!senderName || !message) {
    alert('فضلاً اكتب اسمك وسالفتك!');
    return;
  }

  messages.push({ sender: senderName, wood: wood, drink: drink, text: message });
  localStorage.setItem('mashabMessages', JSON.stringify(messages));
  renderMessagesAndFood();

  alert('تسلم يا ' + senderName + '! انرمت حطبتك في النار 🔥');
  document.getElementById('sender-name').value = '';
  document.getElementById('message-text').value = '';
  closeModal('wood-modal');
};
