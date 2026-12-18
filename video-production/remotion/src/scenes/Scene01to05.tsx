import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { FilmBackdrop, ShipSignalLogo } from '../components/ChromeFrame';
import { Network3D } from '../components/Network3D';
import { TOKENS } from '../styles/tokens';

const fade = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

const slideUp = (frame: number, a: number, b: number, dist = 16) =>
  interpolate(frame, [a, b], [dist, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

// PART 1 (370 frames = 12.33s) — Trigger: "stuck." @ local frame 99
export const Scene01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const isStuck = f >= 99;
  const aiOpacity = interpolate(f, [0, 14, 150, 185], [0, 0.72, 0.72, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const signalLineW = fade(f, 99, 130) * 1920;
  const cardIn = fade(f, 175, 210);

  return (
    <AbsoluteFill>
      <FilmBackdrop variant="warm-dark" />

      {/* Atmospheric opening clip trimmed cleanly within 153 source frames */}
      {f < 190 && (
        <AbsoluteFill style={{ opacity: aiOpacity }}>
          <OffthreadVideo
            src={staticFile('ai/ai_01_release_pressure.mp4')}
            playbackRate={0.85}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${1.0 + f * 0.00035})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(11,15,22,0.58) 0%, rgba(11,15,22,0.42) 48%, rgba(11,15,22,0.90) 100%)',
            }}
          />
        </AbsoluteFill>
      )}

      {/* Top status indicator flips honestly when narrator hits "stuck." */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          right: 96,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px',
          borderRadius: 8,
          backgroundColor: 'rgba(17, 23, 33, 0.88)',
          border: `1px solid ${isStuck ? 'rgba(201, 55, 44, 0.55)' : 'rgba(42, 187, 127, 0.45)'}`,
          fontFamily: TOKENS.fontMono,
          fontSize: 13,
          letterSpacing: '0.07em',
          color: isStuck ? '#ff8a80' : '#6be0ad',
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            backgroundColor: isStuck ? TOKENS.blocked : TOKENS.ready,
          }}
        />
        {isStuck ? 'DEPENDENCY STATUS · QUIETLY STUCK' : 'RELEASE BOARD · APPEARS READY'}
      </div>

      {/* Editorial headline */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 120,
          right: 120,
          opacity: interpolate(f, [10, 28, 175, 200], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          transform: `translateY(${slideUp(f, 10, 32)}px)`,
          fontFamily: TOKENS.fontSans,
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 14,
            letterSpacing: '0.14em',
            color: isStuck ? '#ff8f85' : TOKENS.inkSecondary,
            marginBottom: 18,
          }}
        >
          01 / RELEASE READINESS ILLUSION
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: TOKENS.inkPrimary,
            maxWidth: 1080,
          }}
        >
          A release can look ready
          <span
            style={{
              display: 'block',
              color: isStuck ? '#ff7c72' : TOKENS.inkSecondary,
              marginTop: 10,
              opacity: fade(f, 56, 98),
            }}
          >
            while work behind it is stuck.
          </span>
        </div>
      </div>

      {/* Red signal pulse line sweeping across on "stuck." */}
      {isStuck && (
        <div
          style={{
            position: 'absolute',
            top: 472,
            left: 0,
            width: signalLineW,
            height: 2,
            background:
              'linear-gradient(90deg, rgba(201,55,44,0) 0%, #c9372c 45%, #ff8f85 100%)',
            opacity: interpolate(f, [99, 130, 340, 370], [0.95, 0.75, 0.65, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />
      )}

      {/* Downstream impact triad for sentence 2 ("testing, coordination, and everything next") */}
      {f >= 170 && (
        <div
          style={{
            position: 'absolute',
            top: 250,
            left: 120,
            right: 120,
            opacity: cardIn,
            transform: `translateY(${slideUp(f, 175, 210)}px)`,
          }}
        >
          <div
            style={{
              fontFamily: TOKENS.fontMono,
              fontSize: 14,
              letterSpacing: '0.12em',
              color: '#ff8f85',
              marginBottom: 18,
            }}
          >
            ONE UNRESOLVED DEPENDENCY HOLDS UP
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            {[
              { code: 'STAGE A', title: 'Verification & Testing', at: 215 },
              { code: 'STAGE B', title: 'Cross-Team Coordination', at: 248 },
              { code: 'STAGE C', title: 'Downstream Release Work', at: 280 },
            ].map((item) => (
              <div
                key={item.code}
                style={{
                  opacity: fade(f, item.at, item.at + 22),
                  transform: `translateY(${slideUp(f, item.at, item.at + 22, 12)}px)`,
                  padding: '28px 26px',
                  borderRadius: 10,
                  backgroundColor: TOKENS.bgSurface,
                  border: '1px solid rgba(201, 55, 44, 0.36)',
                }}
              >
                <div
                  style={{
                    fontFamily: TOKENS.fontMono,
                    fontSize: 12,
                    color: '#ff8f85',
                    letterSpacing: '0.09em',
                    marginBottom: 10,
                  }}
                >
                  {item.code}
                </div>
                <div
                  style={{
                    fontFamily: TOKENS.fontSans,
                    fontSize: 25,
                    fontWeight: 600,
                    color: TOKENS.inkPrimary,
                  }}
                >
                  {item.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// PART 2 (759 frames = 25.30s) — Triggers: KAN-5 (100), blocks->KAN-4 (296/303), blocks->KAN-6 (445/451)
export const Scene02Problem: React.FC = () => {
  const f = useCurrentFrame();
  const kan5On = fade(f, 82, 108);
  const edge1Draw = fade(f, 290, 322);
  const kan4On = fade(f, 300, 328);
  const edge2Draw = fade(f, 440, 472);
  const kan6On = fade(f, 448, 476);
  const centerTag = fade(f, 540, 575);

  const cards = [
    {
      key: 'KAN-5',
      title: 'Prepare deployment configuration',
      status: 'To Do',
      priority: 'High Priority',
      owner: 'Unassigned',
      accent: TOKENS.caution,
      badge: 'UPSTREAM BLOCKER',
      alpha: kan5On,
      x: 130,
    },
    {
      key: 'KAN-4',
      title: 'ShipSignal Live Integration Test',
      status: 'To Do',
      priority: 'High Priority',
      owner: 'Engineer (Sanitized Replay)',
      accent: TOKENS.blocked,
      badge: 'BLOCKED TARGET',
      alpha: kan4On,
      x: 740,
    },
    {
      key: 'KAN-6',
      title: 'Release smoke testing',
      status: 'To Do',
      priority: 'Medium Priority',
      owner: 'Unassigned',
      accent: TOKENS.accentSoft,
      badge: 'HOP 2 · DOWNSTREAM',
      alpha: kan6On,
      x: 1350,
    },
  ];

  return (
    <AbsoluteFill>
      <FilmBackdrop />

      <div
        style={{
          position: 'absolute',
          top: 84,
          left: 130,
          right: 130,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          opacity: fade(f, 6, 30),
        }}
      >
        <div>
          <div
            style={{
              fontFamily: TOKENS.fontMono,
              fontSize: 13,
              letterSpacing: '0.12em',
              color: TOKENS.accentSoft,
              marginBottom: 8,
            }}
          >
            02 / THE ACTUAL DEPENDENCY CHAIN
          </div>
          <div
            style={{
              fontFamily: TOKENS.fontSans,
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: TOKENS.inkPrimary,
            }}
          >
            Three tickets. Two blocking edges. One central bottleneck.
          </div>
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            color: TOKENS.inkMuted,
          }}
        >
          VERIFIED REPLAY FIXTURE GRAPH
        </div>
      </div>

      {/* Vector connectors drawn at word trigger frames */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* Edge 1: KAN-5 -> KAN-4 */}
        <line
          x1={570}
          y1={430}
          x2={570 + 170 * edge1Draw}
          y2={430}
          stroke={TOKENS.blocked}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        {edge1Draw > 0.75 && (
          <g opacity={edge1Draw}>
            <polygon points="736,430 720,421 720,439" fill={TOKENS.blocked} />
            <rect
              x={608}
              y={390}
              width={94}
              height={26}
              rx={5}
              fill="#261317"
              stroke="rgba(201,55,44,0.65)"
            />
            <text
              x={655}
              y={408}
              textAnchor="middle"
              fill="#ff8f85"
              fontSize={12}
              fontFamily={TOKENS.fontMono}
              fontWeight={700}
            >
              BLOCKS
            </text>
          </g>
        )}

        {/* Edge 2: KAN-4 -> KAN-6 */}
        <line
          x1={1180}
          y1={430}
          x2={1180 + 170 * edge2Draw}
          y2={430}
          stroke={TOKENS.blocked}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        {edge2Draw > 0.75 && (
          <g opacity={edge2Draw}>
            <polygon points="1346,430 1330,421 1330,439" fill={TOKENS.blocked} />
            <rect
              x={1218}
              y={390}
              width={94}
              height={26}
              rx={5}
              fill="#261317"
              stroke="rgba(201,55,44,0.65)"
            />
            <text
              x={1265}
              y={408}
              textAnchor="middle"
              fill="#ff8f85"
              fontSize={12}
              fontFamily={TOKENS.fontMono}
              fontWeight={700}
            >
              BLOCKS
            </text>
          </g>
        )}
      </svg>

      {/* Nodes */}
      {cards.map((c) => (
        <div
          key={c.key}
          style={{
            position: 'absolute',
            top: 295,
            left: c.x,
            width: 440,
            minHeight: 270,
            padding: '26px 26px',
            borderRadius: 12,
            backgroundColor: TOKENS.bgSurface,
            border: `1.5px solid ${c.alpha > 0.2 ? c.accent : TOKENS.borderSubtle}`,
            boxShadow:
              c.alpha > 0.2 ? '0 18px 42px rgba(0, 0, 0, 0.45)' : 'none',
            opacity: 0.14 + 0.86 * c.alpha,
            transform: `translateY(${(1 - c.alpha) * 14}px)`,
            fontFamily: TOKENS.fontSans,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <span
              style={{
                fontFamily: TOKENS.fontMono,
                fontSize: 18,
                fontWeight: 700,
                color: TOKENS.inkPrimary,
              }}
            >
              {c.key}
            </span>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                backgroundColor: 'rgba(255,255,255,0.06)',
                fontFamily: TOKENS.fontMono,
                fontSize: 11,
                fontWeight: 600,
                color: c.accent,
                letterSpacing: '0.06em',
              }}
            >
              {c.badge}
            </span>
          </div>

          <div
            style={{
              fontSize: 23,
              fontWeight: 600,
              lineHeight: 1.3,
              color: TOKENS.inkPrimary,
              marginBottom: 22,
            }}
          >
            {c.title}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              borderTop: `1px solid ${TOKENS.borderSubtle}`,
              paddingTop: 14,
              fontFamily: TOKENS.fontMono,
              fontSize: 13,
              color: TOKENS.inkSecondary,
            }}
          >
            <div>
              STATUS: <span style={{ color: TOKENS.inkPrimary }}>{c.status}</span> ·{' '}
              <span style={{ color: c.accent }}>{c.priority}</span>
            </div>
            <div>
              OWNER:{' '}
              <span style={{ color: c.owner === 'Unassigned' ? '#ff9f6e' : TOKENS.inkPrimary }}>
                {c.owner}
              </span>
            </div>
          </div>
        </div>
      ))}

      {/* Central callout under KAN-5 */}
      <div
        style={{
          position: 'absolute',
          top: 635,
          left: 130,
          opacity: centerTag,
          padding: '12px 20px',
          borderRadius: 8,
          backgroundColor: 'rgba(226, 135, 67, 0.13)',
          border: '1px solid rgba(226, 135, 67, 0.45)',
          fontFamily: TOKENS.fontMono,
          fontSize: 15,
          color: '#ffc085',
        }}
      >
        UPSTREAM ROOT: KAN-5 (UNASSIGNED) DIRECTLY + INDIRECTLY EXPOSES KAN-4 &amp; KAN-6
      </div>
    </AbsoluteFill>
  );
};

// PART 3 (356 frames = 11.87s) — Trigger: "ownership" @ local 241, 3D convergence -> Reveal
export const Scene03Why: React.FC = () => {
  const f = useCurrentFrame();
  const gapPx = fade(f, 18, 120) * 56;
  const siloFadeOut = interpolate(f, [155, 195], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const aiDisruptOpacity = interpolate(f, [130, 165, 255, 285], [0, 0.36, 0.36, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const threeDAlpha = interpolate(f, [175, 215, 340, 356], [0, 0.9, 0.9, 0.45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <FilmBackdrop />

      {f >= 120 && f <= 295 && (
        <AbsoluteFill style={{ opacity: aiDisruptOpacity }}>
          <OffthreadVideo
            src={staticFile('ai/ai_02_dependency_disruption.mp4')}
            playbackRate={0.75}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      )}

      {f >= 170 && (
        <Network3D
          mode="disrupt-converge"
          startOrderFrame={200}
          endOrderFrame={352}
          opacity={threeDAlpha}
        />
      )}

      {/* Top headline */}
      <div
        style={{
          position: 'absolute',
          top: 88,
          left: 130,
          right: 130,
          opacity: fade(f, 6, 26),
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            letterSpacing: '0.12em',
            color: '#ff9f6e',
            marginBottom: 8,
          }}
        >
          03 / WHY SILOED TICKETS FAIL TEAMS
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontSize: 40,
            fontWeight: 700,
            color: TOKENS.inkPrimary,
          }}
        >
          Isolated issues hide shared blockers and missing ownership.
        </div>
      </div>

      {/* Three drifting siloed ticket strips */}
      {siloFadeOut > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 320,
            left: 150,
            right: 150,
            display: 'flex',
            justifyContent: 'center',
            gap: 28 + gapPx,
            opacity: siloFadeOut,
          }}
        >
          {[
            { k: 'KAN-5', s: 'Owner: Unassigned', note: 'Who owns deployment config?' },
            { k: 'KAN-4', s: 'Integration blocked', note: 'Buried link inside issue detail' },
            { k: 'KAN-6', s: 'Smoke test waiting', note: 'No upstream visibility' },
          ].map((t) => (
            <div
              key={t.k}
              style={{
                width: 410,
                padding: '28px 26px',
                borderRadius: 10,
                backgroundColor: 'rgba(23, 31, 43, 0.92)',
                border: '1px dashed rgba(179, 185, 196, 0.28)',
              }}
            >
              <div
                style={{
                  fontFamily: TOKENS.fontMono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: TOKENS.inkPrimary,
                  marginBottom: 8,
                }}
              >
                {t.k}
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 20,
                  color: '#ff9f6e',
                  marginBottom: 10,
                }}
              >
                {t.s}
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 16,
                  color: TOKENS.inkMuted,
                }}
              >
                {t.note}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Focused ownership-gap badge synchronized with "ownership" @ frame 241 */}
      {f >= 210 && (
        <div
          style={{
            position: 'absolute',
            top: 660,
            left: 130,
            right: 130,
            display: 'flex',
            justifyContent: 'center',
            opacity: fade(f, 224, 252),
          }}
        >
          <div
            style={{
              padding: '14px 28px',
              borderRadius: 9,
              backgroundColor: 'rgba(13, 18, 26, 0.92)',
              border: '1px solid rgba(56, 139, 255, 0.40)',
              fontFamily: TOKENS.fontMono,
              fontSize: 16,
              color: TOKENS.inkPrimary,
              letterSpacing: '0.04em',
            }}
          >
            MANUAL TRIAGE → OWNERSHIP GAPS · UNSEEN BLAST RADIUS
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// PART 4 (429 frames = 14.30s) — Trigger: "ShipSignal" @ local frame 27
export const Scene04Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const shiftUp = interpolate(f, [130, 180], [0, -148], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: TOKENS.easeEditorial,
  });

  const pillars = [
    {
      num: '01',
      title: 'Detect Risk',
      desc: 'Deterministic signal evaluation across blockers, ownership, and staleness.',
      at: 185,
    },
    {
      num: '02',
      title: 'Trace Dependencies',
      desc: 'Bounded traversal over real PARENT and BLOCKS / BLOCKED_BY links.',
      at: 235,
    },
    {
      num: '03',
      title: 'Choose Next Step',
      desc: 'Ranked, read-only recovery actions plus 5-day exposure simulation.',
      at: 285,
    },
  ];

  return (
    <AbsoluteFill>
      <FilmBackdrop />

      <div
        style={{
          position: 'absolute',
          top: 295 + shiftUp,
          left: 160,
          right: 160,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: fade(f, 12, 34),
        }}
      >
        <ShipSignalLogo size={76} showWordmark />
        <div
          style={{
            marginTop: 22,
            height: 2,
            width: fade(f, 34, 80) * 320,
            backgroundColor: TOKENS.accentSoft,
          }}
        />
        <div
          style={{
            marginTop: 24,
            fontFamily: TOKENS.fontMono,
            fontSize: 16,
            letterSpacing: '0.16em',
            color: TOKENS.accentSoft,
            opacity: fade(f, 52, 85),
          }}
        >
          ENGINEERING RISK COMMAND CENTER FOR JIRA
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: TOKENS.fontSans,
            fontSize: 34,
            fontWeight: 500,
            color: TOKENS.inkSecondary,
            opacity: fade(f, 75, 110),
          }}
        >
          Know what will break before your release does.
        </div>
      </div>

      {/* Three capability pillars entering on beat */}
      {f >= 200 && (
        <div
          style={{
            position: 'absolute',
            top: 445,
            left: 130,
            right: 130,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 28,
          }}
        >
          {pillars.map((p) => (
            <div
              key={p.num}
              style={{
                opacity: fade(f, p.at, p.at + 24),
                transform: `translateY(${slideUp(f, p.at, p.at + 24, 18)}px)`,
                padding: '30px 28px',
                borderRadius: 12,
                backgroundColor: TOKENS.bgSurface,
                border: '1px solid rgba(56, 139, 255, 0.25)',
              }}
            >
              <div
                style={{
                  fontFamily: TOKENS.fontMono,
                  fontSize: 13,
                  color: TOKENS.accentSoft,
                  marginBottom: 10,
                }}
              >
                {p.num}
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 26,
                  fontWeight: 700,
                  color: TOKENS.inkPrimary,
                  marginBottom: 12,
                }}
              >
                {p.title}
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontSans,
                  fontSize: 18,
                  lineHeight: 1.48,
                  color: TOKENS.inkSecondary,
                }}
              >
                {p.desc}
              </div>
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

// PART 5 (626 frames = 20.87s) — Architecture matches actual ShipSignal modules (src/shared/intelligence, LiveAdapter)
export const Scene05HowItWorks: React.FC = () => {
  const f = useCurrentFrame();

  const stages = [
    {
      step: '01',
      title: 'Read Atlassian Context',
      sub: 'LiveAdapter · Teamwork Graph + Jira Read REST + Replay / Mock',
      at: 28,
      accent: TOKENS.accentSoft,
    },
    {
      step: '02',
      title: 'Normalize Graph',
      sub: 'PARENT · CHILD · BLOCKS · BLOCKED_BY',
      at: 175,
      accent: TOKENS.accentSoft,
    },
    {
      step: '03',
      title: 'Evaluate Risk Rules',
      sub: 'Deterministic rules — zero black-box LLM scores',
      at: 292,
      accent: TOKENS.caution,
    },
    {
      step: '04',
      title: 'Trace + Prove',
      sub: 'Bounded blast radius + EvidenceReference provenance',
      at: 405,
      accent: '#7cc0ff',
    },
    {
      step: '05',
      title: 'Rank Recovery Plan',
      sub: 'Priority P1 / P2 · Read-only actions · Zero Jira writes',
      at: 505,
      accent: TOKENS.ready,
    },
  ];

  return (
    <AbsoluteFill>
      <FilmBackdrop />

      <div
        style={{
          position: 'absolute',
          top: 84,
          left: 120,
          right: 120,
          opacity: fade(f, 8, 28),
        }}
      >
        <div
          style={{
            fontFamily: TOKENS.fontMono,
            fontSize: 13,
            letterSpacing: '0.12em',
            color: TOKENS.accentSoft,
            marginBottom: 8,
          }}
        >
          05 / DETERMINISTIC PIPELINE ARCHITECTURE
        </div>
        <div
          style={{
            fontFamily: TOKENS.fontSans,
            fontSize: 38,
            fontWeight: 700,
            color: TOKENS.inkPrimary,
          }}
        >
          How ShipSignal turns raw Jira relationships into grounded decisions
        </div>
      </div>

      {/* 5-stage horizontal architecture pipeline */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          left: 96,
          right: 96,
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 18,
          alignItems: 'stretch',
        }}
      >
        {stages.map((s, idx) => {
          const alpha = fade(f, s.at, s.at + 28);
          const isCurrent = f >= s.at && (idx === stages.length - 1 || f < stages[idx + 1].at);
          return (
            <div
              key={s.step}
              style={{
                opacity: 0.16 + 0.84 * alpha,
                transform: `translateY(${(1 - alpha) * 14}px)`,
                padding: '24px 20px',
                borderRadius: 12,
                backgroundColor: isCurrent ? '#1b2535' : TOKENS.bgSurface,
                border: `1.5px solid ${isCurrent ? s.accent : TOKENS.borderSubtle}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 270,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: TOKENS.fontMono,
                    fontSize: 12,
                    fontWeight: 700,
                    color: s.accent,
                    marginBottom: 12,
                  }}
                >
                  STAGE {s.step}
                </div>
                <div
                  style={{
                    fontFamily: TOKENS.fontSans,
                    fontSize: 22,
                    fontWeight: 700,
                    lineHeight: 1.25,
                    color: TOKENS.inkPrimary,
                    marginBottom: 14,
                  }}
                >
                  {s.title}
                </div>
              </div>
              <div
                style={{
                  fontFamily: TOKENS.fontMono,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: TOKENS.inkSecondary,
                  borderTop: `1px solid ${TOKENS.borderSubtle}`,
                  paddingTop: 12,
                }}
              >
                {s.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom architectural provenance bar */}
      <div
        style={{
          position: 'absolute',
          top: 660,
          left: 96,
          right: 96,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 24px',
          borderRadius: 10,
          backgroundColor: 'rgba(23, 31, 43, 0.85)',
          border: `1px solid ${TOKENS.borderSubtle}`,
          opacity: fade(f, 80, 120),
          fontFamily: TOKENS.fontMono,
          fontSize: 14,
          color: TOKENS.inkSecondary,
        }}
      >
        <span>ATLASSIAN FORGE · NODEJS 24.X · ZOD VALIDATED SCHEMAS</span>
        <span style={{ color: '#6be0ad' }}>ASUSER() READ-ONLY · ROVO + MCP ENABLED</span>
      </div>
    </AbsoluteFill>
  );
};
