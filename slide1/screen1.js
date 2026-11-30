// Each round owns a separate key, so replay and simultaneous tabs retain earlier results.
var BeatStorage = (function () {
  function save(record) {
    try {
      localStorage.setItem('healthBeats.round.' + record.id, JSON.stringify(record));
      return true;
    } catch (error) {
      return false; // Private mode, quota exceeded, or storage disabled.
    }
  }

  function databaseHook(eventName, record) {
    // DATABASE INTEGRATION POINT: called on "registration" AND "result".
    // Connect a server-side HTTPS API here. Upsert by record.id, treat a
    // completed record as final, and validate the submitted fields server-side.
    // Example (disabled until you supply an endpoint):
    // var request = new XMLHttpRequest();
    // request.open('POST', '/api/health-beats/' + eventName, true);
    // request.setRequestHeader('Content-Type', 'application/json');
    // request.send(JSON.stringify(record));
  }

  function store(eventName, record) {
    var saved = save(record);
    databaseHook(eventName, record);
    return saved;
  }
  return { store: store };
}());

// Shared round state lasts across Repforce slide replacements. Only the game uses these keys.
var HealthBeatsSession = {
  player: null,
  round: null,
  music: null,
  begin: function () {
    var id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    this.round = { id: id, participant: this.player, startedAt: new Date().toISOString(),
      durationSeconds: BeatSettings.roundSeconds, status: 'started' };
    // LOCAL REGISTRATION CAPTURE + OPTIONAL DATABASE HOOK
    BeatStorage.store('registration', this.round);
    this.music.currentTime = 0;
    var playing = this.music.play();
    if (playing && playing.catch) { playing.catch(function () {}); }
  },
  finish: function (totals) {
    this.music.pause();
    this.round.result = totals;
    this.round.endedAt = new Date().toISOString();
    this.round.status = 'completed';
    // LOCAL FINAL SCORE CAPTURE + OPTIONAL DATABASE HOOK
    return BeatStorage.store('result', this.round);
  }
};

function mountHealthBeatsRegistration() {
  if (HealthBeatsSession.music) {
    HealthBeatsSession.music.pause();
    if (HealthBeatsSession.music.parentNode) {
      HealthBeatsSession.music.parentNode.removeChild(HealthBeatsSession.music);
    }
    HealthBeatsSession.music = null;
  }
  var form = document.getElementById('entryForm');
  var inputs = form.querySelectorAll('input');
  var player;
  document.getElementById('duration').textContent = BeatSettings.roundSeconds;
  ['red', 'pink', 'gold'].forEach(function (type) {
    document.getElementById(type + 'Points').textContent = '+' + BeatSettings[type].points;
  });
  document.getElementById('start').disabled = false;

  function validate(field) {
    var value = field.value.trim().replace(/\s+/g, ' ');
    var message = '';
    var letters;
    var name;
    try {
      letters = new RegExp('\\p{L}', 'u');
      name = new RegExp("^[\\p{L}\\p{M} .’'\\-]+$", 'u');
    } catch (error) {
      letters = /[A-Za-z\u00C0-\uFFFF]/;
      name = /^[A-Za-z\u00C0-\uFFFF .’'-]+$/;
    }
    if (!value) {
      message = 'Please complete this field.';
    } else if (field.id === 'employeeCode') {
      if (!/^[a-z0-9][a-z0-9_-]{0,31}$/i.test(value)) {
        message = 'Use letters or numbers, with optional hyphens or underscores.';
      }
    } else if (field.id === 'doctorName' || field.id === 'employeeName') {
      if (!letters.test(value) || !name.test(value)) {
        message = 'Enter a name using letters, spaces, periods, hyphens or apostrophes.';
      }
    } else if (!letters.test(value) || /[<>\x00-\x1f]/.test(value)) {
      message = 'Enter a descriptive name containing letters.';
    }
    field.setCustomValidity(message);
    return { value: value, message: message };
  }
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].addEventListener('input', function () {
      this.setCustomValidity('');
      document.getElementById('entryError').textContent = '';
    });
  }
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    player = {};
    for (var i = 0; i < inputs.length; i++) {
      var field = inputs[i];
      var checked = validate(field);
      if (checked.message) {
        document.getElementById('entryError').textContent = checked.message;
        field.focus();
        if (field.reportValidity) { field.reportValidity(); }
        return;
      }
      player[field.id] = checked.value;
    }
    HealthBeatsSession.player = player;
    HealthBeatsSession.music = document.getElementById('music');
    // Retain the SAME audio element when Repforce replaces #main_content.
    document.body.appendChild(HealthBeatsSession.music);
    HealthBeatsSession.begin();
    advanceHealthBeatsSlide();
  });
}
