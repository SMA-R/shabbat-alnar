var PROJECT_ID = "shabbat-alnar";
var BASE_URL = ["https://firestore", "googleapis", "com/v1/projects/"].join(".") + PROJECT_ID + "/databases/(default)/documents/camps";
var urlParams = new URLSearchParams(window.location.search);
var campId = urlParams.get('id');
var myLocalCampId = localStorage.getItem('myCampId');

var messages = [];
var userProfile = { name: '', gender: 'girl', outfit: 'farwah' };
var isSamrahStarted = false;
var isSoundPlaying = false;
var audioCtx = null;
var fireNode = null;

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function openModal(id) {
  var el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

function closeModal(id) {
  var el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

function updateActiveButtons(groupId, activeValue) {
  var buttons = document.querySelectorAll('#' + groupId + ' .opt-btn');
  for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].getAttribute('data-val') === activeValue) {
      buttons[i].classList.add('active');
    } else {
      buttons[i].classList.remove('active');
    }
  }
}

function selectOption(groupId, key, val) {
  userProfile[key] = val;
  updateActiveButtons(groupId, val);
}

function applyCharacterVisuals() {
  var titleName = userProfile.name.indexOf('مخيم') === 0 ? userProfile.name : 'مخيم ' + userProfile.name;
  document.getElementById('mashab-title').innerText = '⛺ ' + titleName;

  var headwear = document.getElementById('char-headwear');
  var agal = document.getElementById('char-agal');
  var coat = document.getElementById('char-coat');
  var furTrim = document.getElementById('char-fur-trim');
  var shawlWrap = document.getElementById('char-shawl-wrap');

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
}

function loadCampFromCloud(targetId) {
  fetch(BASE_URL + "/" + targetId)
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.fields) {
        var f = data.fields;
        userProfile.name = f.name ? f.name.stringValue : 'مخيمنا';
        userProfile.gender = f.gender ? f.gender.stringValue : 'girl';
        userProfile.outfit = f.outfit ? f.outfit.stringValue : 'farwah';
        var rawMsgs = f.messagesJson ? f.messagesJson.stringValue : '[]';
        messages = JSON.parse(rawMsgs);

        applyCharacterVisuals();
        document.getElementById('setup-screen').classList.add('hidden');
        document.getElementById('mashab-screen').classList.remove('hidden');

        var isOwner = (myLocalCampId === targetId);
        document.getElementById('char-settings-btn').style.display = isOwner ? 'flex' : 'none';
        document.getElementById('toggle-samrah-btn').style.display = isOwner ? 'inline-block' : 'none';
        if (!isOwner) {
          document.getElementById('new-camp-btn').classList.remove('hidden');
        }
        renderMessagesAndFood();
      } else {
        alert('عذراً، هذا المخيم غير موجود! يمكنك إنشاء مخيمك الآن.');
        window.history.replaceState({}, '', window.location.pathname);
      }
    });
}

if (campId) {
  loadCampFromCloud(campId);
} else if (myLocalCampId) {
  window.history.replaceState({}, '', '?id=' + myLocalCampId);
  campId = myLocalCampId;
  loadCampFromCloud(campId);
}
function saveCampToCloud(targetId, callback) {
  var payload = {
    fields: {
      name: { stringValue: userProfile.name },
      gender: { stringValue: userProfile.gender },
      outfit: { stringValue: userProfile.outfit },
      messagesJson: { stringValue: JSON.stringify(messages) }
    }
  };
  fetch(BASE_URL + "/" + targetId, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
  .then(function(res) { return res.json(); })
  .then(function() { if (callback) callback(); })
  .catch(function(err) { alert('حدث خطأ في الاتصال: ' + err.message); });
}

function createMashab() {
  var nameVal = document.getElementById('owner-name-input').value.trim();
  if (!nameVal) {
    alert('اكتب اسم لمخيمك أول عشان ننصبه لك!');
    return;
  }
  var btn = document.getElementById('create-btn');
  btn.innerText = 'جاري نصب المخيم... ⏳';
  btn.disabled = true;

  var newId = generateId();
  userProfile.name = nameVal;
  messages = [];

  saveCampToCloud(newId, function() {
    localStorage.setItem('myCampId', newId);
    myLocalCampId = newId;
    campId = newId;
    window.history.replaceState({}, '', '?id=' + newId);
    loadCampFromCloud(newId);
  });
}

function createNewCampForVisitor() {
  localStorage.removeItem('myCampId');
  window.location.href = window.location.pathname;
}

function openCharSettings() {
  document.getElementById('edit-owner-name').value = userProfile.name;
  updateActiveButtons('modal-gender', userProfile.gender);
  updateActiveButtons('modal-outfit', userProfile.outfit);
  openModal('char-modal');
}

function saveCharSettings() {
  var newName = document.getElementById('edit-owner-name').value.trim();
  if (newName) userProfile.name = newName;
  saveCampToCloud(campId, function() {
    applyCharacterVisuals();
    closeModal('char-modal');
  });
}

function watchTv() {
  var query = encodeURIComponent('مسلسل وضحى وابن عجلان الحلقة 1');
 window.open('https://www.' + 'youtube' + '.com/results?search_query=' + query, '_blank');
}

function startFireCrackling() {
  var AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();
  var bufferSize = audioCtx.sampleRate * 3;
  var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  var data = buffer.getChannelData(0);

  for (var i = 0; i < bufferSize; i++) {
    var rumble = (Math.random() * 2 - 1) * 0.04;
    var crackle = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.6 : 0;
    data[i] = rumble + crackle;
  }

  fireNode = audioCtx.createBufferSource();
  fireNode.buffer = buffer;
  fireNode.loop = true;

  var filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;

  fireNode.connect(filter);
  filter.connect(audioCtx.destination);
  fireNode.start();
}

function stopFireCrackling() {
  if (fireNode) { fireNode.stop(); fireNode.disconnect(); }
  if (audioCtx) { audioCtx.close(); }
}

function toggleFireSound() {
  var fireSoundBtn = document.getElementById('fire-sound-btn');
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
}

function shareCamp() {
  var titleName = userProfile.name.indexOf('مخيم') === 0 ? userProfile.name : 'مخيم ' + userProfile.name;
  var shareUrl = window.location.origin + window.location.pathname + '?id=' + campId;
  var shareText = '⛺🔥 حياكم الله في ' + titleName + '!\nليلة قمرا ونجوم.. ارمِ حطبتك في النار وخلّ سالفتك للسمرة 🪵☕\nالرابط: ' + shareUrl;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText).then(function() {
      alert('✅ تم نسخ رسالة الدعوة ورابط مخيمك الخاص! الصقه الحين لأصحابك.');
    });
  } else {
    alert(shareText);
  }
}

