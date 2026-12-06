/* This is shared curve every bulb travels along: a single sagging line between two fixed points. Every bulb below repeats this exact same path string, which is what lets them all share one visible wire instead of each tracing its own. */
.wire {
  height: 220px;
  position: relative;
  scale: var(--s);
  transform-origin: top left;
  width: 900px;
}

.bulb {
  animation: twinkle 2.4s ease-in-out infinite;
  animation-delay: calc(sin(var(--i) * 137.5deg) * 1.2s);
  background-color: currentColor;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  color: hsl(calc(var(--i) * 41) 85% 55%);
  height: 26px;
  offset-distance: calc(4% + var(--i) * 92% / 15);

  /* A single quadratic curve: left nail (40,20) sags down toward the control point (450,190), ends at the right nail (860,20). Every bulb below repeats this exact path string. */
  offset-path: path("M 40,20 Q 450,190 860,20");

  offset-rotate: 0deg; /* bulbs hang upright, independent of the wire's local slope */
  position: absolute;
  transform: translate(-50%, -20%) rotate(calc(sin(var(--i) * 137.5deg) * 4deg));
  width: 18px;

  &::before {
    background-color: #2a2a2a;
    border-radius: 2px;
    content: "";
    height: 6px;
    left: 50%;
    position: absolute;
    top: -4px;
    translate: -50% 0;
    width: 8px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    filter: drop-shadow(0 0 5px currentColor);
    opacity: 0.9;
  }

}

@keyframes twinkle {
  0%,
  100% {
    filter: drop-shadow(0 0 7px currentColor) drop-shadow(0 0 2px #fff);
    opacity: 1;
  }

  50% {
    filter: drop-shadow(0 0 2px currentColor);
    opacity: 0.4;
  }
}















/* general styling */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body {
  background-color: #0a0e1a;
  height: 100%;
  width: 100%;
}

body {
  display: grid;
  place-items: center;
}

.lights {
  --s: 1;
  height: calc(220px * var(--s));
  margin-inline: auto;
  width: calc(900px * var(--s));

  @media (max-width < 940px) {
    --s: 0.8;
  }

  @media (width < 720px) {
    --s: 0.6;
  }

  @media (width < 560px) {
    --s: 0.45;
  }
}
