import { Box } from '@mantine/core';

export default function PageDecor() {
  return (
    <Box className="page-decor" aria-hidden="true">
      <svg className="decor decor--star" viewBox="0 0 120 120">
        <path
          d="M60 4l14 31 33 4-24 22 7 33-30-16-30 16 7-33L13 39l33-4 14-31Z"
          fill="var(--lf-butter)"
          stroke="var(--lf-paper)"
          strokeWidth="7"
          paintOrder="stroke"
        />
        <ellipse cx="49" cy="57" rx="6.5" ry="9" fill="var(--lf-ink)" />
        <ellipse cx="71" cy="57" rx="6.5" ry="9" fill="var(--lf-ink)" />
        <circle cx="51" cy="54" r="2" fill="var(--lf-paper)" />
        <circle cx="73" cy="54" r="2" fill="var(--lf-paper)" />
      </svg>

      <svg className="decor decor--blob" viewBox="0 0 140 130">
        <path
          d="M70 4c34 0 62 24 62 57 0 34-28 65-62 65S8 95 8 61C8 28 36 4 70 4Z"
          fill="var(--lf-sky)"
          stroke="var(--lf-paper)"
          strokeWidth="8"
          paintOrder="stroke"
        />
        <ellipse cx="54" cy="60" rx="7" ry="10" fill="var(--lf-ink)" />
        <ellipse cx="86" cy="60" rx="7" ry="10" fill="var(--lf-ink)" />
        <circle cx="56" cy="56" r="2.2" fill="var(--lf-paper)" />
        <circle cx="88" cy="56" r="2.2" fill="var(--lf-paper)" />
        <path
          d="M62 80c5 5 11 5 16 0"
          fill="none"
          stroke="var(--lf-ink)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <svg className="decor decor--flower" viewBox="0 0 130 130">
        <g fill="var(--lf-blush)" stroke="var(--lf-paper)" strokeWidth="7" paintOrder="stroke">
          <circle cx="65" cy="20" r="16" />
          <circle cx="98" cy="34" r="16" />
          <circle cx="112" cy="65" r="16" />
          <circle cx="98" cy="97" r="16" />
          <circle cx="65" cy="111" r="16" />
          <circle cx="32" cy="97" r="16" />
          <circle cx="18" cy="65" r="16" />
          <circle cx="32" cy="34" r="16" />
          <circle cx="65" cy="65" r="40" />
        </g>
        <ellipse cx="53" cy="63" rx="5.5" ry="8" fill="var(--lf-ink)" />
        <ellipse cx="76" cy="63" rx="5.5" ry="8" fill="var(--lf-ink)" />
        <circle cx="55" cy="60" r="2" fill="var(--lf-paper)" />
        <circle cx="78" cy="60" r="2" fill="var(--lf-paper)" />
      </svg>

      <svg className="decor decor--mini-star" viewBox="0 0 100 100">
        <path
          d="M50 6l11 27 29 3-22 19 6 29-24-14-24 14 6-29L10 36l29-3z"
          fill="var(--lf-sage)"
          stroke="var(--lf-paper)"
          strokeWidth="6"
          paintOrder="stroke"
        />
        <ellipse cx="43" cy="48" rx="4.5" ry="6.5" fill="var(--lf-ink)" />
        <ellipse cx="59" cy="48" rx="4.5" ry="6.5" fill="var(--lf-ink)" />
        <circle cx="44.8" cy="45.5" r="1.5" fill="var(--lf-paper)" />
        <circle cx="60.8" cy="45.5" r="1.5" fill="var(--lf-paper)" />
      </svg>

      <svg className="decor decor--mini-flower" viewBox="0 0 100 100">
        <g fill="var(--lf-lavender)" stroke="var(--lf-paper)" strokeWidth="6" paintOrder="stroke">
          <circle cx="50" cy="16" r="13" />
          <circle cx="75" cy="27" r="13" />
          <circle cx="84" cy="52" r="13" />
          <circle cx="70" cy="75" r="13" />
          <circle cx="40" cy="82" r="13" />
          <circle cx="17" cy="63" r="13" />
          <circle cx="18" cy="35" r="13" />
          <circle cx="50" cy="50" r="26" />
        </g>
        <ellipse cx="43" cy="49" rx="4.2" ry="6" fill="var(--lf-ink)" />
        <ellipse cx="58" cy="49" rx="4.2" ry="6" fill="var(--lf-ink)" />
        <circle cx="44.5" cy="47" r="1.4" fill="var(--lf-paper)" />
        <circle cx="59.5" cy="47" r="1.4" fill="var(--lf-paper)" />
      </svg>

      <svg className="decor decor--dots" viewBox="0 0 120 120">
        <g fill="var(--lf-lavender-deep)">
          <path d="M20 16l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
          <path d="M82 46l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
          <path d="M36 78l2.4 7 7 2.4-7 2.4-2.4 7-2.4-7-7-2.4 7-2.4z" />
          <circle cx="62" cy="92" r="3" />
        </g>
      </svg>
    </Box>
  );
}
