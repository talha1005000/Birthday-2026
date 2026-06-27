/* ============================================
   SAWERA — Birthday Experience  ·  v4 (lightweight)
   Simple click-driven transitions, no per-frame scroll math
   ============================================ */

const PASSCODE = "0107";

function goToScreen(fromId, toId) {
  const from = document.getElementById(fromId);
  const to = document.getElementById(toId);
  if (from) from.classList.remove('active');
  if (to) to.classList.add('active');
}

/* -------------------------------------------
   SCREEN 1 — Lock
------------------------------------------- */
(function lockScreen() {
  let entered = '';
  const dotsEl = document.getElementById('lockDots');
  const dots = dotsEl.querySelectorAll('.dot');
  const errorEl = document.getElementById('lockError');
  const hintEl = document.getElementById('lockHint');
  const portrait = document.getElementById('lockPortrait');
  const keypad = document.getElementById('keypad');

  function renderDots() { dots.forEach((d, i) => d.classList.toggle('filled', i < entered.length)); }

  function showHint() {
    hintEl.textContent = "The Day You Landed on Earth";
    setTimeout(() => { hintEl.textContent = 'Hint — click on picture to know passkey!'; }, 3500);
  }
  portrait.addEventListener('click', showHint);
  portrait.addEventListener('keypress', e => { if (e.key === 'Enter') showHint(); });

  function checkCode() {
    if (entered === PASSCODE) {
      setTimeout(() => {
        goToScreen('screen-lock', 'screen-loading');
        runLoadingScreen();
      }, 250);
    } else {
      errorEl.classList.add('show');
      dotsEl.classList.add('shake');
      setTimeout(() => { dotsEl.classList.remove('shake'); entered = ''; renderDots(); }, 400);
      setTimeout(() => errorEl.classList.remove('show'), 2000);
    }
  }

  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.key');
    if (!btn) return;
    const key = btn.dataset.key;
    if (key === 'back') { entered = entered.slice(0, -1); renderDots(); return; }
    if (entered.length < 4) {
      entered += key;
      renderDots();
      if (entered.length === 4) checkCode();
    }
  });
})();

/* -------------------------------------------
   SCREEN 1.5 — Loading transition
------------------------------------------- */
function runLoadingScreen() {
  const fill = document.getElementById('loadingBarFill');
  const duration = 2200;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 2);
    fill.style.width = (eased * 100) + '%';
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  setTimeout(() => {
    goToScreen('screen-loading', 'screen-start');
    fill.style.width = '0%';
  }, duration);
}

/* -------------------------------------------
   SCREEN 2 — Start
------------------------------------------- */
document.getElementById('startBtn').addEventListener('click', () => {
  goToScreen('screen-start', 'screen-age');
  document.getElementById('musicPlayer').classList.add('ready');
  attemptAutoplay();
  runAgeCounter();
});

/* -------------------------------------------
   SCREEN 2.5 — Happy Birthday + age count-up, then auto-advance
------------------------------------------- */
const AGE_YEARS = 22;
const AGE_MONTHS = 0;

function runAgeCounter() {
  const yearsEl = document.getElementById('ageYears');
  const monthsEl = document.getElementById('ageMonths');
  const duration = 1100;
  const start = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    yearsEl.textContent = Math.round(eased * AGE_YEARS);
    monthsEl.textContent = Math.round(eased * AGE_MONTHS);
    if (t < 1) requestAnimationFrame(tick);
    else {
      yearsEl.textContent = AGE_YEARS;
      monthsEl.textContent = AGE_MONTHS;
    }
  }
  requestAnimationFrame(tick);

  setTimeout(() => {
    goToScreen('screen-age', 'screen-memories');
  }, 3200);
}

