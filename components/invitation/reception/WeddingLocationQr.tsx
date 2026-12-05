import QRCode from "qrcode";

const QR_PALETTE = {
  fg: "#2A1C14",
  accent: "#8A6832",
  paper: "#FCF8F0",
  frame: "#B08D4F",
} as const;

interface WeddingLocationQrProps {
  url: string;
  initials: string;
}

function isFinderModule(row: number, col: number, size: number): boolean {
  const inTop = row < 7;
  const inBottom = row >= size - 7;
  const inLeft = col < 7;
  const inRight = col >= size - 7;
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft);
}

/**
 * Generates an ISO/IEC 18004 Level-H scannable QR code framed with heritage Indian
 * wedding ornamentation and a centered monogram seal inside the safe recovery window.
 */
export function WeddingLocationQr({ url, initials }: WeddingLocationQrProps) {
  const theme = QR_PALETTE;
  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const size = qr.modules.size;
  const clearHalf = Math.max(2, Math.floor((size * 0.135) / 2));
  const mid = Math.floor(size / 2);

  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!qr.modules.get(r, c)) continue;
      if (isFinderModule(r, c, size)) continue;
      if (Math.abs(r - mid) <= clearHalf && Math.abs(c - mid) <= clearHalf) {
        continue;
      }
      cells.push({ r, c });
    }
  }

  const quiet = 4;
  const vbStart = -quiet;
  const vbSpan = size + quiet * 2;
  const badgeRadius = clearHalf + 0.72;

  const renderFinderEye = (x: number, y: number, key: string) => (
    <g key={key}>
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={6}
        height={6}
        rx={1}
        fill="none"
        stroke={theme.fg}
        strokeWidth={1}
      />
      <rect
        x={x + 2}
        y={y + 2}
        width={3}
        height={3}
        rx={0.45}
        fill={theme.fg}
      />
      <rect
        x={x + 2.85}
        y={y + 2.85}
        width={1.3}
        height={1.3}
        rx={0.3}
        fill={theme.accent}
      />
    </g>
  );

  return (
    <div
      className="relative rounded-[4px] border p-3.5 shadow-[0_18px_46px_rgba(42,28,20,0.12)] sm:p-4.5"
      style={{
        backgroundColor: theme.paper,
        borderColor: `${theme.frame}99`,
      }}
    >
      {/* Inner filigree border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-[2px] border"
        style={{ borderColor: `${theme.frame}65` }}
      />

      {/* Top miniature antique-gold lotus crown accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 40 12"
        className="pointer-events-none absolute -top-2 left-1/2 h-3 w-10 -translate-x-1/2"
        fill="none"
      >
        <rect x="6" y="4" width="28" height="4" fill={theme.paper} />
        <path
          d="M4 7 H14 L20 2 L26 7 H36"
          stroke={theme.accent}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="6.5" r="2" fill={theme.fg} />
      </svg>

      {/* Corner wedding arch brackets */}
      {(
        [
          { pos: "top-1 left-1", rot: "" },
          { pos: "top-1 right-1", rot: "rotate-90" },
          { pos: "bottom-1 right-1", rot: "rotate-180" },
          { pos: "bottom-1 left-1", rot: "-rotate-90" },
        ] as const
      ).map(({ pos, rot }) => (
        <svg
          key={pos}
          aria-hidden="true"
          viewBox="0 0 18 18"
          className={`pointer-events-none absolute ${pos} h-4 w-4 ${rot}`}
          fill="none"
        >
          <path
            d="M2 14 V5 C2 3 3 2 5 2 H14 M2 9 Q6 6 9 2"
            stroke={theme.accent}
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="4.5" cy="4.5" r="1.2" fill={theme.fg} />
        </svg>
      ))}

      <div className="relative flex flex-col items-center p-1">
        <svg
          data-testid="wedding-location-qr"
          data-qr-url={url}
          viewBox={`${vbStart} ${vbStart} ${vbSpan} ${vbSpan}`}
          role="img"
          aria-label="Scannable wedding venue location QR code linking to Google Maps"
          className="h-52 w-52 sm:h-60 sm:w-60"
          shapeRendering="geometricPrecision"
        >
          <rect
            x={vbStart}
            y={vbStart}
            width={vbSpan}
            height={vbSpan}
            fill={theme.paper}
          />

          {/* Three ISO Finder Patterns */}
          {renderFinderEye(0, 0, "tl")}
          {renderFinderEye(size - 7, 0, "tr")}
          {renderFinderEye(0, size - 7, "bl")}

          {/* Matrix Data Modules */}
          <g fill={theme.fg}>
            {cells.map(({ r, c }) => (
              <rect
                key={`${r}-${c}`}
                x={c + 0.03}
                y={r + 0.03}
                width={0.94}
                height={0.94}
                rx={0.2}
              />
            ))}
          </g>

          {/* Centered Wedding Monogram Seal */}
          <g>
            <circle
              cx={mid + 0.5}
              cy={mid + 0.5}
              r={badgeRadius}
              fill={theme.paper}
              stroke={theme.accent}
              strokeWidth={0.48}
            />
            <circle
              cx={mid + 0.5}
              cy={mid + 0.5}
              r={badgeRadius - 0.65}
              fill="none"
              stroke={theme.frame}
              strokeWidth={0.18}
              strokeOpacity={0.7}
            />
            <text
              x={mid + 0.5}
              y={mid + 0.62}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={theme.fg}
              fontFamily="Georgia, serif"
              fontWeight="700"
              fontSize={badgeRadius * 0.62}
              letterSpacing={0.1}
            >
              {initials}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
