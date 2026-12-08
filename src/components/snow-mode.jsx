'use client';
import React, { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import styled, { keyframes } from 'styled-components';

const SnowCanvas = styled.canvas`
  position: fixed;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
`;

const PlowCanvas = styled.canvas`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 12rem;
  pointer-events: none;
  z-index: 5;
`;

const beaconPulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.86); }
`;

const wheelRotate = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const brushSpin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(-360deg); }
`;

const engineBob = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-1.4px); }
`;

const TractorWrap = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  width: 15.2rem;
  height: 7.1rem;
  pointer-events: none;
  z-index: 5;
  will-change: transform;

  @media (min-width: 768px) {
    width: 21.4rem;
    height: 10rem;
  }

  .tractor-chassis {
    animation: ${engineBob} 0.34s ease-in-out infinite;
  }

  .tractor-beacon-glow {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${beaconPulse} 0.6s ease-in-out infinite;
  }

  .tractor-wheel {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${wheelRotate} 0.72s linear infinite;
  }

  .tractor-brush {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${brushSpin} 0.32s linear infinite;
  }
`;

// Все нижние точки (заднее колесо, переднее колесо, щётка, кромка отвала) строго на y = 140 (bottom: 0)
const DorexTractorSvg = ({ direction = 1 }) => {
  const flipped = direction < 0;
  return (
    <svg
      viewBox="0 0 300 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        transform: flipped ? 'scaleX(-1)' : 'none',
        filter: 'drop-shadow(0 2px 5px rgba(15, 23, 42, 0.24))',
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dorexBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#29b6f6" />
          <stop offset="55%" stopColor="#0288d1" />
          <stop offset="100%" stopColor="#01579b" />
        </linearGradient>
        <linearGradient id="dorexCabFrame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#273244" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="dorexCabRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="dorexGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id="dorexBlade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <linearGradient id="dorexSteel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="dorexRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <radialGradient id="beaconGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="headlightCone" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Конус света передней фары */}
      <polygon points="214,82 298,64 298,136 214,94" fill="url(#headlightCone)" />

      {/* Задняя коммунальная щётка (нижняя точка y = 140) */}
      <g>
        <path d="M62 104 L36 116 M62 112 L38 124" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        {/* Синий защитный кожух щётки */}
        <path d="M12 118 C14 103 38 101 44 116 L40 120 C35 110 19 111 17 120 Z" fill="url(#dorexBlue)" stroke="#182232" strokeWidth="2" />
        <g className="tractor-brush">
          <circle cx="28" cy="126" r="13.5" fill="#1e293b" stroke="#475569" strokeWidth="2" strokeDasharray="3.5 2.5" />
          <circle cx="28" cy="126" r="7.5" fill="#cbd5e1" opacity="0.9" />
          <line x1="17" y1="126" x2="39" y2="126" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="28" y1="115" x2="28" y2="137" stroke="#0f172a" strokeWidth="1.8" />
        </g>
      </g>

      {/* Живой подпрыгивающий корпус Беларус 82.1 */}
      <g className="tractor-chassis">
        {/* Вертикальная выхлопная труба */}
        <path d="M168 68 V28 C168 23 172 20 178 19" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="164" y="42" width="8" height="17" rx="3" fill="url(#dorexSteel)" stroke="#182232" strokeWidth="1.6" />

        {/* Проблесковый маячок на крыше */}
        <circle className="tractor-beacon-glow" cx="122" cy="16" r="16" fill="url(#beaconGlow)" />
        <rect x="117" y="9" width="10" height="10" rx="4.5" fill="#f59e0b" stroke="#182232" strokeWidth="1.6" />
        <rect x="114" y="18" width="16" height="3.5" rx="1.5" fill="#334155" />

        {/* Чёрный каркас кабины Беларус 82.1 */}
        <path
          d="M62 22 H138 C142 22 145 25 146 29 L152 72 H58 L60 29 C60 25 61 22 62 22 Z"
          fill="url(#dorexCabFrame)"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Белая крыша кабины */}
        <path d="M59 23 C60 19 63 18 68 18 H138 C143 18 146 20 147 24 H59 Z" fill="url(#dorexCabRoof)" stroke="#182232" strokeWidth="2" />

        {/* Остекление кабины */}
        <path d="M66 29 H96 V66 H63 Z" fill="url(#dorexGlass)" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M101 29 H138 L144 66 H101 Z" fill="url(#dorexGlass)" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Силуэт водителя в профиль в кепке с козырьком и рукой на руле */}
        <g>
          <path
            d="M104 65 L106 54 C107 50.5 112 49.5 117 51 L124 55 L131 54.5 C132.5 54.5 133 56.5 131.5 57.5 L123 59 L121 65 Z"
            fill="#1e293b"
          />
          <rect x="111.5" y="47.5" width="4" height="4" rx="1.5" fill="#fdba74" />
          <path
            d="M110 42 C110 39 117 39 118.5 42.5 L119.5 44.5 L118 45.5 C118 48 115.5 49.2 112.5 48.8 C110.5 48.4 109.8 46.5 110 42 Z"
            fill="#fdba74"
          />
          <path
            d="M108.8 42.2 C109 37.8 113 36.4 117.5 37.4 C119.2 37.8 120 39.4 119.8 41.4 L124.2 42.2 C124.8 42.3 124.7 43.4 123.8 43.5 L109 43 Z"
            fill="#0288d1"
          />
        </g>
        {/* Руль и рулевая колонка (наклонены к водителю) */}
        <line x1="138" y1="65" x2="131.5" y2="53" stroke="#182232" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="127.5" y1="55.1" x2="135.5" y2="50.9" stroke="#182232" strokeWidth="2.4" strokeLinecap="round" />
        {/* Блик на стекле */}
        <path d="M126 32 L134 32 L127 63 L122 63 Z" fill="#ffffff" opacity="0.38" />
        {/* Зеркало заднего вида на кронштейне */}
        <path d="M144 35 L154 35 L154 46" stroke="#182232" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="151" y="40" width="5.5" height="10" rx="2" fill="#334155" stroke="#182232" strokeWidth="1.4" />

        {/* Нижняя чёрная часть двери кабины + синее угловатое крыло Беларус 82.1 */}
        <path
          d="M54 70 H148 V106 H118 C114 82 58 82 54 104 Z"
          fill="url(#dorexCabFrame)"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Синее угловатое крыло над задним колесом */}
        <path
          d="M52 104 L55 76 L113 76 L122 92 L117 97 L109 83 L61 83 L58 104 Z"
          fill="url(#dorexBlue)"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Ручка двери и нижнее окошко двери */}
        <rect x="122" y="75" width="20" height="16" rx="2.5" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="108" y="73" width="7" height="2.6" rx="1.2" fill="#cbd5e1" />

        {/* Нижняя рама / открытый тёмный блок двигателя */}
        <rect x="64" y="92" width="144" height="22" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
        {/* Детали дизельного двигателя под капотом */}
        <rect x="154" y="94" width="10" height="13" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.2" />
        <rect x="168" y="96" width="22" height="11" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1.2" />

        {/* Классический синий капот Беларус 82.1 (с открытым низом двигателя) */}
        <path
          d="M148 70 H212 C215 70 217 72 217 75 V106 C217 108 215 110 212 110 H196 V92 H148 Z"
          fill="url(#dorexBlue)"
          stroke="#0f172a"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Решётка радиатора */}
        <rect x="204" y="76" width="9" height="27" rx="2" fill="#1e293b" />
        <line x1="206" y1="81" x2="211" y2="81" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="206" y1="86" x2="211" y2="86" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="206" y1="91" x2="211" y2="91" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="206" y1="96" x2="211" y2="96" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="206" y1="100" x2="211" y2="100" stroke="#94a3b8" strokeWidth="1.4" />

        {/* Передняя фара */}
        <rect x="212" y="79" width="7" height="10" rx="3" fill="#fef08a" stroke="#182232" strokeWidth="1.6" />

        {/* Надпись ДОРЕКС на синем капоте (не зеркалится при развороте) */}
        <rect x="149" y="73.5" width="52" height="15.5" rx="3.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
        <g transform={flipped ? 'translate(350, 0) scale(-1, 1)' : undefined}>
          <text
            x="175"
            y="84.5"
            textAnchor="middle"
            fill="#01579b"
            fontSize="10.5"
            fontWeight="800"
            fontFamily="monospace, sans-serif"
            letterSpacing="0.5"
          >
            ДОРЕКС
          </text>
        </g>

        {/* Двухступенчатая чёрная лесенка к двери */}
        <path d="M126 104 V120 M140 104 V120 M126 111 H140 M126 118 H140" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />

        {/* Чёрное крыло над передним колесом */}
        <path d="M167 110 C172 97 199 97 205 112" stroke="#111827" strokeWidth="4" fill="none" strokeLinecap="round" />

        {/* Задний фонарь */}
        <rect x="52" y="90" width="5" height="9" rx="1.5" fill="#ef4444" stroke="#182232" strokeWidth="1.4" />

        {/* Гидравлика переднего отвала */}
        <path d="M214 96 L246 112" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        <path d="M212 107 L244 126" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="216" y1="86" x2="245" y2="103" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="245" cy="103" r="2.8" fill="#182232" />

        {/* Изогнутый стальной отвал (нижняя резиновая кромка строго на y = 140) */}
        <path
          d="M243 76 C260 88 265 113 259 136 L242 136 C246 117 242 95 231 82 Z"
          fill="url(#dorexBlade)"
          stroke="#182232"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M240 86 L251 95 M244 102 L256 111 M246 118 L257 127" stroke="#182232" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="241" y="135.5" width="20" height="4.5" rx="1.5" fill="#1e293b" />
      </g>

      {/* Большое заднее колесо со светло-серым диском МТЗ (cy=113, низ y = 140) */}
      <g className="tractor-wheel">
        <circle cx="85" cy="113" r="25.5" fill="#1e293b" stroke="#0f172a" strokeWidth="3" strokeDasharray="7 4" />
        <circle cx="85" cy="113" r="21.5" fill="#1e293b" stroke="#334155" strokeWidth="2" />
        <circle cx="85" cy="113" r="13.5" fill="url(#dorexRim)" stroke="#475569" strokeWidth="2" />
        <circle cx="85" cy="113" r="4.5" fill="#64748b" stroke="#1e293b" strokeWidth="1.2" />
        <circle cx="85" cy="104" r="1.5" fill="#334155" />
        <circle cx="85" cy="122" r="1.5" fill="#334155" />
        <circle cx="76" cy="113" r="1.5" fill="#334155" />
        <circle cx="94" cy="113" r="1.5" fill="#334155" />
      </g>

      {/* Переднее колесо со светло-серым диском МТЗ (cy=121.5, низ y = 140) */}
      <g className="tractor-wheel">
        <circle cx="186" cy="121.5" r="17.2" fill="#1e293b" stroke="#0f172a" strokeWidth="2.6" strokeDasharray="6 3.5" />
        <circle cx="186" cy="121.5" r="14.2" fill="#1e293b" stroke="#334155" strokeWidth="1.6" />
        <circle cx="186" cy="121.5" r="8.8" fill="url(#dorexRim)" stroke="#475569" strokeWidth="1.8" />
        <circle cx="186" cy="121.5" r="3" fill="#64748b" />
        <circle cx="186" cy="116" r="1.2" fill="#334155" />
        <circle cx="186" cy="127" r="1.2" fill="#334155" />
        <circle cx="180.5" cy="121.5" r="1.2" fill="#334155" />
        <circle cx="191.5" cy="121.5" r="1.2" fill="#334155" />
      </g>
    </svg>
  );
};