/* -------------------------------------------
   SCREEN 3 — Memories gallery (coverflow carousel)
------------------------------------------- */
(function gallery() {
  const track = document.getElementById('memTrack');
  const prevBtn = document.getElementById('memPrev');
  const nextBtn = document.getElementById('memNext');
  let current = 0;
  const slides = [];

  for (let i = 0; i <= 30; i++) {
    const num = i + 1; // files are named 1.jpg .. 31.jpg
    const slide = document.createElement('div');
    slide.className = 'mem-slide';
    const img = document.createElement('img');
    img.src = `assets/photos/${num}.jpg`;
    img.alt = `Memory ${i + 1}`;
    img.loading = 'lazy';
    slide.appendChild(img);
    const glow = document.createElement('div');
    glow.className = 'mem-slide-glow';
    slide.appendChild(glow);
    slide.addEventListener('click', () => {
      const idx = slides.indexOf(slide);
      if (idx === current + 1 || (current === slides.length - 1 && idx === 0)) goNext();
      else if (idx === current - 1 || (current === 0 && idx === slides.length - 1)) goPrev();
    });
    track.appendChild(slide);
    slides.push(slide);
  }

  function render() {
    const n = slides.length;
    slides.forEach((slide, i) => {
      slide.classList.remove('pos-center', 'pos-left1', 'pos-right1', 'pos-left2', 'pos-right2', 'pos-hidden');
      const diff = (i - current + n) % n;
      if (diff === 0) slide.classList.add('pos-center');
      else if (diff === 1) slide.classList.add('pos-right1');
      else if (diff === n - 1) slide.classList.add('pos-left1');
      else if (diff === 2) slide.classList.add('pos-right2');
      else if (diff === n - 2) slide.classList.add('pos-left2');
      else slide.classList.add('pos-hidden');
    });
    updateProgress();
  }

  function updateProgress() {
    const n = slides.length;
    const currentEl = document.getElementById('memCurrent');
    const totalEl = document.getElementById('memTotal');
    const fillEl = document.getElementById('memProgressFill');
    if (currentEl) currentEl.textContent = current + 1;
    if (totalEl) totalEl.textContent = n;
    if (fillEl) fillEl.style.width = (((current + 1) / n) * 100) + '%';
  }

  function goNext() { current = (current + 1) % slides.length; render(); }
  function goPrev() { current = (current - 1 + slides.length) % slides.length; render(); }

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);

  // basic swipe support
  let touchStartX = null;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx > 40) goPrev();
    else if (dx < -40) goNext();
    touchStartX = null;
  }, { passive: true });

  render();
})();

document.getElementById('toLetterBtn').addEventListener('click', () => {
  goToScreen('screen-memories', 'screen-letter-intro');
});

document.getElementById('envelopeCard').addEventListener('click', () => {
  goToScreen('screen-letter-intro', 'screen-letter');
  showFullLetter();
});

document.getElementById('letterClose').addEventListener('click', () => {
  goToScreen('screen-letter', 'screen-memories');
});