setInterval(function() {
  var now = new Date();
  var target = new Date(now);
  var daysUntilThursday = (4 - now.getDay() + 7) % 7;
  target.setDate(now.getDate() + daysUntilThursday);
  target.setHours(21, 0, 0, 0);
  if (now > target) target.setDate(target.getDate() + 7);

  var diff = target - now;
  var d = Math.floor(diff / (1000 * 60 * 60 * 24));
  var h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  var m = Math.floor((diff / 1000 / 60) % 60);
  var s = Math.floor((diff / 1000) % 60);

  document.getElementById('countdown-timer').innerText = d + 'ي : ' + h + 'س : ' + m + 'د : ' + s + 'ث';
}, 1000);

function toggleSamrah() {
  isSamrahStarted = !isSamrahStarted;
  var btn = document.getElementById('toggle-samrah-btn');
  btn.innerText = isSamrahStarted ? '🔒 قفل' : '🌙 فتح تجريبي';
  document.getElementById('lock-status').innerText = isSamrahStarted ? '🔥 بدأت السمرة!' : '🔒 مقفلة لين يخلص العداد';
  renderMessagesAndFood();
}

function renderMessagesAndFood() {
  var count = messages.length;
  document.getElementById('wood-count').innerText = count;
  document.getElementById('msg-count').innerText = count;

  var flames = document.getElementById('svg-flames');
  if (flames) {
    var scale = Math.min(1 + (count * 0.08), 1.6);
    flames.style.transform = 'scale(' + scale + ')';
  }

  var foods = ['☕ قهوة وتمر'];
  var hint = '';
  if (count >= 3) foods.push('🥞 مراصيع');
  if (count >= 5) foods.push('🍯 حنيني');
  if (count >= 8) foods.push('🍲 كبسة');

  if (count < 3) hint = 'باقي ' + (3 - count) + ' حطبة وتنزل المراصيع!';
  else if (count < 5) hint = 'باقي ' + (5 - count) + ' حطبة ويجهز الحنيني!';
  else if (count < 8) hint = 'باقي ' + (8 - count) + ' حطبة وننصب قدر الكبسة!';
  else hint = 'ما شاء الله! اكتملت وليمة المخيم 🔥';

  document.getElementById('food-items').innerText = foods.join(' • ');
  document.getElementById('next-food-hint').innerText = hint;

  var list = document.getElementById('messages-list');
  list.innerHTML = '';
  for (var i = 0; i < messages.length; i++) {
    var item = messages[i];
    var card = document.createElement('div');
    card.className = 'msg-card';
    var textClass = isSamrahStarted ? 'msg-body' : 'msg-body blurred-text';
    var textContent = isSamrahStarted ? item.text : 'هذه السالفة مخفية لين تبدأ السمرة';

    card.innerHTML = '<div class="msg-header"><span>👤 ' + item.sender + ' (حطب ' + item.wood + ')</span><span>' + item.drink + '</span></div><div class="' + textClass + '">' + textContent + '</div>';
    list.appendChild(card);
  }
}

function submitWood() {
  var senderName = document.getElementById('sender-name').value.trim();
  var message = document.getElementById('message-text').value.trim();
  var wood = document.getElementById('wood-type').value;
  var drink = document.getElementById('drink-type').value;

  if (!senderName || !message) {
    alert('فضلاً اكتب اسمك وسالفتك!');
    return;
  }

  var btn = document.getElementById('submit-wood-btn');
  btn.innerText = 'جاري رمي الحطبة... 🔥';
  btn.disabled = true;

  var newMsg = { sender: senderName, wood: wood, drink: drink, text: message };
  messages.push(newMsg);

  saveCampToCloud(campId, function() {
    renderMessagesAndFood();
    alert('تسلم يا ' + senderName + '! انرمت حطبتك في النار ووصلت لصاحب المخيم 🔥');
    document.getElementById('sender-name').value = '';
    document.getElementById('message-text').value = '';
    btn.innerText = 'ارمها في النار 🔥';
    btn.disabled = false;
    closeModal('wood-modal');
  });
}



