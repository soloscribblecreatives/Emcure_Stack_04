// EDIT GAME SETTINGS HERE. Screen 1 reads these values from the game.
var BeatSettings = {
  roundSeconds: 30,
  resultsDelayMs: 1000,
  proceedDelayMs: 1000,
  regularInterval: 0.55,       // Seconds between ordinary hearts.
  pinkChance: 0.28,            // Remaining ordinary hearts are red.
  bonusIntervalMin: 3.5,
  bonusIntervalMax: 5.5,
  red:  { points: 10, color: '#ef5356', speedMin: 185, speedMax: 310 },
  pink: { points: 20, color: '#ff8cc9', speedMin: 195, speedMax: 330 },
  gold: { points: 50, color: '#ffc44c', speedMin: 330, speedMax: 405 }
};

// The media elements are also the fallback for local-file WebViews that restrict XHR.
// Where available, decoded buffers mix effects independently over the ECG track.
var BeatAudio = (function () {
  var names = ['open', 'close', 'success', 'fail', 'boost', 'warning', 'counter', 'gold-pop'];
  var clips = {}, context, gain, muted = false;
  function prepare() {
    if (clips.open) { return; }
    var AudioEngine = window.AudioContext || window.webkitAudioContext;
    try {
      if (AudioEngine) {
        context = new AudioEngine();
        gain = context.createGain();
        gain.connect(context.destination);
      }
    } catch (error) { context = null; }
    names.forEach(function (name) {
      var url = 'slide2/audio/' + name + '.wav';
      var media = new Audio(url);
      media.preload = 'auto';
      var clip = clips[name] = { media: media, serial: 0 };
      if (!context) { return; }
      try {
        var request = new XMLHttpRequest();
        request.open('GET', url, true);
        request.responseType = 'arraybuffer';
        request.onload = function () {
          if (request.response && (request.status === 0 || request.status === 200)) {
            context.decodeAudioData(request.response, function (buffer) {
              clip.buffer = buffer;
            }, function () {});
          }
        };
        request.send();
      } catch (error) { /* The media element can still read the packaged file. */ }
    });
  }
  function unlock() {
    // Called directly by Start / Play again, while the browser has user activation.
    if (context && context.state !== 'running') {
      var resumed = context.resume();
      if (resumed && resumed.catch) { resumed.catch(function () {}); }
    }
    names.forEach(function (name) {
      var clip = clips[name];
      if (clip.buffer && context.state === 'running') { return; }
      var token = ++clip.serial;
      clip.media.muted = true;
      var promise = clip.media.play();
      function reset() {
        if (token !== clip.serial) { return; }
        clip.media.pause(); clip.media.currentTime = 0; clip.media.muted = muted;
      }
      if (promise && promise.then) { promise.then(reset, reset); }
      else { reset(); }
    });
  }
  function stop(name) {
    var clip = clips[name];
    clip.serial++;
    if (clip.source) {
      clip.source.onended = null;
      try { clip.source.stop(); } catch (error) {}
      clip.source.disconnect(); clip.source = null;
    }
    clip.media.pause();
  }
  function play(name, loop) {
    var clip = clips[name];
    stop(name);
    if (clip.buffer && context.state === 'running') {
      var source = context.createBufferSource();
      source.buffer = clip.buffer; source.loop = !!loop; source.connect(gain);
      clip.source = source;
      source.onended = function () { source.disconnect(); if (clip.source === source) { clip.source = null; } };
      source.start(); return;
    }
    clip.media.currentTime = 0; clip.media.loop = !!loop; clip.media.muted = muted;
    var started = clip.media.play();
    if (started && started.catch) { started.catch(function () {}); }
  }
  function mute(value) {
    muted = value;
    if (gain) { gain.gain.value = muted ? 0 : 1; }
    names.forEach(function (name) { clips[name].media.muted = muted; });
  }
  return { prepare: prepare, unlock: unlock, play: play, stop: stop, mute: mute,
    stopAll: function () { names.forEach(stop); } };
}());