/* -------------------------------------------
   SCREEN 4 — Letter (full message shown at once, original text unedited)
------------------------------------------- */
let letterStarted = false;
function showFullLetter() {
  if (letterStarted) return;
  letterStarted = true;

  const body = document.getElementById('letterBody');
  const blocks = [
    { text: "HAPPY BIRTHDAY MY KHUROOS ♥️🌍💍" },
    { text: "HAPPY BIRTHDAY MY LOVE❤️🫂💋🌎💐" },
    { text: "^^^____You don't need a special day to remind me how important you are in my life🌎🫵❤️🌸🥀" },
    { text: "I love you so much that I don't know if I could finish this paragraph because words really can't explain my love towards you 😍 ❤️ but I will be your future hubby and you be my sweet wifeyy in sha Allah 💋" },
    { text: "and I'm so happy that God brought me to you ✨💖 you're always there for me through thick or thin 🥺❤️you are most beautiful gift from Allah🫶🏻🌸🫀" },
    { text: "پر تیرے آگے کچھ بھی نہیں سب خاک برابر 🫠", urdu: true },
    { text: "You are the most beautiful and unexpected chapter of my life😘" },
    { text: "سب سے اوپر لکھا ہے تیرے نام کو خواہشوں سے جڑے سلسلوں میں کہیں 🫶🏻✨", urdu: true },
    { text: "You are my world and I never want to lose you . you'll never have to worry about me leaving you becoz you are the owner of my heart🫀💫" },
    { text: "Janaa THANK YOU for making me laugh and smile 😘😊when I'm sad or have a bad day 🙁" },
    { text: "تیرے نام دا پہلا حرف آندے میکوں سال دے صدمے بھل ویندن", urdu: true },
    { text: "you are always on my mind…you're all I want ,all I need.you are my whole entire world 🌎 you know I love you 😘 💓but you'll never know how much I love you becoz my love for you can't be expressed in words ❤‍🔥 I know I'm not the best ,but I'll always be here for you if you let me .how I wish that I could spend my whole life under the skies watching the Stars with you ?no amount of distance,pain , fights or differences in opinion can break my bond with you 😌💝" },
    { text: "I love uhhhhh💋💋love uhhh so muchhhhhh♥️✨" },
    { text: "دعا ہے اللہ پاک سے کہ وہ میری جان کو ریت کے ذروں __💖 سورج کی کرنوں __🌥️ پانی کے قطروں سے بھی زیادہ خوشیاں عطا فرمائے 🫠❤️ ہر خوشی ہر نعمت عطا فرمائے 💓 آ مین یا رب العالمین //💗✨🌻", urdu: true },
    { text: "I cannot find words to tell you how much I love you . you mean everything to me .plz stay by my side forever ♾️❤️ I cannot possibly think of loving anyone else the way I love you.i can't imagine my life without you.you mean so much to me .you filled my life with music 🎶 color ❤️ and laughter 😻" },
    { text: "Ⓞⓝⓒⓔ ⓐⓖⓐⓘⓝ ʜᴀᴘᴘʏ ʙɪʀᴛʜᴅᴀʏ my اَنت الحیات❤️🎂🎉🎁 ➶ ｡˚ 　　° *. * · ┊┊┊┊ ➶ ❁۪ ｡˚ ✧ ┊┊┊✧ ⁺ ⁺ 　° ┊┊❁ཻུ۪۪♡ ͎. ｡˚ 　　° ┊┊" },
    { text: "my chuzzi🎉🎁 ᴍᴀɴʏ ᴍᴀɴʏ ʀᴇᴛᴜʀɴ ᴏғ ᴛʜᴇ ᴅᴀʏ ᴍᴀʏ ʏᴏᴜ ʟɪᴠᴇ ʟᴏɴɢ ᴊᴀɴ ᴀʟʟᴀʜ ᴘaᴋ ᴀᴘᴋᴏ ʜᴀᴍᴇsʜᴀ ᴋʜᴜsʜ ʀᴋʜᴇ ᴅᴜɴɪᴀ ᴋɪ ʜᴀʀ ᴋʜᴜsʜɪɪ ᴀᴘᴋᴇ ᴋᴀᴅᴍᴜ ᴍᴀɪɴ ʜᴏ…ʜᴀᴘᴘʏ ʙɪʀᴛʜᴅᴀʏ ᴍʏ ᴅᴇᴀʀ ᴄᴜᴛɪᴇᴇ…❤️🍹🧧ᴍʏ sᴡᴇᴇᴛʜᴇᴀʀᴛ..❤️💕🌺 ᴍʏ ʜᴇᴀʀᴛʙᴇᴀᴛ..❤️🥀🎉 ᴍʏ ᴇᴠᴇʀʏᴛʜɪɴɢ..❤️❣️🧧 ᴍʏ ʟɪғᴇ..❤️🍹🧧 ᴍʏ ᴄʜᴜᴢzɪ..🐥😘🍹🧧 ᴍʏ ᴄʜᴜʀᴀɪʟ..🧟🍹🧧 ᴍʏ ᴍᴏᴏɴ..🌛🍹🧧 ᴍʏ ᴡᴏʀʟᴅ..🌏😘🍹 ᴍʏ ʟᴏᴠᴇ..😘🍹❣️🧧 ᴍʏ saᴋᴏᴏɴ😍😘🍹 ᴍʏ ᴢɪɴᴅᴀɢɪ 🥳😘🍹🧧 ᴍʏ ᴊᴀᴀɴ🫀🥰🧧🍹😘 ᴍʏ ᴡɪғᴇ🥰😘🍹🧧 ᴍᴀʏ ʏᴏᴜ ʟɪᴠᴇ ʟᴏɴɢ❤️🫂🎁" },
    { text: "ᴀʟᴡᴀʏs ʙᴇ ʜᴀᴘᴘʏ🫂🎁🎉" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "ᴸᴼᵛᴱ ᵞᴼᵁ ᴶᴬᴺᴬ💕🩷🧸🎀🥀" },
    { text: "تو میرا محبوب ہے جاناں🌸 تو اک تحفہ ہے خدا کا🎁 تجھے پا کے جواب ملا ہے اصل 🫶🏻 تو ہے وہ سوال خدا کا✨ تو ملا ہے یہ میری دعا کا اثر🤲🏻 تو مجھ سے دور نا جانا🥺", urdu: true },
    { text: "I can't explain it that how much I loveeee..........youhhhhhh....💋💗😚my heart ♡💜................pljjjjj stay with me forever ♾️💜🩷🌺🫀🥀💕🙊I LOVE YOU SOOOO MUCHHHHHHHH JANA🖇️🙈💞😘🥀♾️💕🌺🩷💋" },
    { text: "میری عام سی زندگی میں ۔۔۔۔🌏🤌 بہت بہت خاص ہو تم ۔۔۔۔۔ 👩‍❤️‍👨🙈👀🔐", urdu: true }
  ];

  body.innerHTML = '';
  blocks.forEach(block => {
    const p = document.createElement('p');
    p.textContent = block.text;
    if (block.urdu) { p.style.direction = 'rtl'; p.style.textAlign = 'right'; p.style.fontSize = '1.05rem'; p.style.color = 'var(--rose-lt)'; }
    body.appendChild(p);
  });
}

