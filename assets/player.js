(function () {
  var audio = document.getElementById("audio");
  var btn = document.getElementById("playBtn");
  var progressFill = document.getElementById("progressFill");
  var currentTimeEl = document.getElementById("currentTime");
  var durationEl = document.getElementById("duration");
  var body = document.body;

  if (!audio) return;

  var hasInteracted = false;
  var wakeLock = null;

  function formatTime(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60).toString();
    if (sec.length < 2) sec = "0" + sec;
    return m + ":" + sec;
  }

  // Warm the cache with silent autoplay
  audio.muted = true;
  var warmupPromise = audio.play();
  if (warmupPromise && typeof warmupPromise.then === "function") {
    warmupPromise.catch(function () {
      // Autoplay blocked; user will tap anyway.
    });
  }

  function startOrToggle() {
    if (!hasInteracted) {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      hasInteracted = true;
      body.classList.add("has-interacted");
      audio.play().catch(function (err) {
        console.warn("Audio playback failed:", err);
      });
      return;
    }
    if (audio.paused) {
      audio.play().catch(function (err) {
        console.warn("Audio playback failed:", err);
      });
    } else {
      audio.pause();
    }
  }

  if (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      startOrToggle();
    });
  }

  // Tap anywhere on the page also triggers first-time playback
  document.addEventListener("click", function () {
    if (!hasInteracted) startOrToggle();
  });

  audio.addEventListener("play", function () {
    body.classList.add("is-playing");
    requestWakeLock();
  });

  audio.addEventListener("pause", function () {
    body.classList.remove("is-playing");
    releaseWakeLock();
  });

  audio.addEventListener("ended", function () {
    body.classList.remove("is-playing");
    audio.currentTime = 0;
    releaseWakeLock();
  });

  audio.addEventListener("loadedmetadata", function () {
    if (durationEl) durationEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("timeupdate", function () {
    if (!audio.duration) return;
    var pct = (audio.currentTime / audio.duration) * 100;
    if (progressFill) progressFill.style.width = pct + "%";
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  function requestWakeLock() {
    if (!("wakeLock" in navigator)) return;
    navigator.wakeLock
      .request("screen")
      .then(function (lock) {
        wakeLock = lock;
      })
      .catch(function () {
        // Not fatal; screen may dim during playback.
      });
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(function () {});
      wakeLock = null;
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !audio.paused) {
      requestWakeLock();
    }
  });
})();
