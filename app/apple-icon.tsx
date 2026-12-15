import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Los mismos paths exactos del Changuito del hero (ver app/icon.svg y
// components/brand/Logo.tsx), centrados sobre el fondo verde de marca.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#085A2E",
        }}
      >
        <svg width="148" height="148" viewBox="0 0 1240 1140">
          <g transform="translate(-155 -250)">
            <path fill="#EA6226" d="M744 561 L790 414 Q804 367 851 373 L1150 417 Q1207 426 1195 484 L1177 561 Z" />
            <path
              fill="#F6AB32"
              d="M480 561 L421 428 Q414 412 395 412 H259 A52.5 52.5 0 0 1 259 307 H451 Q487 307 502 340 L600 561 H1293 C1328 561 1351 594 1338 625 L1171 998 Q1145 1052 1081 1052 H585 Q533 1052 508 1003 L343 629 C327 594 352 561 387 561 Z"
            />
            {/* Satori (next/og) no soporta clip-path de SVG: el "pupil" va con un radio
                achicado para que quede dentro del almendra, en vez de recortado como en
                el hero (components/auth/Changuito.tsx) y app/icon.svg. */}
            <g transform="translate(575 815)">
              <path d="M0 0 C0 -67 55 -123 123 -123 C190 -123 239 -67 239 -2 Z" fill="#FAF3EB" />
              <circle cx="140" cy="-60" r="55" fill="#151313" />
            </g>
            <g transform="translate(879 815)">
              <path d="M0 0 C0 -67 55 -123 123 -123 C190 -123 239 -67 239 -2 Z" fill="#FAF3EB" />
              <circle cx="140" cy="-60" r="55" fill="#151313" />
            </g>
            <path fill="#F6AB32" d="M605 994 H685 L705 1043 L647 1176 H570 L625 1043 Z" />
            <circle cx="596" cy="1231" r="100.5" fill="#151313" />
            <circle cx="596" cy="1231" r="37" fill="#E7B466" />
            <path fill="#F6AB32" d="M996 994 H1076 L1045 1043 L1097 1176 H1023 L968 1043 Z" />
            <circle cx="1073" cy="1231" r="100.5" fill="#151313" />
            <circle cx="1073" cy="1231" r="37" fill="#E7B466" />
          </g>
        </svg>
      </div>
    ),
    { ...size },
  );
}
