(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Content remains visible if JavaScript or IntersectionObserver is unavailable.
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    document
      .querySelectorAll(".reveal")
      .forEach((element) => observer.observe(element));
    document.documentElement.classList.add("reveal-ready");
  }

  const notes = {
    night: {
      title: "When the night feels long",
      icon: "moon",
      paragraphs: [
        "My love, if the hours feel endless, borrow a little stillness from this sky. You do not have to untangle your whole life tonight. Let tomorrow wait outside the door.",
        "Somewhere, the same moon is laying its silver hands upon another window. I like to think that whatever light reaches me will, in time, find its way to you.",
        "So rest your heart a while. You have made it through this day, and that is enough. If I could leave one thing beside your pillow, it would be the certainty that you are deeply, quietly loved.",
      ],
    },
    heavy: {
      title: "When the world feels heavy",
      icon: "flower",
      paragraphs: [
        "Dearest Thulaa, even a rose closes its petals when the light grows thin. There is no shame in needing gentleness. You were never meant to hold the whole sky on your own.",
        "Put down what you can, just for this moment. Unclench your hands. Take one slow breath. The beautiful things in you have not vanished because today is difficult.",
        "I wish I could make the world softer at its edges. Until I can, let these words be a small shelter: you do not have to be unbreakable to be precious to me. You only have to be you.",
      ],
    },
    remember: {
      title: "When you need to remember",
      icon: "orbit",
      paragraphs: [
        "There are people we meet, and then there are people who quietly alter the light by which we see the world. You are that kind of wonder to me, Thulaa.",
        "If the years ever soften the details, remember the heart of it: you were never ordinary in my eyes. In the vastness of all that might have been, I am grateful that this life gave me you.",
        "I cannot fold forever into my hands and offer it to you. But here, in this small constellation of words, I have kept something true: in the deepest, most tender part of my heart, your name is written in gold.",
      ],
    },
  };

  const dialog = document.getElementById("note-dialog");
  let lastNoteButton = null;
  document.querySelectorAll("[data-note]").forEach((button) => {
    button.addEventListener("click", () => {
      const note = notes[button.dataset.note];
      if (!note) return;
      lastNoteButton = button;
      document.getElementById("note-title").textContent = note.title;
      document
        .getElementById("note-icon")
        .setAttribute("href", `#icon-${note.icon}`);
      const body = document.getElementById("note-body");
      body.replaceChildren(
        ...note.paragraphs.map((text) => {
          const paragraph = document.createElement("p");
          paragraph.textContent = text;
          return paragraph;
        }),
      );
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add("dialog-open");
    });
  });
  document
    .querySelector(".close-note")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (event) => {
    // This reading dialog has one control. Keep keyboard focus on its close
    // button, including in browsers that briefly move focus onto the body.
    if (event.key === "Tab") {
      event.preventDefault();
      document.querySelector(".close-note").focus();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    if (lastNoteButton) lastNoteButton.focus({ preventScroll: true });
  });

  const thoughts = [
    "You do not have to earn a place in my heart.\nIt is already yours.",
    "If the distance ever feels endless,\nremember: we are beneath the same sky.",
    "Nothing beautiful about you\nis diminished by a difficult day.",
    "Of all the wonders this life could give me,\nI am grateful it gave me you.",
    "There is a quiet kind of forever\nin having been loved with all a heart can hold.",
    "Somewhere, beneath this same sky,\nI am grateful you exist.",
  ];
  let thoughtIndex = 0;
  let thoughtTimer;
  const lightButton = document.getElementById("light-button");
  const thought = document.getElementById("light-thought");
  lightButton.addEventListener("click", () => {
    clearTimeout(thoughtTimer);
    const nextThought = thoughts[thoughtIndex % thoughts.length];
    thoughtIndex += 1;
    thought.classList.add("changing");
    thoughtTimer = setTimeout(
      () => {
        thought.textContent = nextThought;
        thought.classList.remove("changing");
      },
      reducedMotion.matches ? 0 : 230,
    );
    document.getElementById("touch-hint").textContent =
      "A LITTLE LIGHT, TO TAKE WITH YOU. TOUCH AGAIN.";
    if (reducedMotion.matches) return;
    lightButton.classList.remove("lit");
    void lightButton.offsetWidth;
    lightButton.classList.add("lit");
    const sparks = document.getElementById("wish-sparks");
    sparks.replaceChildren();
    for (let i = 0; i < 18; i += 1) {
      const spark = document.createElement("span");
      spark.className = "wish-spark";
      const angle = (i / 18) * Math.PI * 2;
      const distance = 55 + Math.random() * 55;
      spark.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
      spark.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
      spark.style.animationDelay = `${Math.random() * 0.12}s`;
      spark.addEventListener("animationend", () => spark.remove(), {
        once: true,
      });
      sparks.appendChild(spark);
    }
  });

  // Slow, sparse stardust. Stops off-screen and respects reduced motion.
  const canvas = document.getElementById("stardust");
  const context = canvas.getContext("2d");
  let particles = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let previousTime = 0;
  function resizeStars() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: width < 600 ? 19 : 38 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 0.4 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 0.7,
    }));
  }
  function paintStars(time) {
    animationFrame = 0;
    if (document.hidden || reducedMotion.matches || !context) return;
    // 30fps is plenty for this deliberately quiet background.
    if (time - previousTime > 32) {
      const delta = Math.min(time - previousTime, 100) / 1000;
      previousTime = time;
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        particle.y -= delta * particle.speed * 3;
        if (particle.y < -3) particle.y = height + 3;
        const alpha =
          0.11 + (Math.sin(time * 0.0006 + particle.phase) + 1) * 0.13;
        context.fillStyle = `rgba(208,184,131,${alpha})`;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      });
    }
    animationFrame = requestAnimationFrame(paintStars);
  }
  function updateAnimation() {
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    if (!reducedMotion.matches && !document.hidden && context)
      animationFrame = requestAnimationFrame(paintStars);
    else if (context) context.clearRect(0, 0, width, height);
  }
  window.addEventListener("resize", resizeStars, { passive: true });
  document.addEventListener("visibilitychange", updateAnimation);
  if (reducedMotion.addEventListener)
    reducedMotion.addEventListener("change", updateAnimation);
  resizeStars();
  updateAnimation();
})();
