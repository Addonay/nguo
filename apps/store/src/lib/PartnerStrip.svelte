<div class="strip">
  <svg
    class="plate"
    aria-hidden="true"
    viewBox="0 0 1334 268"
    preserveAspectRatio="none"
  >
    <path
      fill="#5c8332"
      d="M0 268V48Q0 22 26 22H119Q130 22 130 11T141 0H687Q666 22 689 22H1308Q1334 22 1334 48V220Q1334 246 1308 246H1214Q1202 246 1202 257T1190 268H686Q670 268 662 257T638 246H26Q0 246 0 268Z"
    />
  </svg>
  <span>
    Robinhood<svg viewBox="0 0 32 32">
      <path
        d="M3 31 14 7 26 1 31 5 28 16 17 24 19 17 10 25 9 31ZM9 23 25 5 14 15Z"
        fill-rule="evenodd"
      />
    </svg>
  </span>
  <span>
    <svg viewBox="0 0 36 36" fill="none">
      <path
        d="M2 17Q17 -8 30 6Q41 19 19 34M3 25L15 12Q21 6 25 12T20 25L12 33M6 31 20 16"
        stroke="white"
        stroke-width="4"
        fill="none"
      />
    </svg>omada
  </span>
  <span>
    <svg viewBox="0 0 36 36">
      <path
        d="M0 18 15 0 15 36ZM19 16 31 0 34 4 23 20ZM18 22 31 32 27 36 18 29Z"
      />
    </svg>Firstbase
  </span>
  <span>
    <svg viewBox="0 0 36 36">
      <path
        d="M18 34a16 16 0 1 1 16-16v16ZM6 12q2 15 18 15Q12 22 6 12M14 9q1 10 14 15L14 9"
        fill-rule="evenodd"
      />
    </svg>samsara
  </span>
  <span>
    <svg viewBox="0 0 36 36">
      <path
        d="M2 7 8 1 19 15 13 20ZM22 14 33 2 35 10 26 19ZM2 30 13 17 20 22 9 35ZM18 24 24 18 35 30 29 35Z"
      />
    </svg>EXODUS
  </span>
</div>

<style>
  .strip {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    position: relative;
    aspect-ratio: 5;
    color: white;
    isolation: isolate;
  }
  .plate {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
  }
  span {
    display: flex;
    align-items: center;
    gap: 0.5cqw;
    font-weight: 600;
    font-size: 2.05cqw;
    letter-spacing: -0.05em;
  }
  span:first-of-type {
    font-weight: 500;
  }
  span:last-of-type {
    font-size: 1.55cqw;
    letter-spacing: 0.06em;
  }
  span svg {
    fill: white;
    width: 2.65cqw;
    height: 2.65cqw;
  }
</style>
