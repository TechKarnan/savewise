import React from 'react';

const snowflakes = [
  ['4%', '4px', '9s', '-2s', '12px'],
  ['8%', '5px', '10s', '-6s', '-14px'],
  ['13%', '5px', '12s', '-7s', '-18px'],
  ['22%', '3px', '10s', '-4s', '16px'],
  ['31%', '4px', '13s', '-10s', '-12px'],
  ['37%', '5px', '11s', '-3s', '18px'],
  ['42%', '3px', '11s', '-1s', '20px'],
  ['51%', '5px', '14s', '-8s', '-16px'],
  ['57%', '4px', '9s', '-5s', '12px'],
  ['61%', '3px', '10s', '-5s', '14px'],
  ['70%', '4px', '12s', '-11s', '-20px'],
  ['76%', '5px', '13s', '-2s', '-12px'],
  ['80%', '3px', '9s', '-3s', '18px'],
  ['91%', '5px', '13s', '-9s', '-14px'],
  ['97%', '4px', '10s', '-4s', '16px']
];

const festivalParticles = {
  harvest: [
    ['4%', '18%', '10px', '13s', '-4s', '125vw'],
    ['17%', '43%', '12px', '16s', '-9s', '115vw'],
    ['29%', '24%', '8px', '12s', '-2s', '130vw'],
    ['42%', '62%', '11px', '15s', '-11s', '120vw'],
    ['55%', '13%', '9px', '14s', '-6s', '125vw'],
    ['69%', '49%', '12px', '17s', '-13s', '115vw'],
    ['82%', '29%', '8px', '12s', '-7s', '130vw'],
    ['94%', '67%', '10px', '15s', '-3s', '120vw']
  ],
  spring: [
    ['5%', '-10px', '9px', '12s', '-3s', '22px'],
    ['16%', '-10px', '7px', '14s', '-8s', '-16px'],
    ['27%', '-10px', '11px', '13s', '-5s', '18px'],
    ['39%', '-10px', '8px', '15s', '-11s', '-20px'],
    ['51%', '-10px', '10px', '12s', '-1s', '16px'],
    ['63%', '-10px', '7px', '14s', '-7s', '-18px'],
    ['74%', '-10px', '11px', '16s', '-12s', '20px'],
    ['86%', '-10px', '8px', '13s', '-4s', '-14px'],
    ['96%', '-10px', '10px', '15s', '-9s', '17px']
  ],
  winter: snowflakes.map(([left, size, duration, delay, drift]) => [
    left, '-8px', size, duration, delay, drift
  ])
};

const fireworks = [
  ['14%', '25%', '10px', '-.5s', '-24px'],
  ['31%', '70%', '8px', '-2.2s', '18px'],
  ['47%', '18%', '12px', '-1.4s', '-16px'],
  ['63%', '57%', '9px', '-3.1s', '22px'],
  ['78%', '28%', '11px', '-.9s', '-20px'],
  ['91%', '73%', '8px', '-2.7s', '15px']
];

const animatedFlags = [
  ['12%', '23%', '-.8s'],
  ['36%', '67%', '-1.7s'],
  ['64%', '19%', '-.3s'],
  ['86%', '55%', '-1.2s']
];

export const FESTIVAL_MONTH_OVERRIDE = null;

export function getFestivalTheme() {
  const month = FESTIVAL_MONTH_OVERRIDE ?? new Date().getMonth();
  return month === 0
    ? 'harvest'
    : month === 2 || month === 3
      ? 'spring'
      : month === 7
        ? 'tricolour'
        : month >= 8 && month <= 10
          ? 'diwali'
          : month === 11
            ? 'winter'
            : null;
}

