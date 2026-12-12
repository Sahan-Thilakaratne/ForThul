(() => {
  "use strict";

  // An original, 16-bar piano miniature with flowing accompaniment and a
  // very soft string bed. Everything is synthesized here, without downloads.
  const button = document.getElementById("sound-toggle");
  const label = document.getElementById("sound-label");
  const beat = 60 / 72;
  const bars = [
    {
      bass: 38,
      chord: [53, 57, 64],
      arp: [50, 57, 62, 65, 69, 65, 62, 57],
      melody: [
        [0, 69, 1.5],
        [1.5, 74, 1],
        [2.5, 76, 0.5],
        [3, 77, 1],
      ],
    },
    {
      bass: 34,
      chord: [53, 57, 62],
      arp: [46, 53, 58, 62, 65, 62, 58, 53],
      melody: [
        [0, 76, 1],
        [1, 74, 1],
        [2, 72, 1.5],
        [3.5, 69, 0.5],
      ],
    },
    {
      bass: 41,
      chord: [57, 60, 64],
      arp: [53, 60, 64, 67, 69, 67, 64, 60],
      melody: [
        [0, 72, 2],
        [2, 69, 1],
        [3, 67, 1],
      ],
    },
    {
      bass: 36,
      chord: [55, 60, 62],
      arp: [48, 55, 60, 62, 67, 62, 60, 55],
      melody: [
        [0, 67, 1.5],
        [1.5, 69, 0.5],
        [2, 72, 1],
        [3, 74, 1],
      ],
    },
    {
      bass: 38,
      chord: [53, 57, 64],
      arp: [50, 57, 62, 65, 69, 65, 62, 57],
      melody: [
        [0, 77, 1.5],
        [1.5, 76, 0.5],
        [2, 74, 1],
        [3, 69, 1],
      ],
    },
    {
      bass: 34,
      chord: [53, 57, 62],
      arp: [46, 53, 58, 62, 65, 62, 58, 53],
      melody: [
        [0, 74, 1],
        [1, 77, 1],
        [2, 81, 1.5],
        [3.5, 79, 0.5],
      ],
    },
    {
      bass: 41,
      chord: [57, 60, 64],
      arp: [53, 60, 64, 67, 69, 67, 64, 60],
      melody: [
        [0, 77, 1.5],
        [1.5, 76, 0.5],
        [2, 72, 2],
      ],
    },
    {
      bass: 36,
      chord: [55, 60, 62],
      arp: [48, 55, 60, 62, 67, 62, 60, 55],
      melody: [
        [0, 74, 1.5],
        [1.5, 72, 0.5],
        [2, 69, 1],
        [3, 67, 1],
      ],
    },
    {
      bass: 43,
      chord: [58, 62, 65],
      arp: [55, 62, 65, 69, 70, 69, 65, 62],
      melody: [
        [0, 70, 1],
        [1, 74, 1],
        [2, 77, 1.5],
        [3.5, 76, 0.5],
      ],
    },
    {
      bass: 38,
      chord: [53, 57, 64],
      arp: [50, 57, 62, 65, 69, 65, 62, 57],
      melody: [
        [0, 74, 2],
        [2, 69, 1],
        [3, 65, 1],
      ],
    },
    {
      bass: 34,
      chord: [53, 57, 62],
      arp: [46, 53, 58, 62, 65, 62, 58, 53],
      melody: [
        [0, 65, 1],
        [1, 69, 1],
        [2, 74, 1],
        [3, 77, 1],
      ],
    },
    {
      bass: 33,
      chord: [55, 61, 64],
      arp: [45, 52, 57, 61, 64, 61, 57, 52],
      melody: [
        [0, 76, 1.5],
        [1.5, 73, 0.5],
        [2, 69, 2],
      ],
    },
    {
      bass: 38,
      chord: [53, 57, 64],
      arp: [50, 57, 62, 65, 69, 65, 62, 57],
      melody: [
        [0, 74, 1.5],
        [1.5, 76, 0.5],
        [2, 77, 1],
        [3, 76, 1],
      ],
    },
    {
      bass: 41,
      chord: [57, 60, 64],
      arp: [53, 60, 64, 67, 69, 67, 64, 60],
      melody: [
        [0, 72, 2],
        [2, 69, 1.5],
      ],
    },
    {
      bass: 36,
      chord: [55, 60, 62],
      arp: [48, 55, 60, 62, 67, 62, 60, 55],
      melody: [
        [0, 67, 1],
        [1, 69, 1],
        [2, 72, 1],
        [3, 76, 1],
      ],
    },
    {
      bass: 38,
      chord: [53, 57, 64],
      arp: [50, 57, 62, 65, 69, 65, 62, 57],
      melody: [[0, 74, 3.5]],
    },
  ];
  const dynamics = [
    0.66, 0.7, 0.73, 0.7, 0.78, 0.84, 0.88, 0.8, 0.76, 0.8, 0.87, 0.9, 0.82,
    0.74, 0.71, 0.62,
  ];
  const score = [];
  bars.forEach((bar, index) => {
    const start = index * 4 * beat;
    const feeling = dynamics[index];
    score.push({
      time: start,
      note: bar.bass,
      strength: 0.48 * feeling,
      duration: 3.8 * beat,
    });
    score.push({
      time: start + 2 * beat,
      note: bar.bass + 12,
      strength: 0.21 * feeling,
      duration: 2 * beat,
    });
    bar.arp.forEach((note, step) => {
      score.push({
        time: start + step * 0.5 * beat + 0.015,
        note,
        strength: (step % 2 ? 0.25 : 0.31) * feeling,
        duration: 1.9 * beat,
      });
    });
    bar.melody.forEach(([offset, note, length], indexInBar) => {
      score.push({
        time: start + offset * beat + (indexInBar % 2 ? 0.025 : 0),
        note,
        strength: 0.8 * feeling,
        duration: (length + 1.3) * beat,
      });
    });
    score.push({
      time: start,
      chord: bar.chord,
      strength: feeling,
      duration: 4 * beat,
    });
  });
  score.sort((a, b) => a.time - b.time);
  const cycleLength = bars.length * 4 * beat;

  let context;
  let master;
  let enabled = true;
  let state = "pending";
  let timer;
  let suspendTimer;
  let eventIndex = 0;
  let cycleStart = 0;
  let hasStarted = false;

  function updateButton() {
    button.dataset.state = state;
    button.setAttribute("aria-pressed", String(enabled));
    label.textContent =
      state === "playing"
        ? "Music on"
        : state === "pending"
          ? "Tap for music"
          : state === "unavailable"
            ? "No audio"
            : "Music off";
    button.setAttribute(
      "aria-label",
      state === "playing"
        ? "Turn off the romantic piano music"
        : state === "pending"
          ? "Start the romantic piano music"
          : state === "unavailable"
            ? "Music unavailable in this browser"
            : "Turn on the romantic piano music",
    );
    button.title =
      state === "pending"
        ? "Music is ready. Tap anywhere to begin."
        : "An original piano melody with soft strings, just for Thulaa.";
  }

  function setupAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new Error("Audio unavailable");
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    const tone = context.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 4300;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 12;
    compressor.ratio.value = 2.5;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.3;
    master.connect(tone);
    tone.connect(compressor);
    compressor.connect(context.destination);

    const reverb = context.createConvolver();
    const length = Math.floor(context.sampleRate * 3.6);
    const impulse = context.createBuffer(2, length, context.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const samples = impulse.getChannelData(channel);
      let seed = 42 + channel;
      for (let i = 0; i < length; i += 1) {
        seed = (seed * 16807) % 2147483647;
        samples[i] =
          ((seed / 2147483647) * 2 - 1) * Math.pow(1 - i / length, 3.5);
      }
    }
    reverb.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = 0.2;
    tone.connect(reverb);
    reverb.connect(wet);
    wet.connect(compressor);
    context.addEventListener("statechange", syncPlayback);
  }

  function piano(note, time, strength, duration) {
    const frequency = 440 * Math.pow(2, (note - 69) / 12);
    const voice = context.createGain();
    const pan = context.createStereoPanner
      ? context.createStereoPanner()
      : context.createGain();
    if (pan.pan)
      pan.pan.value = Math.max(-0.35, Math.min(0.35, (note - 62) / 55));
    voice.connect(pan);
    pan.connect(master);
    let remaining = 6;
    [1, 0.31, 0.12, 0.055, 0.022, 0.009].forEach((weight, index) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const harmonic = index + 1;
      const release = Math.max(0.5, duration + 1.8 - index * 0.24);
      oscillator.type = "sine";
      // A tiny amount of string inharmonicity keeps the piano warm and organic.
      oscillator.frequency.value =
        frequency * harmonic * Math.sqrt(1 + 0.00006 * harmonic * harmonic);
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(
        0.14 * strength * weight,
        time + 0.008,
      );
      envelope.gain.exponentialRampToValueAtTime(0.00001, time + release);
      oscillator.connect(envelope);
      envelope.connect(voice);
      oscillator.start(time);
      oscillator.stop(time + release + 0.04);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
        remaining -= 1;
        if (remaining === 0) {
          voice.disconnect();
          pan.disconnect();
        }
      };
    });
  }

  function strings(notes, time, strength, duration) {
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 950;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(0.009 * strength, time + 0.9);
    envelope.gain.setValueAtTime(0.009 * strength, time + duration * 0.75);
    envelope.gain.linearRampToValueAtTime(0, time + duration + 1.4);
    filter.connect(envelope);
    envelope.connect(master);
    let remaining = notes.length * 2;
    notes.forEach((note) => {
      [-4, 4].forEach((detune) => {
        const oscillator = context.createOscillator();
        oscillator.type = "triangle";
        oscillator.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
        oscillator.detune.value = detune;
        oscillator.connect(filter);
        oscillator.start(time);
        oscillator.stop(time + duration + 1.45);
        oscillator.onended = () => {
          oscillator.disconnect();
          remaining -= 1;
          if (remaining === 0) {
            filter.disconnect();
            envelope.disconnect();
          }
        };
      });
    });
  }

  function schedule() {
    if (!enabled || document.hidden || context.state !== "running") return;
    while (cycleStart + score[eventIndex].time < context.currentTime + 0.25) {
      const event = score[eventIndex];
      const time = Math.max(
        context.currentTime + 0.005,
        cycleStart + event.time,
      );
      if (event.chord)
        strings(event.chord, time, event.strength, event.duration);
      else piano(event.note, time, event.strength, event.duration);
      eventIndex += 1;
      if (eventIndex === score.length) {
        eventIndex = 0;
        cycleStart += cycleLength;
      }
    }
  }

  function syncPlayback() {
    if (
      !context ||
      !enabled ||
      document.hidden ||
      context.state !== "running"
    ) {
      clearInterval(timer);
      timer = null;
      if (state !== "unavailable") state = enabled ? "pending" : "off";
      updateButton();
      return;
    }
    if (!timer) {
      if (!hasStarted) {
        eventIndex = 0;
        cycleStart = context.currentTime + 0.08;
        hasStarted = true;
      } else if (
        cycleStart + score[eventIndex].time <
        context.currentTime + 0.04
      ) {
        cycleStart +=
          context.currentTime + 0.08 - (cycleStart + score[eventIndex].time);
      }
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0.62, context.currentTime, 0.55);
      schedule();
      timer = setInterval(schedule, 100);
    }
    state = "playing";
    updateButton();
  }

  function requestPlayback() {
    if (!enabled || document.hidden || state === "unavailable") return;
    clearTimeout(suspendTimer);
    try {
      if (!context) setupAudio();
      // A blocked resume promise may remain pending until a real gesture.
      // Never lock the control while waiting; the next tap can retry it.
      context
        .resume()
        .then(syncPlayback)
        .catch(() => {
          state = enabled ? "pending" : "off";
          updateButton();
        });
      syncPlayback();
    } catch (_) {
      enabled = false;
      state = "unavailable";
      clearInterval(timer);
      timer = null;
      if (context) context.close().catch(() => {});
      context = null;
      updateButton();
    }
  }

  button.addEventListener("click", () => {
    if (state === "unavailable") return;
    if (state === "playing") {
      enabled = false;
      state = "off";
      clearInterval(timer);
      timer = null;
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0, context.currentTime, 0.12);
      suspendTimer = setTimeout(() => {
        if (!enabled) context.suspend().catch(() => {});
      }, 650);
      updateButton();
    } else {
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
    if (enabled && state === "pending") requestPlayback();
  }
  document.addEventListener("pointerdown", firstInteraction, { passive: true });
  document.addEventListener("click", firstInteraction, { passive: true });
  document.addEventListener("keydown", firstInteraction);
  document.addEventListener("visibilitychange", () => {
    if (!context || !enabled) return;
    if (document.hidden) {
      clearInterval(timer);
      timer = null;
      context.suspend().catch(() => {});
    } else requestPlayback();
  });
  updateButton();
  requestPlayback();
})();