// Canvas artwork only. The logical coordinate system always stays 1080 × 810.
function createBeatDrawing() {
  var ctx = document.getElementById('arena').getContext('2d');
  var field = { left: 40, top: 225, right: 1040, bottom: 752 };
  // Keep hearts proportional when a portrait monitor uses more vertical space.
  var heartScaleX = 1;
  var heartScaleY = 1;
  function resize() {
    var box = ctx.canvas.getBoundingClientRect();
    if (!box.width || !box.height) { return; }
    var ratio = (box.height / 810) / (box.width / 1080);
    heartScaleX = Math.sqrt(ratio);
    heartScaleY = 1 / heartScaleX;
  }
  var rim = 684;
  var halfBucket = 60;
  var background = document.getElementById('gridBitmap'); // Cache the static ECG paper once.
  background.width = 1080;
  background.height = 810;
  var grid = background.getContext('2d');
  grid.fillStyle = '#113933';
  grid.fillRect(40, 225, 1000, 527);
  function gridLines(step, color) {
    grid.strokeStyle = color;
    grid.lineWidth = 1;
    grid.beginPath();
    for (var x = 40; x <= 1040; x += step) {
      grid.moveTo(x, 225); grid.lineTo(x, 752);
    }
    for (var y = 225; y <= 752; y += step) {
      grid.moveTo(40, y); grid.lineTo(1040, y);
    }
    grid.stroke();
  }
  gridLines(16, '#1b4139');
  gridLines(80, '#2a4b40');

  function trace(age, y, offset) {
    // P wave, sharp QRS complex, and softer T wave. Positive phase travels right.
    var phase = (age * 54 + offset) % 210;
    ctx.beginPath();
    for (var x = -210 + phase; x < 1040; x += 210) {
      ctx.moveTo(x, y); ctx.lineTo(x + 26, y);
      ctx.bezierCurveTo(x + 34, y, x + 36, y - 14, x + 44, y - 6);
      ctx.quadraticCurveTo(x + 49, y, x + 56, y);
      ctx.lineTo(x + 70, y); ctx.lineTo(x + 77, y + 6);
      ctx.lineTo(x + 84, y - 37); ctx.lineTo(x + 91, y + 19);
      ctx.lineTo(x + 98, y); ctx.lineTo(x + 114, y);
      ctx.bezierCurveTo(x + 128, y, x + 130, y - 26, x + 147, y - 12);
      ctx.quadraticCurveTo(x + 155, y, x + 169, y);
      ctx.lineTo(x + 210, y);
    }
    ctx.strokeStyle = 'rgba(147,207,165,0.24)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  function heart(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.scale(heartScaleX, heartScaleY);
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-27, -2, -17, -22, -4, -14);
    ctx.quadraticCurveTo(0, -12, 0, -9);
    ctx.bezierCurveTo(10, -28, 33, -7, 0, 15);
    ctx.fillStyle = BeatSettings[item.type].color;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#fff0db';
    ctx.stroke();
    if (item.type === 'gold') {
      ctx.fillStyle = '#ffe4a0'; ctx.font = 'bold 16px "Open Sans", Arial';
      ctx.fillText('+' + BeatSettings.gold.points, 21, 5);
    }
    ctx.restore();
  }
  function bucket(x, boosted) {
    ctx.save(); ctx.translate(x, rim);
    ctx.save(); // Stretch the bucket body only.
    if (boosted) { ctx.scale(2, 1); }
    ctx.beginPath(); ctx.moveTo(-halfBucket, 0); ctx.lineTo(-45, 49);
    ctx.quadraticCurveTo(-44, 54, -38, 54); ctx.lineTo(38, 54);
    ctx.quadraticCurveTo(44, 54, 45, 49); ctx.lineTo(halfBucket, 0);
    var shade = ctx.createLinearGradient(0, 0, 0, 54);
    shade.addColorStop(0, '#d3edae'); shade.addColorStop(1, '#82b59a');
    ctx.fillStyle = shade; ctx.fill(); ctx.strokeStyle = '#d5eec2'; ctx.stroke();
    ctx.fillStyle = '#e4f4cb'; ctx.fillRect(-64, -3, 128, 7);
    ctx.restore(); // Draw the emblem at its normal dimensions.
    ctx.fillStyle = '#265344'; ctx.font = 'bold 24px "Open Sans", Arial'; ctx.textAlign = 'center';
    ctx.fillText('♥', 0, 34); ctx.restore();
  }
  function paint(age, items, x, feedback, boosted) {
    ctx.clearRect(0, 0, 1080, 810);
    ctx.drawImage(background, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(40, 225, 1000, 527); ctx.clip();
    trace(age, 343, 0); trace(age, 488, 55); trace(age, 633, 110);
    items.forEach(heart);
    bucket(x, boosted);
    feedback.forEach(function (pop) {
      ctx.globalAlpha = Math.max(0, 1 - pop.age / 0.6);
      ctx.fillStyle = '#edf8cb'; ctx.font = 'bold 22px "Open Sans", Arial';
      ctx.fillText('+' + pop.points, pop.x, rim - 20 - pop.age * 50);
    });
    ctx.restore();
  }
  return { field: field, rim: rim, halfBucket: halfBucket, paint: paint, resize: resize };
}

