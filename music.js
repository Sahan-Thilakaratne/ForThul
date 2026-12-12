(() => {
  "use strict";

  // Use the phone's native media player. The original piano-and-strings
  // composition is rendered ahead of time, so no live AudioContext is needed.
  const button = document.getElementById("sound-toggle");
  const label = document.getElementById("sound-label");
  const audio = document.createElement("audio");
  audio.id = "love-music";
  audio.src = new URL("./assets/audio/moonlight.mp3", document.baseURI).href;
  audio.preload = "auto";
  audio.loop = true;
  audio.autoplay = true;
  audio.volume = 0.8;
  audio.hidden = true;
  audio.setAttribute("playsinline", "");
  audio.setAttribute("aria-hidden", "true");
  document.body.appendChild(audio);

  let enabled = true;
  let state = "pending";
  let playAttempt = 0;
  let toggleIntent = null;
  let pageActive = true;

  function updateButton() {
    button.dataset.state = state;
    button.setAttribute("aria-pressed", String(enabled));
    const labels = {
      playing: "Music on",
      pending: "Tap for music",
      loading: "Starting…",
      off: "Music off",
      error: "Retry music",
    };
    label.textContent = labels[state];
    button.setAttribute(
      "aria-label",
      state === "playing" || state === "loading"
        ? "Turn off the romantic piano music"
        : state === "error"
          ? "Retry the romantic piano music"
          : "Start the romantic piano music",
    );
    button.title =
      state === "error"
        ? "The music could not load. Tap to try again."
        : state === "pending"
          ? "Music is ready. Tap anywhere to begin."
          : "An original piano melody with soft strings, just for Thulaa.";
  }

  function requestPlayback() {
    if (!enabled || document.hidden || !pageActive) return;
    const attempt = ++playAttempt;
    // Where supported, use the media playback audio route on iPhone.
    // Older browsers simply use the native audio element's normal route.
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch (_) {
      /* The audio session API is optional. */
    }
    try {
      if (state === "error" || audio.error) audio.load();
      // Call play() synchronously inside the gesture, before awaiting anything.
      const playback = audio.play();
      if (playback && playback.then) {
        playback
          .then(() => {
            if (attempt !== playAttempt) return;
            if (!enabled || document.hidden || !pageActive) audio.pause();
            // The 'playing' event confirms playback; a resolved promise alone
            // must not mark a stalled or paused track as playing.
          })
          .catch((error) => {
            if (attempt !== playAttempt) return;
            state = !enabled
              ? "off"
              : !audio.error &&
                  (error.name === "NotAllowedError" ||
                    error.name === "AbortError")
                ? "pending"
                : "error";
            updateButton();
          });
      }
    } catch (_) {
      state = "error";
      updateButton();
    }
  }

  function pausePlayback() {
    enabled = false;
    playAttempt += 1;
    audio.pause();
    state = "off";
    updateButton();
  }

  audio.addEventListener("playing", () => {
    if (!enabled || document.hidden || !pageActive) {
      audio.pause();
      return;
    }
    state = "playing";
    updateButton();
  });
  audio.addEventListener("play", () => {
    if (!enabled || document.hidden || !pageActive) {
      audio.pause();
      return;
    }
    state = "loading";
    updateButton();
  });
  audio.addEventListener("waiting", () => {
    if (enabled && !audio.paused && !document.hidden) {
      state = "loading";
      updateButton();
    }
  });
  audio.addEventListener("pause", () => {
    if (state !== "error") state = enabled ? "pending" : "off";
    updateButton();
  });
  audio.addEventListener("error", () => {
    state = "error";
    updateButton();
  });
  audio.addEventListener("seeked", () => {
    // Some WebKit media backends pause while wrapping an MP3 loop to zero.
    if (
      enabled &&
      audio.loop &&
      audio.paused &&
      !audio.error &&
      audio.currentTime < 0.05
    )
      requestPlayback();
  });
  audio.addEventListener("ended", () => {
    if (enabled && audio.loop) requestPlayback();
  });

  function rememberToggleIntent() {
    toggleIntent =
      enabled && (state === "playing" || state === "loading")
        ? "pause"
        : "play";
  }
  button.addEventListener("pointerdown", rememberToggleIntent, {
    passive: true,
  });
  button.addEventListener("touchstart", rememberToggleIntent, {
    passive: true,
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") rememberToggleIntent();
  });
  button.addEventListener("click", () => {
    // A phone can unlock autoplay between touchstart and click. Honor what
    // the visitor tapped, rather than immediately muting newly-started audio.
    const intent = toggleIntent;
    toggleIntent = null;
    if (
      intent === "pause" ||
      (!intent && enabled && (state === "playing" || state === "loading"))
    )
      pausePlayback();
    else {
      enabled = true;
      requestPlayback();
    }
  });

  function firstInteraction(event) {
    if (
      event.target instanceof Element &&
      event.target.closest("#sound-toggle")
    )
      return;
    if (
      event.type === "keydown" &&
      (event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        ["Shift", "Control", "Alt", "Meta"].includes(event.key))
    )
      return;
    if (enabled && state !== "playing") requestPlayback();
  }
  // Touchend matters on iPhone: it is a recognized media activation gesture.
  // Capture also reaches taps whose target stops bubbling the event.
  ["pointerup", "touchend", "click"].forEach((type) => {
    document.addEventListener(type, firstInteraction, {
      capture: true,
      passive: true,
    });
  });
  document.addEventListener("keydown", firstInteraction, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      playAttempt += 1;
      audio.pause();
    } else if (enabled) requestPlayback();
  });
  window.addEventListener("pagehide", () => {
    pageActive = false;
    playAttempt += 1;
    audio.pause();
  });
  window.addEventListener("pageshow", (event) => {
    pageActive = true;
    if (event.persisted && enabled) requestPlayback();
  });
  updateButton();
  requestPlayback();
})();