const SnowMode = () => {
  const [isWinterPeriod, setIsWinterPeriod] = useState(false);
  const [plowState, setPlowState] = useState({ active: false, direction: 1 });

  const snowCanvasRef = useRef(null);
  const plowCanvasRef = useRef(null);
  const tractorElRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    setIsWinterPeriod([12, 1, 2].includes(dayjs().month() + 1));
  }, []);

  // 1. Падающие снежинки (уменьшено количество на мобильных)
  useEffect(() => {
    if (!isWinterPeriod) return;
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const getSnowCount = (w) => (w < 768 ? 22 : 85);
    let snowCount = getSnowCount(width);
    const snowflakes = [];
    const gravity = 0.28;
    const horizontalDrift = 0.75;
    const snowColor = 'rgba(0,128,255,0.48)';

    const createSnowflake = (w, h) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      radius: Math.random() * 4.2 + 1.8,
      angle: Math.random() * Math.PI * 2,
      rotationSpeed: Math.random() * 0.02 - 0.01,
      drift: (Math.random() - 0.5) * horizontalDrift,
    });

    const populate = () => {
      snowflakes.length = 0;
      for (let i = 0; i < snowCount; i++) {
        snowflakes.push(createSnowflake(width, height));
      }
    };

    populate();

    const drawSnowflake = (x, y, radius, angle) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -radius);
        ctx.translate(0, -radius / 2);
        ctx.moveTo(0, 0);
        ctx.lineTo(-radius / 4, -radius / 4);
        ctx.moveTo(0, 0);
        ctx.lineTo(radius / 4, -radius / 4);
        ctx.translate(0, radius / 2);
        ctx.rotate(Math.PI / 3);
      }
      ctx.strokeStyle = snowColor;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    const drawCurrentFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < snowflakes.length; i++) {
        const f = snowflakes[i];
        drawSnowflake(f.x, f.y, f.radius, f.angle);
      }
    };

    let raf;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < snowflakes.length; i++) {
        const f = snowflakes[i];
        f.x += f.drift;
        f.y += (f.radius / 2) * gravity;
        f.angle += f.rotationSpeed;
        if (f.y > height) {
          f.x = Math.random() * width;
          f.y = 0;
        }
        if (f.x > width || f.x < 0) {
          f.x = Math.random() * width;
        }
        drawSnowflake(f.x, f.y, f.radius, f.angle);
      }
      raf = requestAnimationFrame(tick);
    };

    // На мобильных при скролле скрытие/появление адресной строки меняет только высоту:
    // не пересоздаём снежинки и сразу перерисовываем кадр, чтобы не было мигания/пропадания.
    const onResize = () => {
      const nextWidth = canvas.clientWidth || window.innerWidth;
      const nextHeight = canvas.clientHeight || window.innerHeight;
      if (nextWidth === width && nextHeight === height) return;

      const prevWidth = width;
      const widthChanged = nextWidth !== prevWidth;

      width = nextWidth;
      height = nextHeight;
      canvas.width = width;
      canvas.height = height;

      if (widthChanged) {
        const scaleX = prevWidth > 0 ? nextWidth / prevWidth : 1;
        for (let i = 0; i < snowflakes.length; i++) {
          snowflakes[i].x = Math.max(0, Math.min(width, snowflakes[i].x * scaleX));
          if (snowflakes[i].y > height) {
            snowflakes[i].y = snowflakes[i].y % Math.max(1, height);
          }
        }

        const nextCount = getSnowCount(width);
        snowCount = nextCount;
        if (snowflakes.length > nextCount) {
          snowflakes.length = nextCount;
        } else {
          while (snowflakes.length < nextCount) {
            snowflakes.push(createSnowflake(width, height));
          }
        }
      } else {
        for (let i = 0; i < snowflakes.length; i++) {
          if (snowflakes[i].y > height) {
            snowflakes[i].y = snowflakes[i].y % Math.max(1, height);
          }
        }
      }

      drawCurrentFrame();
    };

    window.addEventListener('resize', onResize);
    tick();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [isWinterPeriod]);

  // 2. Физическая анимация сугроба, брызг снега, пыли щётки, дымка и движения трактора «ДОРЕКС»
  useEffect(() => {
    if (!isWinterPeriod) return;
    const canvas = plowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let vw = canvas.clientWidth || window.innerWidth;
    let ch = 120;
    const syncSize = () => {
      vw = canvas.clientWidth || window.innerWidth;
      ch = 120;
      canvas.width = vw;
      canvas.height = ch;
    };
    syncSize();

    // Дискретный профиль сугроба по ширине экрана (шаг 6px)
    const STEP = 6;
    let driftCols = Math.ceil(vw / STEP) + 2;
    let driftHeights = new Float32Array(driftCols);

    const resizeDriftPreserve = () => {
      const prevCols = driftCols;
      const prevHeights = driftHeights;
      driftCols = Math.ceil(vw / STEP) + 2;
      driftHeights = new Float32Array(driftCols);
      if (prevCols > 0 && prevHeights?.length) {
        for (let i = 0; i < driftCols; i++) {
          const srcIdx = Math.min(prevCols - 1, Math.floor((i / driftCols) * prevCols));
          driftHeights[i] = prevHeights[srcIdx];
        }
      }
    };

    const particles = []; // снежные брызги от отвала, пыль щётки и дымок из трубы

    let phase = 'accumulating'; // 'accumulating' | 'driving' | 'cooldown'
    let phaseStart = performance.now();
    let direction = 1; // 1: слева направо, -1: справа налево
    let tractorX = -220;
    let accumDuration = 5500; // первый выезд через ~5.5 секунд
    let cooldownDuration = 42000;
    let raf;

    const spawnSpray = (x, y, dir, isMobile) => {
      const count = isMobile ? 2 : 3;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'snow',
          x: x + (Math.random() - 0.5) * 8,
          y: y - Math.random() * 10,
          vx: dir * (1.8 + Math.random() * 2.8),
          vy: -(2.2 + Math.random() * 3.4),
          r: 1.8 + Math.random() * 2.8,
          life: 1,
          decay: 0.026 + Math.random() * 0.018,
        });
      }
    };

    const spawnBrushMist = (x, y, dir) => {
      if (Math.random() > 0.65) return;
      particles.push({
        kind: 'mist',
        x,
        y: y - 4,
        vx: -dir * (0.8 + Math.random() * 1.4),
        vy: -(0.8 + Math.random() * 1.2),
        r: 3 + Math.random() * 3.5,
        life: 0.75,
        decay: 0.025,
      });
    };

    const spawnSmoke = (x, y, dir) => {
      if (Math.random() > 0.22) return;
      particles.push({
        kind: 'smoke',
        x,
        y,
        vx: -dir * (0.35 + Math.random() * 0.45),
        vy: -(0.7 + Math.random() * 0.6),
        r: 3.5 + Math.random() * 3,
        life: 0.55,
        decay: 0.014,
      });
    };

    const drawDrift = () => {
      let maxH = 0;
      for (let i = 0; i < driftCols; i++) {
        if (driftHeights[i] > maxH) maxH = driftHeights[i];
      }
      if (maxH < 0.4) return;

      ctx.beginPath();
      ctx.moveTo(0, ch);
      for (let i = 0; i < driftCols; i++) {
        const x = i * STEP;
        const y = ch - driftHeights[i];
        if (i === 0) ctx.lineTo(x, y);
        else {
          const prevX = (i - 1) * STEP;
          const prevY = ch - driftHeights[i - 1];
          ctx.quadraticCurveTo(prevX, prevY, (prevX + x) / 2, (prevY + y) / 2);
        }
      }
      ctx.lineTo(vw, ch);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, ch - 18, 0, ch);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(0, 128, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawParticles = () => {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'snow') {
          p.vy += 0.16; // гравитация для снежных брызг
        } else if (p.kind === 'smoke') {
          p.r += 0.12;
        }
        p.life -= p.decay;

        if (p.life <= 0 || p.y > ch + 10) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.kind === 'snow') {
          ctx.fillStyle = `rgba(186, 230, 253, ${p.life.toFixed(2)})`;
        } else if (p.kind === 'mist') {
          ctx.fillStyle = `rgba(224, 242, 254, ${(p.life * 0.6).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(148, 163, 184, ${(p.life * 0.45).toFixed(2)})`;
        }
        ctx.fill();
      }
    };

    const animate = (now) => {
      const isMobile = vw < 768;
      const tractorW = isMobile ? 152 : 214;
      const tractorH = isMobile ? 71 : 100;
      const elapsed = now - phaseStart;

      ctx.clearRect(0, 0, vw, ch);

      if (phase === 'accumulating') {
        const progress = Math.min(1, elapsed / accumDuration);
        const maxDrift = isMobile ? 10 : 14;
        for (let i = 0; i < driftCols; i++) {
          const wave = Math.sin(i * 0.19) * 2.5 + Math.cos(i * 0.08) * 2;
          const target = Math.max(4, maxDrift + wave);
          driftHeights[i] = target * progress;
        }
        if (progress >= 1) {
          phase = 'driving';
          phaseStart = now;
          tractorX = direction === 1 ? -tractorW - 20 : vw + 20;
          setPlowState({ active: true, direction });
        }
      } else if (phase === 'driving') {
        const speed = isMobile ? 1.55 : 2.15;
        tractorX += direction * speed;

        if (tractorElRef.current) {
          tractorElRef.current.style.transform = `translate3d(${tractorX.toFixed(1)}px, 0, 0)`;
        }

        // Координаты отвала, щётки и выхлопной трубы
        const bladeX = direction === 1 ? tractorX + tractorW * 0.86 : tractorX + tractorW * 0.14;
        const brushX = direction === 1 ? tractorX + tractorW * 0.1 : tractorX + tractorW * 0.9;
        const exhaustX = direction === 1 ? tractorX + tractorW * 0.6 : tractorX + tractorW * 0.4;
        const exhaustY = ch - tractorH * 0.88;

        // Счищаем сугроб точно по координате отвала
        const col = Math.floor(bladeX / STEP);
        let clearedAny = false;
        for (let c = col - 2; c <= col + 2; c++) {
          if (c >= 0 && c < driftCols && driftHeights[c] > 0.6) {
            driftHeights[c] = Math.max(0, driftHeights[c] - 3.8);
            clearedAny = true;
          }
        }

        if (clearedAny) {
          spawnSpray(bladeX, ch - 8, direction, isMobile);
        }
        if (bladeX > -20 && bladeX < vw + 20) {
          spawnBrushMist(brushX, ch - 6, direction);
          spawnSmoke(exhaustX, exhaustY, direction);
        }

        const exited =
          (direction === 1 && tractorX > vw + 40) ||
          (direction === -1 && tractorX < -tractorW - 40);

        if (exited) {
          phase = 'cooldown';
          phaseStart = now;
          cooldownDuration = 38000 + Math.floor(Math.random() * 22000);
          accumDuration = 8000;
          direction = direction === 1 ? -1 : 1;
          setPlowState({ active: false, direction });
        }
      } else if (phase === 'cooldown') {
        if (elapsed >= cooldownDuration) {
          phase = 'accumulating';
          phaseStart = now;
        }
      }

      drawDrift();
      drawParticles();
      raf = requestAnimationFrame(animate);
    };

    // Высота полосы сугроба фиксирована (120px), поэтому на вертикальный ресайз
    // мобильного браузера при скролле (скрытие/появление адресной строки) не реагируем вообще.
    const onResize = () => {
      const nextWidth = canvas.clientWidth || window.innerWidth;
      if (nextWidth === vw) return;
      syncSize();
      resizeDriftPreserve();
      drawDrift();
      drawParticles();
    };

    window.addEventListener('resize', onResize);
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [isWinterPeriod]);

  if (!isWinterPeriod) return null;

  return (
    <>
      <SnowCanvas ref={snowCanvasRef} className="snow-mode" />
      <PlowCanvas ref={plowCanvasRef} className="dorex-snowplow-canvas" aria-hidden="true" />
      {plowState.active && (
        <TractorWrap ref={tractorElRef} className="dorex-snowplow" aria-hidden="true">
          <DorexTractorSvg direction={plowState.direction} />
        </TractorWrap>
      )}
    </>
  );
};

export default SnowMode;