function mountHealthBeatsGame() {
  'use strict';
  function byId(id) { return document.getElementById(id); }
  var canvas = byId('arena');
  var settings = BeatSettings;
  var art = createBeatDrawing();
  var session = HealthBeatsSession;
  var timer, asked, boosted, remainingAtQuiz, lastWarning;
  function bucketHalfWidth() { return art.halfBucket * (boosted ? 2 : 1); }
  var roundId, state = 'waiting', totals, items, feedback, basket, deadline, previous;
  var elapsed, nextDrop, nextBonus, streak, muted, leftHeld, rightHeld;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = window.requestAnimationFrame || function (callback) { return setTimeout(callback, 16); };

  function fit() {
    var scale = Math.min(byId('main_content').clientWidth / 1080, window.innerHeight / 810);
    byId('stage').style.transform = 'scale(' + scale + ')';
    byId('fit').style.width = (1080 * scale) + 'px';
    byId('fit').style.height = (810 * scale) + 'px';
    art.resize();
  }
  $(window).on('resize.healthBeats', fit);
  fit();

  function random(min, max) { return min + Math.random() * (max - min); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function moveBasket(x) { basket = clamp(x, art.field.left + bucketHalfWidth(), art.field.right - bucketHalfWidth()); }
  function point(clientX) {
    var box = canvas.getBoundingClientRect();
    moveBasket((clientX - box.left) * canvas.width / box.width);
  }
  canvas.addEventListener('mousemove', function (e) { if (state === 'playing') { point(e.clientX); } });
  function touch(e) {
    if (state !== 'playing') { return; }
    e.preventDefault();
    point(e.touches[0].clientX);
  }
  canvas.addEventListener('touchstart', touch, { passive: false });
  canvas.addEventListener('touchmove', touch, { passive: false });
  function key(e, pressed) {
    if (state !== 'playing') { return; }
    if (e.keyCode === 37) { leftHeld = pressed; e.preventDefault(); }
    if (e.keyCode === 39) { rightHeld = pressed; e.preventDefault(); }
  }
  $(window).on('keydown.healthBeats', function (e) { key(e, true); });
  $(window).on('keyup.healthBeats', function (e) { key(e, false); });
  $(window).on('blur.healthBeats', function () { leftHeld = rightHeld = false; });

  function spawn(type) {
    var config = settings[type];
    var x = random(72, type === 'gold' ? 975 : 1006);
    items.push({ type: type, x: x, originX: x, y: art.field.top - 18,
      speed: random(config.speedMin, config.speedMax), age: 0,
      drift: random(10, 50), frequency: random(0.8, 2.4), phase: random(0, 6.28) });
  }
  function advance(dt) {
    elapsed += dt;
    if (elapsed >= nextDrop) {
      spawn(Math.random() < settings.pinkChance ? 'pink' : 'red');
      nextDrop = elapsed + settings.regularInterval;
    }
    if (elapsed >= nextBonus) {
      spawn('gold');
      nextBonus = elapsed + random(settings.bonusIntervalMin, settings.bonusIntervalMax);
    }
    moveBasket(basket + ((rightHeld ? 1 : 0) - (leftHeld ? 1 : 0)) * 740 * dt);
    items = items.filter(function (heart) {
      heart.age += dt;
      heart.x = clamp(heart.originX + heart.drift * Math.sin(heart.age * heart.frequency + heart.phase),
        60, heart.type === 'gold' ? 982 : 1019);
      heart.y += heart.speed * dt;
      // Resolve each heart once as its tip crosses the bucket opening.
      if (heart.y + 14 < art.rim) { return true; }
      var points = settings[heart.type].points;
      totals.availablePoints += points;
      if (Math.abs(heart.x - basket) <= (boosted ? 2 : 1) * (art.halfBucket + 5)) {
        totals.score += points;
        totals.collected++;
        totals[heart.type]++;
        if (heart.type === 'gold') { BeatAudio.play('gold-pop'); }
        streak++;
        totals.bestCombo = Math.max(streak, totals.bestCombo);
        feedback.push({ x: basket, age: 0, points: points });
        byId('score').textContent = totals.score;
        byId('caught').textContent = totals.collected;
      } else {
        totals.missed++;
        streak = 0;
      }
      return false;
    });
    feedback = feedback.filter(function (pop) { pop.age += dt; return pop.age < 0.6; });
  }
  function updateClock(seconds) {
    var mins = Math.floor(seconds / 60);
    var secs = seconds % 60;
    byId('time').textContent = (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
  }
  // Freeze at the actual milestone. Rebuild the deadline only after feedback ends.
  function askQuestion() {
    state = 'question'; asked = true;
    leftHeld = rightHeld = false;
    updateClock(remainingAtQuiz);
    byId('beatQuiz').hidden = false;
    byId('quizForm').hidden = false;
    byId('quizFeedback').hidden = true;
    byId('quizForm').reset(); byId('quizSubmit').disabled = true;
    byId('beatQuiz').setAttribute('aria-labelledby', 'beatQuestion');
    byId('beatQuestion').focus();
    BeatAudio.play('open');
  }
  byId('quizForm').onchange = function () {
    byId('quizSubmit').disabled = !this.querySelector('input:checked');
  };
  byId('quizForm').onsubmit = function (event) {
    event.preventDefault();
    var answer = this.querySelector('input:checked');
    if (state !== 'question' || !answer) { return; }
    var correct = answer.value === 'True';
    state = 'feedback';
    savedata(1, 1, 2); // Send the selected answer once, before showing feedback.
    byId('quizForm').hidden = true;
    byId('quizFeedback').hidden = false;
    byId('quizFeedback').className = correct ? '' : 'incorrect';
    byId('quizVerdict').textContent = correct ? 'CORRECT CHOICE' : 'INCORRECT CHOICE';
    byId('quizReward').textContent = correct ? 'Your double-width bucket is ready.' : 'The round will resume.';
    byId('beatQuiz').setAttribute('aria-labelledby', 'quizVerdict');
    byId('quizFeedback').focus();
    BeatAudio.play('close'); BeatAudio.play(correct ? 'success' : 'fail');
    timer = setTimeout(function () {
      if (state !== 'feedback') { return; }
      byId('beatQuiz').hidden = true;
      if (correct) {
        boosted = true;
        session.music.pause(); BeatAudio.play('boost', true);
        moveBasket(basket);
        byId('arena').setAttribute('data-boost', 'active');
      }
      previous = Date.now();
      deadline = previous + remainingAtQuiz * 1000;
      state = 'playing'; canvas.focus(); tick();
    }, 2000);
  };
  function endBoost() {
    boosted = false;
    byId('arena').removeAttribute('data-boost');
    BeatAudio.stop('boost');
    var playing = session.music.play();
    if (playing && playing.catch) { playing.catch(function () {}); }
  }

  function tick() {
    if (state !== 'playing') { return; }
    var now = Date.now();
    var remaining = (deadline - now) / 1000;
    if (!asked && remainingAtQuiz > 0 && remaining <= remainingAtQuiz) {
      askQuestion(); return;
    }
    if (boosted && remaining <= remainingAtQuiz - 10) { endBoost(); }
    var secondsLeft = Math.ceil(remaining);
    if (secondsLeft >= 1 && secondsLeft <= 5 && lastWarning !== secondsLeft) {
      lastWarning = secondsLeft; BeatAudio.play('warning');
    }
    if (now >= deadline) { finish(); return; }
    // Cap movement after a stalled frame. The clock still uses the actual deadline.
    advance(Math.min(0.08, (now - previous) / 1000));
    previous = now;
    updateClock(Math.ceil((deadline - now) / 1000));
    art.paint(reducedMotion ? 0 : elapsed, items, basket, feedback, boosted);
    animate(tick);
  }
  function updateSound() {
    byId('sound').textContent = muted ? 'Sound off' : 'Sound on';
    byId('sound').setAttribute('aria-pressed', String(!muted));
  }
  byId('sound').onclick = function () {
    muted = !muted; updateSound(); session.music.muted = muted; BeatAudio.mute(muted);
  };
  function start(data) {
    roundId = data.id;
    asked = boosted = false; lastWarning = 0;
    remainingAtQuiz = settings.roundSeconds - 10;
    byId('beatQuiz').hidden = true;
    canvas.removeAttribute('data-boost');
    BeatAudio.mute(data.muted);
    state = 'playing';
    totals = { score: 0, collected: 0, red: 0, pink: 0, gold: 0, missed: 0, bestCombo: 0, availablePoints: 0 };
    items = []; feedback = []; basket = 540; elapsed = 0; streak = 0; nextDrop = 0;
    nextBonus = random(settings.bonusIntervalMin, settings.bonusIntervalMax);
    leftHeld = rightHeld = false;
    muted = data.muted; updateSound();
    byId('play').hidden = false;
    fit();
    byId('results').hidden = true;
    byId('again').disabled = byId('proceed').disabled = false;
    byId('saveStatus').textContent = '';
    byId('score').textContent = byId('caught').textContent = '0';
    previous = Date.now();
    deadline = previous + settings.roundSeconds * 1000;
    canvas.focus(); tick();
  }
  function finish() {
    if (state !== 'playing') { return; }
    state = 'ended'; updateClock(0); BeatAudio.stopAll();
    byId('saveStatus').textContent = session.finish(totals) ? 'Round saved on this device.' :
      'Device storage is unavailable. Your score is shown for this session.';
    timer = setTimeout(showResults, settings.resultsDelayMs);
    // JQUERY TIMEOUT TRIGGER: register custom media handlers in the media integrations section above.
    $(document).trigger('healthbeats:timeout', [totals]);
  }
  $(document).on('visibilitychange.healthBeats', function () {
    if (state === 'playing' && Date.now() >= deadline && (asked || remainingAtQuiz <= 0)) { finish(); }
  });
  function showResults() {
    state = 'results';
    byId('play').hidden = true; byId('results').hidden = false;
    byId('resultTitle').focus();
    var values = { total: totals.score, collected: totals.collected, bonuses: totals.gold,
      misses: totals.missed, combo: totals.bestCombo };
    var circumference = 2 * Math.PI * 85;
    // Ring = points won / points that crossed the catch line. In-flight hearts are excluded.
    var fraction = totals.availablePoints ? totals.score / totals.availablePoints : 0;
    var arc = byId('arc');
    arc.style.strokeDasharray = circumference + ' ' + circumference;
    var hasCount = Object.keys(values).some(function (key) { return values[key] > 0; });
    if (!reducedMotion && hasCount) { BeatAudio.play('counter'); }
    var started = Date.now();
    var thisRound = roundId;
    function countUp() {
      if (roundId !== thisRound || state === 'playing' || state === 'disposed') { return; }
      var progress = reducedMotion ? 1 : Math.min(1, (Date.now() - started) / 1050);
      var eased = 1 - Math.pow(1 - progress, 3);
      Object.keys(values).forEach(function (key) {
        byId(key).textContent = Math.floor(values[key] * eased);
      });
      arc.style.strokeDashoffset = circumference * (1 - fraction * eased);
      if (progress < 1) { animate(countUp); }
    }
    countUp();
  }
  byId('again').onclick = function () {
    if (state !== 'results') { return; }
    BeatAudio.stop('counter');
    state = 'restarting'; this.disabled = true; session.begin();
    start({ id: session.round.id, muted: session.music.muted });
  };
  byId('proceed').onclick = function () {
    if (state !== 'results') { return; }
    state = 'proceeding';
    this.disabled = byId('again').disabled = true;
    // JQUERY PROCEED TRIGGER: handlers run after the configurable delay.
    timer = setTimeout(function () { $(document).trigger('healthbeats:proceed', [totals]); advanceHealthBeatsSlide(); }, settings.proceedDelayMs);
  };
  if (!session.round || !session.player || !session.music) {
    // A custom jump into the game still requires a registered player.
    open_page('', 1);
    return;
  }
  if (session.round.status === 'completed') { session.begin(); }
  start({ id: session.round.id, muted: session.music.muted });
  return function disposeGame() {
    state = 'disposed'; BeatAudio.stopAll();
    clearTimeout(timer);
    $(window).off('.healthBeats');
    $(document).off('.healthBeats');
    session.music.pause();
  };
}