document.getElementById('celebrateBtn').addEventListener('click', () => {
  goToScreen('screen-letter', 'screen-question');
});
document.getElementById('restartFromLetterBtn').addEventListener('click', resetExperience);

/* -------------------------------------------
   SCREEN 5 — Will you marry me? easter egg
------------------------------------------- */
(function marryMe() {
  const noBtn = document.getElementById('qNo');
  const yesBtn = document.getElementById('qYes');
  const card = document.getElementById('questionCard');
  let dodgeCount = 0;
  const MAX_DODGES = 7;

  function moveCard() {
    if (dodgeCount >= MAX_DODGES) {
      // give up gracefully — let the card settle and shrink No to invite Yes
      card.classList.remove('runaway');
      card.style.position = '';
      card.style.left = ''; card.style.top = ''; card.style.transform = '';
      noBtn.style.opacity = '0.45';
      noBtn.style.pointerEvents = 'none';
      return;
    }
    dodgeCount++;

    const rect = card.getBoundingClientRect();
    const margin = 16;
    const maxX = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxY = Math.max(margin, window.innerHeight - rect.height - margin);

    card.classList.add('runaway');
    card.style.left = (margin + Math.random() * (maxX - margin)) + 'px';
    card.style.top = (margin + Math.random() * (maxY - margin)) + 'px';
    card.style.transform = `rotate(${(Math.random() - 0.5) * 6}deg)`;
  }

  noBtn.addEventListener('mouseenter', moveCard);
  noBtn.addEventListener('click', (e) => { e.preventDefault(); moveCard(); });
  noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); moveCard(); });

  yesBtn.addEventListener('click', () => {
    document.getElementById('celebrateOverlay').classList.add('show');
    launchConfetti();
  });

  document.getElementById('restartBtn').addEventListener('click', () => {
    document.getElementById('celebrateOverlay').classList.remove('show');
    card.classList.remove('runaway');
    card.style.position = ''; card.style.left = ''; card.style.top = ''; card.style.transform = '';
    noBtn.style.opacity = ''; noBtn.style.pointerEvents = '';
    dodgeCount = 0;
    resetExperience();
  });
})();

function resetExperience() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('celebrateOverlay').classList.remove('show');
  document.getElementById('screen-lock').classList.add('active');
  letterStarted = false;
  document.getElementById('letterBody').innerHTML = '';
  document.getElementById('ageYears').textContent = '0';
  document.getElementById('ageMonths').textContent = '0';
}

/* -------------------------------------------
   Confetti burst
------------------------------------------- */
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const colors = ['#D4524F', '#E8A0A0', '#F0C4C4', '#8a2a2a', '#FAEEEE'];
  let pieces = [];
  for (let i = 0; i < 140; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      r: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vy: Math.random() * 2 + 2,
      vx: (Math.random() - 0.5) * 2,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 8
    });
  }
  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color; ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); ctx.restore();
    });
    if (frame < 240) requestAnimationFrame(tick); else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  tick();
}

/* -------------------------------------------
   Music Player
------------------------------------------- */
const audio = document.getElementById('bgAudio');
const musicPlayer = document.getElementById('musicPlayer');
const musicToggle = document.getElementById('musicToggle');

function attemptAutoplay() {
  audio.volume = 0.55;
  audio.play().then(() => musicPlayer.classList.add('playing')).catch(() => {});
}
musicToggle.addEventListener('click', () => {
  if (audio.paused) { audio.play(); musicPlayer.classList.add('playing'); }
  else { audio.pause(); musicPlayer.classList.remove('playing'); }
});