export function FestivalDecoration({ className = '' }) {
  const theme = getFestivalTheme();
  if (!theme || theme === 'winter') return null;

  return (
    <div className={`festival-art festival-art--${theme} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 180 180" focusable="false">
        {theme === 'harvest' && (
          <>
            <path d="m91 24 32 33-32 37-32-37z" fill="#eea55f" />
            <path d="M91 24v70M59 57h64" fill="none" stroke="#fff3d8" strokeWidth="3" />
            <path d="M91 94c-5 18 13 18 4 34m-4-25c-12 15 7 19-4 32" fill="none" stroke="#e9f4e9" strokeLinecap="round" strokeWidth="2" />
            <path d="M34 134c18-11 34-11 49 0m-44 8c17-10 33-10 47 0" fill="none" stroke="#f0a15b" strokeLinecap="round" strokeWidth="4" />
            <path d="M99 130c15-9 29-8 42 1m-38 10c13-8 25-7 36 1" fill="none" stroke="#70c394" strokeLinecap="round" strokeWidth="4" />
          </>
        )}
        {theme === 'spring' && (
          <>
            <path d="M28 46q62 53 124 0" fill="none" stroke="#e5c773" strokeWidth="3" />
            <path d="M49 58q-10 18-21 8 3-16 21-8m18 13q-4 19-18 13 0-16 18-13m28 7q4 18 18 12 0-16-18-12m27-17q11 17 22 7-4-16-22-7" fill="#75bd86" stroke="#e7f3e8" strokeWidth="2" />
            <path d="M89 89c-9 12-17 19-17 27a17 17 0 0 0 34 0c0-8-8-15-17-27z" fill="#f1bb61" />
            <path d="M89 101c-5 7 4 9 1 17 8-7 5-12-1-17z" fill="#fff2c8" />
            <circle cx="44" cy="117" r="3" fill="#f3c665" />
            <circle cx="135" cy="111" r="3" fill="#f3c665" />
          </>
        )}
        {theme === 'tricolour' && (
          <>
            <path d="m24 37 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#f3c665" />
          </>
        )}
        {theme === 'diwali' && (
          <>
            <path d="M90 28c-16 21 4 25-1 40 16-14 16-27 1-40z" fill="#f1b84e" />
            <path d="M52 76q38 19 76 0-5 43-38 43T52 76z" fill="#e7a35a" />
            <path d="M59 83q31 14 62 0" fill="none" stroke="#fff0c8" strokeLinecap="round" strokeWidth="4" />
            <path d="M90 120v11m-30 4h60" fill="none" stroke="#d5aa62" strokeLinecap="round" strokeWidth="3" />
            <path d="m38 55 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#f3c665" />
            <path d="m139 57 2 5 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#f3c665" />
            <circle cx="52" cy="120" r="3" fill="#f4d18a" />
            <circle cx="130" cy="126" r="3" fill="#f4d18a" />
          </>
        )}
      </svg>
    </div>
  );
}

export function FestivalEffects({ className = '' }) {
  const theme = getFestivalTheme();
  if (!theme) return null;

  return (
    <div className={`festival-effects festival-effects--${theme} ${className}`.trim()} aria-hidden="true">
      {theme === 'diwali'
        ? fireworks.map(([left, top, size, delay, startX], index) => (
          <span
            className="festival-firework"
            key={index}
            style={{
              '--effect-left': left,
              '--effect-top': top,
              '--effect-size': size,
              '--effect-delay': delay,
              '--rocket-start-x': startX
            }}
          >
            <i />
          </span>
        ))
        : theme === 'tricolour'
          ? animatedFlags.map(([left, top, delay], index) => (
            <span
              className="festival-flag"
              key={index}
              style={{
                '--effect-left': left,
                '--effect-top': top,
                '--effect-delay': delay
              }}
            >
              <i />
            </span>
          ))
          : festivalParticles[theme]?.map(([left, top, size, duration, delay, drift], index) => (
            <span
              key={index}
              style={{
                '--effect-left': left,
                '--effect-top': top,
                '--effect-size': size,
                '--effect-duration': duration,
                '--effect-delay': delay,
                '--effect-drift': drift
              }}
            />
          ))}
    </div>
  );
}

