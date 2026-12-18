// AUTO-GENERATED FROM video-production/audio/narration_alignment.json — DO NOT HAND-EDIT TIMINGS
import type { Caption } from '@remotion/captions';

export const FILM_FPS = 30;
export const FILM_TOTAL_FRAMES = 5400;
export const FILM_DURATION_SEC = 180.0;

export const SECTIONS = {
  "part01_hook": {
    "id": "part01_hook",
    "startSec": 0.0,
    "endSec": 12.333,
    "startFrame": 0,
    "endFrame": 370,
    "durationFrames": 370,
    "spokenStartSec": 0.6,
    "spokenEndSec": 11.536,
    "wpm": 153.6,
    "displayText": "A release can look ready while the work behind it is quietly stuck. One unresolved dependency can hold up testing, coordination, and everything that needs to happen next."
  },
  "part02_problem": {
    "id": "part02_problem",
    "startSec": 12.333,
    "endSec": 37.633,
    "startFrame": 370,
    "endFrame": 1129,
    "durationFrames": 759,
    "spokenStartSec": 14.2,
    "spokenEndSec": 36.913,
    "wpm": 124.2,
    "displayText": "Here is the chain. KAN-5, Prepare deployment configuration, is high priority, still To Do, and unassigned. It blocks KAN-4, ShipSignal Live Integration Test. KAN-4 then blocks KAN-6, Release smoke testing. Three work items, connected by two blocking relationships \u2014 and one upstream task sits at the center."
  },
  "part03_why": {
    "id": "part03_why",
    "startSec": 37.633,
    "endSec": 49.5,
    "startFrame": 1129,
    "endFrame": 1485,
    "durationFrames": 356,
    "spokenStartSec": 38.2,
    "spokenEndSec": 48.697,
    "wpm": 160.0,
    "displayText": "When each ticket is viewed alone, the wider impact is easy to miss. Teams must manually trace links, identify ownership gaps, and work out what else is waiting."
  },
  "part04_reveal": {
    "id": "part04_reveal",
    "startSec": 49.5,
    "endSec": 63.8,
    "startFrame": 1485,
    "endFrame": 1914,
    "durationFrames": 429,
    "spokenStartSec": 50.4,
    "spokenEndSec": 62.991,
    "wpm": 133.4,
    "displayText": "ShipSignal makes that investigation visible. It is an Engineering Risk Command Center for Jira, built to help teams detect risk, understand dependencies, and choose a practical next step."
  },
  "part05_how": {
    "id": "part05_how",
    "startSec": 63.8,
    "endSec": 84.667,
    "startFrame": 1914,
    "endFrame": 2540,
    "durationFrames": 626,
    "spokenStartSec": 64.6,
    "spokenEndSec": 83.877,
    "wpm": 112.0,
    "displayText": "ShipSignal brings together available Jira issue and relationship data, normalizes it into a dependency graph, and evaluates explicit risk rules. It traces downstream exposure, keeps evidence and source provenance visible, and generates ranked, read-only recovery recommendations."
  },
  "part06_detect": {
    "id": "part06_detect",
    "startSec": 84.667,
    "endSec": 99.633,
    "startFrame": 2540,
    "endFrame": 2989,
    "durationFrames": 449,
    "spokenStartSec": 85.4,
    "spokenEndSec": 98.917,
    "wpm": 146.5,
    "displayText": "Now let's see it in the product. First, check the data source shown on screen. This walkthrough uses recorded Replay data, clearly labeled on screen. Then open KAN-4 and inspect its risk assessment."
  },
  "part07_trace": {
    "id": "part07_trace",
    "startSec": 99.633,
    "endSec": 117.567,
    "startFrame": 2989,
    "endFrame": 3527,
    "durationFrames": 538,
    "spokenStartSec": 100.2,
    "spokenEndSec": 116.807,
    "wpm": 130.1,
    "displayText": "Select the upstream blocker. KAN-5 is still To Do, High priority, and unassigned. Follow its Blocks link into KAN-4, then follow the next edge to KAN-6. The chain is now visible, not buried across separate tickets."
  },
  "part08_explain": {
    "id": "part08_explain",
    "startSec": 117.567,
    "endSec": 131.233,
    "startFrame": 3527,
    "endFrame": 3937,
    "durationFrames": 410,
    "spokenStartSec": 118.2,
    "spokenEndSec": 130.446,
    "wpm": 161.7,
    "displayText": "Open Risk and Evidence. Here, the assessment is not just a red label. You can inspect the rules that fired, the linked records behind them, and the missing context that still needs attention."
  },
  "part09_recover": {
    "id": "part09_recover",
    "startSec": 131.233,
    "endSec": 149.467,
    "startFrame": 3937,
    "endFrame": 4484,
    "durationFrames": 547,
    "spokenStartSec": 132.0,
    "spokenEndSec": 148.674,
    "wpm": 122.3,
    "displayText": "Next, Recovery turns the analysis into four ranked actions: resolve the central blocker, assign ownership, recheck downstream work, and confirm the missing dependency context. The plan is read-only. ShipSignal does not change Jira issues."
  },
  "part10_simulate": {
    "id": "part10_simulate",
    "startSec": 149.467,
    "endSec": 167.1,
    "startFrame": 4484,
    "endFrame": 5013,
    "durationFrames": 529,
    "spokenStartSec": 150.2,
    "spokenEndSec": 166.295,
    "wpm": 126.7,
    "displayText": "Finally, run the five-day exposure simulation for KAN-5. The baseline shows two exposed items; the hypothetical shows two as well. KAN-4 is one hop away and KAN-6 is two. No release date is invented."
  },
  "part11_conclusion": {
    "id": "part11_conclusion",
    "startSec": 167.1,
    "endSec": 180.0,
    "startFrame": 5013,
    "endFrame": 5400,
    "durationFrames": 387,
    "spokenStartSec": 167.8,
    "spokenEndSec": 178.641,
    "wpm": 127.3,
    "displayText": "ShipSignal turns scattered signals into a clearer path: detect, trace, simulate, recommend, and explain. See the risk before it becomes your release surprise."
  }
} as const;

export const WORD_TIMINGS = [
  {
    "sectionId": "part01_hook",
    "word": "A",
    "startMs": 600,
    "endMs": 660,
    "startFrame": 18,
    "endFrame": 20
  },
  {
    "sectionId": "part01_hook",
    "word": "release",
    "startMs": 640,
    "endMs": 920,
    "startFrame": 19,
    "endFrame": 28
  },
  {
    "sectionId": "part01_hook",
    "word": "can",
    "startMs": 920,
    "endMs": 1180,
    "startFrame": 28,
    "endFrame": 35
  },
  {
    "sectionId": "part01_hook",
    "word": "look",
    "startMs": 1180,
    "endMs": 1400,
    "startFrame": 35,
    "endFrame": 42
  },
  {
    "sectionId": "part01_hook",
    "word": "ready",
    "startMs": 1400,
    "endMs": 1600,
    "startFrame": 42,
    "endFrame": 48
  },
  {
    "sectionId": "part01_hook",
    "word": "while",
    "startMs": 1600,
    "endMs": 1960,
    "startFrame": 48,
    "endFrame": 59
  },
  {
    "sectionId": "part01_hook",
    "word": "the",
    "startMs": 1960,
    "endMs": 2080,
    "startFrame": 59,
    "endFrame": 62
  },
  {
    "sectionId": "part01_hook",
    "word": "work",
    "startMs": 2080,
    "endMs": 2280,
    "startFrame": 62,
    "endFrame": 68
  },
  {
    "sectionId": "part01_hook",
    "word": "behind",
    "startMs": 2280,
    "endMs": 2720,
    "startFrame": 68,
    "endFrame": 82
  },
  {
    "sectionId": "part01_hook",
    "word": "it",
    "startMs": 2720,
    "endMs": 2880,
    "startFrame": 82,
    "endFrame": 86
  },
  {
    "sectionId": "part01_hook",
    "word": "is",
    "startMs": 2880,
    "endMs": 3000,
    "startFrame": 86,
    "endFrame": 90
  },
  {
    "sectionId": "part01_hook",
    "word": "quietly",
    "startMs": 3000,
    "endMs": 3300,
    "startFrame": 90,
    "endFrame": 99
  },
  {
    "sectionId": "part01_hook",
    "word": "stuck.",
    "startMs": 3300,
    "endMs": 3920,
    "startFrame": 99,
    "endFrame": 118
  },
  {
    "sectionId": "part01_hook",
    "word": "One",
    "startMs": 4820,
    "endMs": 4880,
    "startFrame": 145,
    "endFrame": 146
  },
  {
    "sectionId": "part01_hook",
    "word": "unresolved",
    "startMs": 4860,
    "endMs": 5380,
    "startFrame": 146,
    "endFrame": 161
  },
  {
    "sectionId": "part01_hook",
    "word": "dependency",
    "startMs": 5380,
    "endMs": 6160,
    "startFrame": 161,
    "endFrame": 185
  },
  {
    "sectionId": "part01_hook",
    "word": "can",
    "startMs": 6160,
    "endMs": 6680,
    "startFrame": 185,
    "endFrame": 200
  },
  {
    "sectionId": "part01_hook",
    "word": "hold",
    "startMs": 6680,
    "endMs": 6960,
    "startFrame": 200,
    "endFrame": 209
  },
  {
    "sectionId": "part01_hook",
    "word": "up",
    "startMs": 6960,
    "endMs": 7180,
    "startFrame": 209,
    "endFrame": 215
  },
  {
    "sectionId": "part01_hook",
    "word": "testing,",
    "startMs": 7180,
    "endMs": 7500,
    "startFrame": 215,
    "endFrame": 225
  },
  {
    "sectionId": "part01_hook",
    "word": "coordination,",
    "startMs": 8060,
    "endMs": 8420,
    "startFrame": 242,
    "endFrame": 253
  },
  {
    "sectionId": "part01_hook",
    "word": "and",
    "startMs": 9440,
    "endMs": 9540,
    "startFrame": 283,
    "endFrame": 286
  },
  {
    "sectionId": "part01_hook",
    "word": "everything",
    "startMs": 9540,
    "endMs": 9860,
    "startFrame": 286,
    "endFrame": 296
  },
  {
    "sectionId": "part01_hook",
    "word": "that",
    "startMs": 9860,
    "endMs": 10240,
    "startFrame": 296,
    "endFrame": 307
  },
  {
    "sectionId": "part01_hook",
    "word": "needs",
    "startMs": 10240,
    "endMs": 10460,
    "startFrame": 307,
    "endFrame": 314
  },
  {
    "sectionId": "part01_hook",
    "word": "to",
    "startMs": 10460,
    "endMs": 10740,
    "startFrame": 314,
    "endFrame": 322
  },
  {
    "sectionId": "part01_hook",
    "word": "happen",
    "startMs": 10740,
    "endMs": 11000,
    "startFrame": 322,
    "endFrame": 330
  },
  {
    "sectionId": "part01_hook",
    "word": "next.",
    "startMs": 11000,
    "endMs": 11240,
    "startFrame": 330,
    "endFrame": 337
  },
  {
    "sectionId": "part02_problem",
    "word": "Here",
    "startMs": 14200,
    "endMs": 14300,
    "startFrame": 426,
    "endFrame": 429
  },
  {
    "sectionId": "part02_problem",
    "word": "is",
    "startMs": 14300,
    "endMs": 14440,
    "startFrame": 429,
    "endFrame": 433
  },
  {
    "sectionId": "part02_problem",
    "word": "the",
    "startMs": 14440,
    "endMs": 14560,
    "startFrame": 433,
    "endFrame": 437
  },
  {
    "sectionId": "part02_problem",
    "word": "chain.",
    "startMs": 14560,
    "endMs": 14920,
    "startFrame": 437,
    "endFrame": 448
  },
  {
    "sectionId": "part02_problem",
    "word": "KAN-5,",
    "startMs": 15660,
    "endMs": 16668,
    "startFrame": 470,
    "endFrame": 500
  },
  {
    "sectionId": "part02_problem",
    "word": "Prepare",
    "startMs": 16668,
    "endMs": 16920,
    "startFrame": 500,
    "endFrame": 508
  },
  {
    "sectionId": "part02_problem",
    "word": "deployment",
    "startMs": 16920,
    "endMs": 17380,
    "startFrame": 508,
    "endFrame": 521
  },
  {
    "sectionId": "part02_problem",
    "word": "configuration,",
    "startMs": 17380,
    "endMs": 17860,
    "startFrame": 521,
    "endFrame": 536
  },
  {
    "sectionId": "part02_problem",
    "word": "is",
    "startMs": 18580,
    "endMs": 18660,
    "startFrame": 557,
    "endFrame": 560
  },
  {
    "sectionId": "part02_problem",
    "word": "high",
    "startMs": 18660,
    "endMs": 18920,
    "startFrame": 560,
    "endFrame": 568
  },
  {
    "sectionId": "part02_problem",
    "word": "priority,",
    "startMs": 18920,
    "endMs": 19540,
    "startFrame": 568,
    "endFrame": 586
  },
  {
    "sectionId": "part02_problem",
    "word": "still",
    "startMs": 19540,
    "endMs": 20140,
    "startFrame": 586,
    "endFrame": 604
  },
  {
    "sectionId": "part02_problem",
    "word": "To",
    "startMs": 20140,
    "endMs": 20380,
    "startFrame": 604,
    "endFrame": 611
  },
  {
    "sectionId": "part02_problem",
    "word": "Do,",
    "startMs": 20380,
    "endMs": 20580,
    "startFrame": 611,
    "endFrame": 617
  },
  {
    "sectionId": "part02_problem",
    "word": "and",
    "startMs": 20580,
    "endMs": 20840,
    "startFrame": 617,
    "endFrame": 625
  },
  {
    "sectionId": "part02_problem",
    "word": "unassigned.",
    "startMs": 20840,
    "endMs": 21460,
    "startFrame": 625,
    "endFrame": 644
  },
  {
    "sectionId": "part02_problem",
    "word": "It",
    "startMs": 22180,
    "endMs": 22240,
    "startFrame": 665,
    "endFrame": 667
  },
  {
    "sectionId": "part02_problem",
    "word": "blocks",
    "startMs": 22200,
    "endMs": 22420,
    "startFrame": 666,
    "endFrame": 673
  },
  {
    "sectionId": "part02_problem",
    "word": "KAN-4,",
    "startMs": 22420,
    "endMs": 23940,
    "startFrame": 673,
    "endFrame": 718
  },
  {
    "sectionId": "part02_problem",
    "word": "ShipSignal",
    "startMs": 23940,
    "endMs": 24320,
    "startFrame": 718,
    "endFrame": 730
  },
  {
    "sectionId": "part02_problem",
    "word": "Live",
    "startMs": 24320,
    "endMs": 24540,
    "startFrame": 730,
    "endFrame": 736
  },
  {
    "sectionId": "part02_problem",
    "word": "Integration",
    "startMs": 24540,
    "endMs": 24900,
    "startFrame": 736,
    "endFrame": 747
  },
  {
    "sectionId": "part02_problem",
    "word": "Test.",
    "startMs": 24900,
    "endMs": 25440,
    "startFrame": 747,
    "endFrame": 763
  },
  {
    "sectionId": "part02_problem",
    "word": "KAN-4",
    "startMs": 26300,
    "endMs": 26940,
    "startFrame": 789,
    "endFrame": 808
  },
  {
    "sectionId": "part02_problem",
    "word": "then",
    "startMs": 26940,
    "endMs": 27180,
    "startFrame": 808,
    "endFrame": 815
  },
  {
    "sectionId": "part02_problem",
    "word": "blocks",
    "startMs": 27180,
    "endMs": 27380,
    "startFrame": 815,
    "endFrame": 821
  },
  {
    "sectionId": "part02_problem",
    "word": "KAN-6,",
    "startMs": 27380,
    "endMs": 28560,
    "startFrame": 821,
    "endFrame": 857
  },
  {
    "sectionId": "part02_problem",
    "word": "Release",
    "startMs": 28940,
    "endMs": 29320,
    "startFrame": 868,
    "endFrame": 880
  },
  {
    "sectionId": "part02_problem",
    "word": "smoke",
    "startMs": 29320,
    "endMs": 29700,
    "startFrame": 880,
    "endFrame": 891
  },
  {
    "sectionId": "part02_problem",
    "word": "testing.",
    "startMs": 29700,
    "endMs": 30100,
    "startFrame": 891,
    "endFrame": 903
  },
  {
    "sectionId": "part02_problem",
    "word": "Three",
    "startMs": 31080,
    "endMs": 31140,
    "startFrame": 932,
    "endFrame": 934
  },
  {
    "sectionId": "part02_problem",
    "word": "work",
    "startMs": 31080,
    "endMs": 31340,
    "startFrame": 932,
    "endFrame": 940
  },
  {
    "sectionId": "part02_problem",
    "word": "items,",
    "startMs": 31340,
    "endMs": 31660,
    "startFrame": 940,
    "endFrame": 950
  },
  {
    "sectionId": "part02_problem",
    "word": "connected",
    "startMs": 31660,
    "endMs": 32260,
    "startFrame": 950,
    "endFrame": 968
  },
  {
    "sectionId": "part02_problem",
    "word": "by",
    "startMs": 32260,
    "endMs": 32640,
    "startFrame": 968,
    "endFrame": 979
  },
  {
    "sectionId": "part02_problem",
    "word": "two",
    "startMs": 32640,
    "endMs": 32900,
    "startFrame": 979,
    "endFrame": 987
  },
  {
    "sectionId": "part02_problem",
    "word": "blocking",
    "startMs": 32900,
    "endMs": 33220,
    "startFrame": 987,
    "endFrame": 997
  },
  {
    "sectionId": "part02_problem",
    "word": "relationships",
    "startMs": 33220,
    "endMs": 34000,
    "startFrame": 997,
    "endFrame": 1020
  },
  {
    "sectionId": "part02_problem",
    "word": "and",
    "startMs": 34370,
    "endMs": 34740,
    "startFrame": 1031,
    "endFrame": 1042
  },
  {
    "sectionId": "part02_problem",
    "word": "one",
    "startMs": 34740,
    "endMs": 34960,
    "startFrame": 1042,
    "endFrame": 1049
  },
  {
    "sectionId": "part02_problem",
    "word": "upstream",
    "startMs": 34960,
    "endMs": 35200,
    "startFrame": 1049,
    "endFrame": 1056
  },
  {
    "sectionId": "part02_problem",
    "word": "task",
    "startMs": 35200,
    "endMs": 35840,
    "startFrame": 1056,
    "endFrame": 1075
  },
  {
    "sectionId": "part02_problem",
    "word": "sits",
    "startMs": 35840,
    "endMs": 36220,
    "startFrame": 1075,
    "endFrame": 1087
  },
  {
    "sectionId": "part02_problem",
    "word": "at",
    "startMs": 36220,
    "endMs": 36400,
    "startFrame": 1087,
    "endFrame": 1092
  },
  {
    "sectionId": "part02_problem",
    "word": "the",
    "startMs": 36400,
    "endMs": 36480,
    "startFrame": 1092,
    "endFrame": 1094
  },
  {
    "sectionId": "part02_problem",
    "word": "center.",
    "startMs": 36480,
    "endMs": 36700,
    "startFrame": 1094,
    "endFrame": 1101
  },
  {
    "sectionId": "part03_why",
    "word": "When",
    "startMs": 38200,
    "endMs": 38260,
    "startFrame": 1146,
    "endFrame": 1148
  },
  {
    "sectionId": "part03_why",
    "word": "each",
    "startMs": 38260,
    "endMs": 38460,
    "startFrame": 1148,
    "endFrame": 1154
  },
  {
    "sectionId": "part03_why",
    "word": "ticket",
    "startMs": 38460,
    "endMs": 38780,
    "startFrame": 1154,
    "endFrame": 1163
  },
  {
    "sectionId": "part03_why",
    "word": "is",
    "startMs": 38780,
    "endMs": 39100,
    "startFrame": 1163,
    "endFrame": 1173
  },
  {
    "sectionId": "part03_why",
    "word": "viewed",
    "startMs": 39100,
    "endMs": 39300,
    "startFrame": 1173,
    "endFrame": 1179
  },
  {
    "sectionId": "part03_why",
    "word": "alone,",
    "startMs": 39300,
    "endMs": 39760,
    "startFrame": 1179,
    "endFrame": 1193
  },
  {
    "sectionId": "part03_why",
    "word": "the",
    "startMs": 40320,
    "endMs": 40400,
    "startFrame": 1210,
    "endFrame": 1212
  },
  {
    "sectionId": "part03_why",
    "word": "wider",
    "startMs": 40400,
    "endMs": 40620,
    "startFrame": 1212,
    "endFrame": 1219
  },
  {
    "sectionId": "part03_why",
    "word": "impact",
    "startMs": 40620,
    "endMs": 41120,
    "startFrame": 1219,
    "endFrame": 1234
  },
  {
    "sectionId": "part03_why",
    "word": "is",
    "startMs": 41120,
    "endMs": 41480,
    "startFrame": 1234,
    "endFrame": 1244
  },
  {
    "sectionId": "part03_why",
    "word": "easy",
    "startMs": 41480,
    "endMs": 41720,
    "startFrame": 1244,
    "endFrame": 1252
  },
  {
    "sectionId": "part03_why",
    "word": "to",
    "startMs": 41720,
    "endMs": 42040,
    "startFrame": 1252,
    "endFrame": 1261
  },
  {
    "sectionId": "part03_why",
    "word": "miss.",
    "startMs": 42040,
    "endMs": 42240,
    "startFrame": 1261,
    "endFrame": 1267
  },
  {
    "sectionId": "part03_why",
    "word": "Teams",
    "startMs": 43360,
    "endMs": 43420,
    "startFrame": 1301,
    "endFrame": 1303
  },
  {
    "sectionId": "part03_why",
    "word": "must",
    "startMs": 43360,
    "endMs": 43580,
    "startFrame": 1301,
    "endFrame": 1307
  },
  {
    "sectionId": "part03_why",
    "word": "manually",
    "startMs": 43580,
    "endMs": 43920,
    "startFrame": 1307,
    "endFrame": 1318
  },
  {
    "sectionId": "part03_why",
    "word": "trace",
    "startMs": 43920,
    "endMs": 44520,
    "startFrame": 1318,
    "endFrame": 1336
  },
  {
    "sectionId": "part03_why",
    "word": "links,",
    "startMs": 44520,
    "endMs": 44800,
    "startFrame": 1336,
    "endFrame": 1344
  },
  {
    "sectionId": "part03_why",
    "word": "identify",
    "startMs": 45260,
    "endMs": 45680,
    "startFrame": 1358,
    "endFrame": 1370
  },
  {
    "sectionId": "part03_why",
    "word": "ownership",
    "startMs": 45680,
    "endMs": 46260,
    "startFrame": 1370,
    "endFrame": 1388
  },
  {
    "sectionId": "part03_why",
    "word": "gaps,",
    "startMs": 46260,
    "endMs": 46720,
    "startFrame": 1388,
    "endFrame": 1402
  },
  {
    "sectionId": "part03_why",
    "word": "and",
    "startMs": 47120,
    "endMs": 47220,
    "startFrame": 1414,
    "endFrame": 1417
  },
  {
    "sectionId": "part03_why",
    "word": "work",
    "startMs": 47220,
    "endMs": 47420,
    "startFrame": 1417,
    "endFrame": 1423
  },
  {
    "sectionId": "part03_why",
    "word": "out",
    "startMs": 47420,
    "endMs": 47620,
    "startFrame": 1423,
    "endFrame": 1429
  },
  {
    "sectionId": "part03_why",
    "word": "what",
    "startMs": 47620,
    "endMs": 47880,
    "startFrame": 1429,
    "endFrame": 1436
  },
  {
    "sectionId": "part03_why",
    "word": "else",
    "startMs": 47880,
    "endMs": 48080,
    "startFrame": 1436,
    "endFrame": 1442
  },
  {
    "sectionId": "part03_why",
    "word": "is",
    "startMs": 48080,
    "endMs": 48260,
    "startFrame": 1442,
    "endFrame": 1448
  },
  {
    "sectionId": "part03_why",
    "word": "waiting.",
    "startMs": 48260,
    "endMs": 48460,
    "startFrame": 1448,
    "endFrame": 1454
  },
  {
    "sectionId": "part04_reveal",
    "word": "ShipSignal",
    "startMs": 50400,
    "endMs": 50880,
    "startFrame": 1512,
    "endFrame": 1526
  },
  {
    "sectionId": "part04_reveal",
    "word": "makes",
    "startMs": 50880,
    "endMs": 51260,
    "startFrame": 1526,
    "endFrame": 1538
  },
  {
    "sectionId": "part04_reveal",
    "word": "that",
    "startMs": 51260,
    "endMs": 51480,
    "startFrame": 1538,
    "endFrame": 1544
  },
  {
    "sectionId": "part04_reveal",
    "word": "investigation",
    "startMs": 51480,
    "endMs": 52140,
    "startFrame": 1544,
    "endFrame": 1564
  },
  {
    "sectionId": "part04_reveal",
    "word": "visible.",
    "startMs": 52140,
    "endMs": 52740,
    "startFrame": 1564,
    "endFrame": 1582
  },
  {
    "sectionId": "part04_reveal",
    "word": "It",
    "startMs": 53540,
    "endMs": 53600,
    "startFrame": 1606,
    "endFrame": 1608
  },
  {
    "sectionId": "part04_reveal",
    "word": "is",
    "startMs": 53600,
    "endMs": 53740,
    "startFrame": 1608,
    "endFrame": 1612
  },
  {
    "sectionId": "part04_reveal",
    "word": "an",
    "startMs": 53740,
    "endMs": 53860,
    "startFrame": 1612,
    "endFrame": 1616
  },
  {
    "sectionId": "part04_reveal",
    "word": "Engineering",
    "startMs": 53860,
    "endMs": 54280,
    "startFrame": 1616,
    "endFrame": 1628
  },
  {
    "sectionId": "part04_reveal",
    "word": "Risk",
    "startMs": 54280,
    "endMs": 54960,
    "startFrame": 1628,
    "endFrame": 1649
  },
  {
    "sectionId": "part04_reveal",
    "word": "Command",
    "startMs": 54960,
    "endMs": 55280,
    "startFrame": 1649,
    "endFrame": 1658
  },
  {
    "sectionId": "part04_reveal",
    "word": "Center",
    "startMs": 55280,
    "endMs": 55800,
    "startFrame": 1658,
    "endFrame": 1674
  },
  {
    "sectionId": "part04_reveal",
    "word": "for",
    "startMs": 55800,
    "endMs": 55980,
    "startFrame": 1674,
    "endFrame": 1679
  },
  {
    "sectionId": "part04_reveal",
    "word": "Jira,",
    "startMs": 55980,
    "endMs": 56460,
    "startFrame": 1679,
    "endFrame": 1694
  },
  {
    "sectionId": "part04_reveal",
    "word": "built",
    "startMs": 56820,
    "endMs": 57180,
    "startFrame": 1705,
    "endFrame": 1715
  },
  {
    "sectionId": "part04_reveal",
    "word": "to",
    "startMs": 57180,
    "endMs": 57360,
    "startFrame": 1715,
    "endFrame": 1721
  },
  {
    "sectionId": "part04_reveal",
    "word": "help",
    "startMs": 57360,
    "endMs": 57540,
    "startFrame": 1721,
    "endFrame": 1726
  },
  {
    "sectionId": "part04_reveal",
    "word": "teams",
    "startMs": 57540,
    "endMs": 57900,
    "startFrame": 1726,
    "endFrame": 1737
  },
  {
    "sectionId": "part04_reveal",
    "word": "detect",
    "startMs": 57900,
    "endMs": 58380,
    "startFrame": 1737,
    "endFrame": 1751
  },
  {
    "sectionId": "part04_reveal",
    "word": "risk,",
    "startMs": 58380,
    "endMs": 58920,
    "startFrame": 1751,
    "endFrame": 1768
  },
  {
    "sectionId": "part04_reveal",
    "word": "understand",
    "startMs": 59200,
    "endMs": 59640,
    "startFrame": 1776,
    "endFrame": 1789
  },
  {
    "sectionId": "part04_reveal",
    "word": "dependencies,",
    "startMs": 59640,
    "endMs": 60440,
    "startFrame": 1789,
    "endFrame": 1813
  },
  {
    "sectionId": "part04_reveal",
    "word": "and",
    "startMs": 61300,
    "endMs": 61360,
    "startFrame": 1839,
    "endFrame": 1841
  },
  {
    "sectionId": "part04_reveal",
    "word": "choose",
    "startMs": 61320,
    "endMs": 61540,
    "startFrame": 1840,
    "endFrame": 1846
  },
  {
    "sectionId": "part04_reveal",
    "word": "a",
    "startMs": 61540,
    "endMs": 61800,
    "startFrame": 1846,
    "endFrame": 1854
  },
  {
    "sectionId": "part04_reveal",
    "word": "practical",
    "startMs": 61800,
    "endMs": 62240,
    "startFrame": 1854,
    "endFrame": 1867
  },
  {
    "sectionId": "part04_reveal",
    "word": "next",
    "startMs": 62240,
    "endMs": 62540,
    "startFrame": 1867,
    "endFrame": 1876
  },
  {
    "sectionId": "part04_reveal",
    "word": "step.",
    "startMs": 62540,
    "endMs": 62920,
    "startFrame": 1876,
    "endFrame": 1888
  },
  {
    "sectionId": "part05_how",
    "word": "ShipSignal",
    "startMs": 64600,
    "endMs": 65060,
    "startFrame": 1938,
    "endFrame": 1952
  },
  {
    "sectionId": "part05_how",
    "word": "brings",
    "startMs": 65060,
    "endMs": 65440,
    "startFrame": 1952,
    "endFrame": 1963
  },
  {
    "sectionId": "part05_how",
    "word": "together",
    "startMs": 65440,
    "endMs": 65920,
    "startFrame": 1963,
    "endFrame": 1978
  },
  {
    "sectionId": "part05_how",
    "word": "available",
    "startMs": 65920,
    "endMs": 66360,
    "startFrame": 1978,
    "endFrame": 1991
  },
  {
    "sectionId": "part05_how",
    "word": "Jira",
    "startMs": 66360,
    "endMs": 66980,
    "startFrame": 1991,
    "endFrame": 2009
  },
  {
    "sectionId": "part05_how",
    "word": "issue",
    "startMs": 66980,
    "endMs": 67320,
    "startFrame": 2009,
    "endFrame": 2020
  },
  {
    "sectionId": "part05_how",
    "word": "and",
    "startMs": 67320,
    "endMs": 67580,
    "startFrame": 2020,
    "endFrame": 2027
  },
  {
    "sectionId": "part05_how",
    "word": "relationship",
    "startMs": 67580,
    "endMs": 68020,
    "startFrame": 2027,
    "endFrame": 2041
  },
  {
    "sectionId": "part05_how",
    "word": "data,",
    "startMs": 68020,
    "endMs": 68640,
    "startFrame": 2041,
    "endFrame": 2059
  },
  {
    "sectionId": "part05_how",
    "word": "normalizes",
    "startMs": 69440,
    "endMs": 70000,
    "startFrame": 2083,
    "endFrame": 2100
  },
  {
    "sectionId": "part05_how",
    "word": "it",
    "startMs": 70000,
    "endMs": 70240,
    "startFrame": 2100,
    "endFrame": 2107
  },
  {
    "sectionId": "part05_how",
    "word": "into",
    "startMs": 70240,
    "endMs": 70460,
    "startFrame": 2107,
    "endFrame": 2114
  },
  {
    "sectionId": "part05_how",
    "word": "a",
    "startMs": 70460,
    "endMs": 70580,
    "startFrame": 2114,
    "endFrame": 2117
  },
  {
    "sectionId": "part05_how",
    "word": "dependency",
    "startMs": 70580,
    "endMs": 70900,
    "startFrame": 2117,
    "endFrame": 2127
  },
  {
    "sectionId": "part05_how",
    "word": "graph,",
    "startMs": 70900,
    "endMs": 71480,
    "startFrame": 2127,
    "endFrame": 2144
  },
  {
    "sectionId": "part05_how",
    "word": "and",
    "startMs": 71760,
    "endMs": 72200,
    "startFrame": 2153,
    "endFrame": 2166
  },
  {
    "sectionId": "part05_how",
    "word": "evaluates",
    "startMs": 72200,
    "endMs": 72640,
    "startFrame": 2166,
    "endFrame": 2179
  },
  {
    "sectionId": "part05_how",
    "word": "explicit",
    "startMs": 72640,
    "endMs": 73240,
    "startFrame": 2179,
    "endFrame": 2197
  },
  {
    "sectionId": "part05_how",
    "word": "risk",
    "startMs": 73240,
    "endMs": 73600,
    "startFrame": 2197,
    "endFrame": 2208
  },
  {
    "sectionId": "part05_how",
    "word": "rules.",
    "startMs": 73600,
    "endMs": 73980,
    "startFrame": 2208,
    "endFrame": 2219
  },
  {
    "sectionId": "part05_how",
    "word": "It",
    "startMs": 74820,
    "endMs": 74880,
    "startFrame": 2245,
    "endFrame": 2246
  },
  {
    "sectionId": "part05_how",
    "word": "traces",
    "startMs": 74860,
    "endMs": 75200,
    "startFrame": 2246,
    "endFrame": 2256
  },
  {
    "sectionId": "part05_how",
    "word": "downstream",
    "startMs": 75200,
    "endMs": 75640,
    "startFrame": 2256,
    "endFrame": 2269
  },
  {
    "sectionId": "part05_how",
    "word": "exposure,",
    "startMs": 75640,
    "endMs": 76660,
    "startFrame": 2269,
    "endFrame": 2300
  },
  {
    "sectionId": "part05_how",
    "word": "keeps",
    "startMs": 77360,
    "endMs": 77480,
    "startFrame": 2321,
    "endFrame": 2324
  },
  {
    "sectionId": "part05_how",
    "word": "evidence",
    "startMs": 77480,
    "endMs": 77960,
    "startFrame": 2324,
    "endFrame": 2339
  },
  {
    "sectionId": "part05_how",
    "word": "and",
    "startMs": 77960,
    "endMs": 78280,
    "startFrame": 2339,
    "endFrame": 2348
  },
  {
    "sectionId": "part05_how",
    "word": "source",
    "startMs": 78280,
    "endMs": 78540,
    "startFrame": 2348,
    "endFrame": 2356
  },
  {
    "sectionId": "part05_how",
    "word": "provenance",
    "startMs": 78540,
    "endMs": 79200,
    "startFrame": 2356,
    "endFrame": 2376
  },
  {
    "sectionId": "part05_how",
    "word": "visible,",
    "startMs": 79200,
    "endMs": 79520,
    "startFrame": 2376,
    "endFrame": 2386
  },
  {
    "sectionId": "part05_how",
    "word": "and",
    "startMs": 80160,
    "endMs": 80220,
    "startFrame": 2405,
    "endFrame": 2407
  },
  {
    "sectionId": "part05_how",
    "word": "generates",
    "startMs": 80200,
    "endMs": 80640,
    "startFrame": 2406,
    "endFrame": 2419
  },
  {
    "sectionId": "part05_how",
    "word": "ranked,",
    "startMs": 80640,
    "endMs": 81160,
    "startFrame": 2419,
    "endFrame": 2435
  },
  {
    "sectionId": "part05_how",
    "word": "read-only",
    "startMs": 81160,
    "endMs": 82220,
    "startFrame": 2435,
    "endFrame": 2467
  },
  {
    "sectionId": "part05_how",
    "word": "recovery",
    "startMs": 82220,
    "endMs": 82620,
    "startFrame": 2467,
    "endFrame": 2479
  },
  {
    "sectionId": "part05_how",
    "word": "recommendations.",
    "startMs": 82620,
    "endMs": 83260,
    "startFrame": 2479,
    "endFrame": 2498
  },
  {
    "sectionId": "part06_detect",
    "word": "Now",
    "startMs": 85400,
    "endMs": 85540,
    "startFrame": 2562,
    "endFrame": 2566
  },
  {
    "sectionId": "part06_detect",
    "word": "let's",
    "startMs": 85540,
    "endMs": 85880,
    "startFrame": 2566,
    "endFrame": 2576
  },
  {
    "sectionId": "part06_detect",
    "word": "see",
    "startMs": 85880,
    "endMs": 86060,
    "startFrame": 2576,
    "endFrame": 2582
  },
  {
    "sectionId": "part06_detect",
    "word": "it",
    "startMs": 86060,
    "endMs": 86180,
    "startFrame": 2582,
    "endFrame": 2585
  },
  {
    "sectionId": "part06_detect",
    "word": "in",
    "startMs": 86180,
    "endMs": 86260,
    "startFrame": 2585,
    "endFrame": 2588
  },
  {
    "sectionId": "part06_detect",
    "word": "the",
    "startMs": 86260,
    "endMs": 86320,
    "startFrame": 2588,
    "endFrame": 2590
  },
  {
    "sectionId": "part06_detect",
    "word": "product.",
    "startMs": 86320,
    "endMs": 86600,
    "startFrame": 2590,
    "endFrame": 2598
  },
  {
    "sectionId": "part06_detect",
    "word": "First,",
    "startMs": 87780,
    "endMs": 87840,
    "startFrame": 2633,
    "endFrame": 2635
  },
  {
    "sectionId": "part06_detect",
    "word": "check",
    "startMs": 87860,
    "endMs": 88220,
    "startFrame": 2636,
    "endFrame": 2647
  },
  {
    "sectionId": "part06_detect",
    "word": "the",
    "startMs": 88220,
    "endMs": 88380,
    "startFrame": 2647,
    "endFrame": 2651
  },
  {
    "sectionId": "part06_detect",
    "word": "data",
    "startMs": 88380,
    "endMs": 88580,
    "startFrame": 2651,
    "endFrame": 2657
  },
  {
    "sectionId": "part06_detect",
    "word": "source",
    "startMs": 88580,
    "endMs": 88920,
    "startFrame": 2657,
    "endFrame": 2668
  },
  {
    "sectionId": "part06_detect",
    "word": "shown",
    "startMs": 88920,
    "endMs": 89320,
    "startFrame": 2668,
    "endFrame": 2680
  },
  {
    "sectionId": "part06_detect",
    "word": "on",
    "startMs": 89320,
    "endMs": 89520,
    "startFrame": 2680,
    "endFrame": 2686
  },
  {
    "sectionId": "part06_detect",
    "word": "screen.",
    "startMs": 89520,
    "endMs": 89860,
    "startFrame": 2686,
    "endFrame": 2696
  },
  {
    "sectionId": "part06_detect",
    "word": "This",
    "startMs": 90640,
    "endMs": 90720,
    "startFrame": 2719,
    "endFrame": 2722
  },
  {
    "sectionId": "part06_detect",
    "word": "walkthrough",
    "startMs": 90720,
    "endMs": 91340,
    "startFrame": 2722,
    "endFrame": 2740
  },
  {
    "sectionId": "part06_detect",
    "word": "uses",
    "startMs": 91340,
    "endMs": 91680,
    "startFrame": 2740,
    "endFrame": 2750
  },
  {
    "sectionId": "part06_detect",
    "word": "recorded",
    "startMs": 91680,
    "endMs": 92160,
    "startFrame": 2750,
    "endFrame": 2765
  },
  {
    "sectionId": "part06_detect",
    "word": "Replay",
    "startMs": 92160,
    "endMs": 92500,
    "startFrame": 2765,
    "endFrame": 2775
  },
  {
    "sectionId": "part06_detect",
    "word": "data,",
    "startMs": 92500,
    "endMs": 93060,
    "startFrame": 2775,
    "endFrame": 2792
  },
  {
    "sectionId": "part06_detect",
    "word": "clearly",
    "startMs": 93360,
    "endMs": 93640,
    "startFrame": 2801,
    "endFrame": 2809
  },
  {
    "sectionId": "part06_detect",
    "word": "labeled",
    "startMs": 93640,
    "endMs": 94140,
    "startFrame": 2809,
    "endFrame": 2824
  },
  {
    "sectionId": "part06_detect",
    "word": "on",
    "startMs": 94140,
    "endMs": 94400,
    "startFrame": 2824,
    "endFrame": 2832
  },
  {
    "sectionId": "part06_detect",
    "word": "screen.",
    "startMs": 94400,
    "endMs": 94740,
    "startFrame": 2832,
    "endFrame": 2842
  },
  {
    "sectionId": "part06_detect",
    "word": "Then",
    "startMs": 95660,
    "endMs": 95720,
    "startFrame": 2870,
    "endFrame": 2872
  },
  {
    "sectionId": "part06_detect",
    "word": "open",
    "startMs": 95700,
    "endMs": 95960,
    "startFrame": 2871,
    "endFrame": 2879
  },
  {
    "sectionId": "part06_detect",
    "word": "KAN-4",
    "startMs": 95960,
    "endMs": 97120,
    "startFrame": 2879,
    "endFrame": 2914
  },
  {
    "sectionId": "part06_detect",
    "word": "and",
    "startMs": 97120,
    "endMs": 97400,
    "startFrame": 2914,
    "endFrame": 2922
  },
  {
    "sectionId": "part06_detect",
    "word": "inspect",
    "startMs": 97400,
    "endMs": 97760,
    "startFrame": 2922,
    "endFrame": 2933
  },
  {
    "sectionId": "part06_detect",
    "word": "its",
    "startMs": 97760,
    "endMs": 98020,
    "startFrame": 2933,
    "endFrame": 2941
  },
  {
    "sectionId": "part06_detect",
    "word": "risk",
    "startMs": 98020,
    "endMs": 98220,
    "startFrame": 2941,
    "endFrame": 2947
  },
  {
    "sectionId": "part06_detect",
    "word": "assessment.",
    "startMs": 98220,
    "endMs": 98560,
    "startFrame": 2947,
    "endFrame": 2957
  },
  {
    "sectionId": "part07_trace",
    "word": "Select",
    "startMs": 100200,
    "endMs": 100420,
    "startFrame": 3006,
    "endFrame": 3013
  },
  {
    "sectionId": "part07_trace",
    "word": "the",
    "startMs": 100420,
    "endMs": 100660,
    "startFrame": 3013,
    "endFrame": 3020
  },
  {
    "sectionId": "part07_trace",
    "word": "upstream",
    "startMs": 100660,
    "endMs": 100840,
    "startFrame": 3020,
    "endFrame": 3025
  },
  {
    "sectionId": "part07_trace",
    "word": "blocker.",
    "startMs": 100840,
    "endMs": 101480,
    "startFrame": 3025,
    "endFrame": 3044
  },
  {
    "sectionId": "part07_trace",
    "word": "KAN-5",
    "startMs": 102360,
    "endMs": 103040,
    "startFrame": 3071,
    "endFrame": 3091
  },
  {
    "sectionId": "part07_trace",
    "word": "is",
    "startMs": 103040,
    "endMs": 103260,
    "startFrame": 3091,
    "endFrame": 3098
  },
  {
    "sectionId": "part07_trace",
    "word": "still",
    "startMs": 103260,
    "endMs": 103480,
    "startFrame": 3098,
    "endFrame": 3104
  },
  {
    "sectionId": "part07_trace",
    "word": "To",
    "startMs": 103480,
    "endMs": 103660,
    "startFrame": 3104,
    "endFrame": 3110
  },
  {
    "sectionId": "part07_trace",
    "word": "Do,",
    "startMs": 103660,
    "endMs": 103860,
    "startFrame": 3110,
    "endFrame": 3116
  },
  {
    "sectionId": "part07_trace",
    "word": "High",
    "startMs": 103860,
    "endMs": 104420,
    "startFrame": 3116,
    "endFrame": 3133
  },
  {
    "sectionId": "part07_trace",
    "word": "priority,",
    "startMs": 104420,
    "endMs": 105100,
    "startFrame": 3133,
    "endFrame": 3153
  },
  {
    "sectionId": "part07_trace",
    "word": "and",
    "startMs": 105100,
    "endMs": 105520,
    "startFrame": 3153,
    "endFrame": 3166
  },
  {
    "sectionId": "part07_trace",
    "word": "unassigned.",
    "startMs": 105520,
    "endMs": 106200,
    "startFrame": 3166,
    "endFrame": 3186
  },
  {
    "sectionId": "part07_trace",
    "word": "Follow",
    "startMs": 107140,
    "endMs": 107260,
    "startFrame": 3214,
    "endFrame": 3218
  },
  {
    "sectionId": "part07_trace",
    "word": "its",
    "startMs": 107260,
    "endMs": 107460,
    "startFrame": 3218,
    "endFrame": 3224
  },
  {
    "sectionId": "part07_trace",
    "word": "Blocks",
    "startMs": 107460,
    "endMs": 107720,
    "startFrame": 3224,
    "endFrame": 3232
  },
  {
    "sectionId": "part07_trace",
    "word": "link",
    "startMs": 107720,
    "endMs": 108120,
    "startFrame": 3232,
    "endFrame": 3244
  },
  {
    "sectionId": "part07_trace",
    "word": "into",
    "startMs": 108120,
    "endMs": 108320,
    "startFrame": 3244,
    "endFrame": 3250
  },
  {
    "sectionId": "part07_trace",
    "word": "KAN-4,",
    "startMs": 108320,
    "endMs": 109360,
    "startFrame": 3250,
    "endFrame": 3281
  },
  {
    "sectionId": "part07_trace",
    "word": "then",
    "startMs": 109780,
    "endMs": 109980,
    "startFrame": 3293,
    "endFrame": 3299
  },
  {
    "sectionId": "part07_trace",
    "word": "follow",
    "startMs": 109980,
    "endMs": 110360,
    "startFrame": 3299,
    "endFrame": 3311
  },
  {
    "sectionId": "part07_trace",
    "word": "the",
    "startMs": 110360,
    "endMs": 110580,
    "startFrame": 3311,
    "endFrame": 3317
  },
  {
    "sectionId": "part07_trace",
    "word": "next",
    "startMs": 110580,
    "endMs": 110780,
    "startFrame": 3317,
    "endFrame": 3323
  },
  {
    "sectionId": "part07_trace",
    "word": "edge",
    "startMs": 110780,
    "endMs": 111100,
    "startFrame": 3323,
    "endFrame": 3333
  },
  {
    "sectionId": "part07_trace",
    "word": "to",
    "startMs": 111100,
    "endMs": 111360,
    "startFrame": 3333,
    "endFrame": 3341
  },
  {
    "sectionId": "part07_trace",
    "word": "KAN-6.",
    "startMs": 111360,
    "endMs": 112300,
    "startFrame": 3341,
    "endFrame": 3369
  },
  {
    "sectionId": "part07_trace",
    "word": "The",
    "startMs": 113000,
    "endMs": 113140,
    "startFrame": 3390,
    "endFrame": 3394
  },
  {
    "sectionId": "part07_trace",
    "word": "chain",
    "startMs": 113140,
    "endMs": 113380,
    "startFrame": 3394,
    "endFrame": 3401
  },
  {
    "sectionId": "part07_trace",
    "word": "is",
    "startMs": 113380,
    "endMs": 113700,
    "startFrame": 3401,
    "endFrame": 3411
  },
  {
    "sectionId": "part07_trace",
    "word": "now",
    "startMs": 113700,
    "endMs": 113960,
    "startFrame": 3411,
    "endFrame": 3419
  },
  {
    "sectionId": "part07_trace",
    "word": "visible,",
    "startMs": 113960,
    "endMs": 114220,
    "startFrame": 3419,
    "endFrame": 3427
  },
  {
    "sectionId": "part07_trace",
    "word": "not",
    "startMs": 114800,
    "endMs": 114980,
    "startFrame": 3444,
    "endFrame": 3449
  },
  {
    "sectionId": "part07_trace",
    "word": "buried",
    "startMs": 114980,
    "endMs": 115380,
    "startFrame": 3449,
    "endFrame": 3461
  },
  {
    "sectionId": "part07_trace",
    "word": "across",
    "startMs": 115380,
    "endMs": 115660,
    "startFrame": 3461,
    "endFrame": 3470
  },
  {
    "sectionId": "part07_trace",
    "word": "separate",
    "startMs": 115660,
    "endMs": 116220,
    "startFrame": 3470,
    "endFrame": 3487
  },
  {
    "sectionId": "part07_trace",
    "word": "tickets.",
    "startMs": 116220,
    "endMs": 116500,
    "startFrame": 3487,
    "endFrame": 3495
  },
  {
    "sectionId": "part08_explain",
    "word": "Open",
    "startMs": 118200,
    "endMs": 118460,
    "startFrame": 3546,
    "endFrame": 3554
  },
  {
    "sectionId": "part08_explain",
    "word": "Risk",
    "startMs": 118460,
    "endMs": 118840,
    "startFrame": 3554,
    "endFrame": 3565
  },
  {
    "sectionId": "part08_explain",
    "word": "and",
    "startMs": 118840,
    "endMs": 119100,
    "startFrame": 3565,
    "endFrame": 3573
  },
  {
    "sectionId": "part08_explain",
    "word": "Evidence.",
    "startMs": 119100,
    "endMs": 119480,
    "startFrame": 3573,
    "endFrame": 3584
  },
  {
    "sectionId": "part08_explain",
    "word": "Here,",
    "startMs": 120400,
    "endMs": 120580,
    "startFrame": 3612,
    "endFrame": 3617
  },
  {
    "sectionId": "part08_explain",
    "word": "the",
    "startMs": 120840,
    "endMs": 121040,
    "startFrame": 3625,
    "endFrame": 3631
  },
  {
    "sectionId": "part08_explain",
    "word": "assessment",
    "startMs": 121040,
    "endMs": 121400,
    "startFrame": 3631,
    "endFrame": 3642
  },
  {
    "sectionId": "part08_explain",
    "word": "is",
    "startMs": 121400,
    "endMs": 121760,
    "startFrame": 3642,
    "endFrame": 3653
  },
  {
    "sectionId": "part08_explain",
    "word": "not",
    "startMs": 121760,
    "endMs": 121940,
    "startFrame": 3653,
    "endFrame": 3658
  },
  {
    "sectionId": "part08_explain",
    "word": "just",
    "startMs": 121940,
    "endMs": 122220,
    "startFrame": 3658,
    "endFrame": 3667
  },
  {
    "sectionId": "part08_explain",
    "word": "a",
    "startMs": 122220,
    "endMs": 122380,
    "startFrame": 3667,
    "endFrame": 3671
  },
  {
    "sectionId": "part08_explain",
    "word": "red",
    "startMs": 122380,
    "endMs": 122560,
    "startFrame": 3671,
    "endFrame": 3677
  },
  {
    "sectionId": "part08_explain",
    "word": "label.",
    "startMs": 122560,
    "endMs": 122960,
    "startFrame": 3677,
    "endFrame": 3689
  },
  {
    "sectionId": "part08_explain",
    "word": "You",
    "startMs": 123500,
    "endMs": 123660,
    "startFrame": 3705,
    "endFrame": 3710
  },
  {
    "sectionId": "part08_explain",
    "word": "can",
    "startMs": 123660,
    "endMs": 123800,
    "startFrame": 3710,
    "endFrame": 3714
  },
  {
    "sectionId": "part08_explain",
    "word": "inspect",
    "startMs": 123800,
    "endMs": 124080,
    "startFrame": 3714,
    "endFrame": 3722
  },
  {
    "sectionId": "part08_explain",
    "word": "the",
    "startMs": 124080,
    "endMs": 124380,
    "startFrame": 3722,
    "endFrame": 3731
  },
  {
    "sectionId": "part08_explain",
    "word": "rules",
    "startMs": 124380,
    "endMs": 124700,
    "startFrame": 3731,
    "endFrame": 3741
  },
  {
    "sectionId": "part08_explain",
    "word": "that",
    "startMs": 124700,
    "endMs": 125020,
    "startFrame": 3741,
    "endFrame": 3751
  },
  {
    "sectionId": "part08_explain",
    "word": "fired,",
    "startMs": 125020,
    "endMs": 125300,
    "startFrame": 3751,
    "endFrame": 3759
  },
  {
    "sectionId": "part08_explain",
    "word": "the",
    "startMs": 125880,
    "endMs": 125940,
    "startFrame": 3776,
    "endFrame": 3778
  },
  {
    "sectionId": "part08_explain",
    "word": "linked",
    "startMs": 125920,
    "endMs": 126140,
    "startFrame": 3778,
    "endFrame": 3784
  },
  {
    "sectionId": "part08_explain",
    "word": "records",
    "startMs": 126140,
    "endMs": 126560,
    "startFrame": 3784,
    "endFrame": 3797
  },
  {
    "sectionId": "part08_explain",
    "word": "behind",
    "startMs": 126560,
    "endMs": 127040,
    "startFrame": 3797,
    "endFrame": 3811
  },
  {
    "sectionId": "part08_explain",
    "word": "them,",
    "startMs": 127040,
    "endMs": 127420,
    "startFrame": 3811,
    "endFrame": 3823
  },
  {
    "sectionId": "part08_explain",
    "word": "and",
    "startMs": 127800,
    "endMs": 127940,
    "startFrame": 3834,
    "endFrame": 3838
  },
  {
    "sectionId": "part08_explain",
    "word": "the",
    "startMs": 127940,
    "endMs": 128020,
    "startFrame": 3838,
    "endFrame": 3841
  },
  {
    "sectionId": "part08_explain",
    "word": "missing",
    "startMs": 128020,
    "endMs": 128260,
    "startFrame": 3841,
    "endFrame": 3848
  },
  {
    "sectionId": "part08_explain",
    "word": "context",
    "startMs": 128260,
    "endMs": 128800,
    "startFrame": 3848,
    "endFrame": 3864
  },
  {
    "sectionId": "part08_explain",
    "word": "that",
    "startMs": 128800,
    "endMs": 129200,
    "startFrame": 3864,
    "endFrame": 3876
  },
  {
    "sectionId": "part08_explain",
    "word": "still",
    "startMs": 129200,
    "endMs": 129460,
    "startFrame": 3876,
    "endFrame": 3884
  },
  {
    "sectionId": "part08_explain",
    "word": "needs",
    "startMs": 129460,
    "endMs": 129780,
    "startFrame": 3884,
    "endFrame": 3893
  },
  {
    "sectionId": "part08_explain",
    "word": "attention.",
    "startMs": 129780,
    "endMs": 130120,
    "startFrame": 3893,
    "endFrame": 3904
  },
  {
    "sectionId": "part09_recover",
    "word": "Next,",
    "startMs": 132000,
    "endMs": 132280,
    "startFrame": 3960,
    "endFrame": 3968
  },
  {
    "sectionId": "part09_recover",
    "word": "Recovery",
    "startMs": 132500,
    "endMs": 132900,
    "startFrame": 3975,
    "endFrame": 3987
  },
  {
    "sectionId": "part09_recover",
    "word": "turns",
    "startMs": 132900,
    "endMs": 133300,
    "startFrame": 3987,
    "endFrame": 3999
  },
  {
    "sectionId": "part09_recover",
    "word": "the",
    "startMs": 133300,
    "endMs": 133540,
    "startFrame": 3999,
    "endFrame": 4006
  },
  {
    "sectionId": "part09_recover",
    "word": "analysis",
    "startMs": 133540,
    "endMs": 133860,
    "startFrame": 4006,
    "endFrame": 4016
  },
  {
    "sectionId": "part09_recover",
    "word": "into",
    "startMs": 133860,
    "endMs": 134380,
    "startFrame": 4016,
    "endFrame": 4031
  },
  {
    "sectionId": "part09_recover",
    "word": "four",
    "startMs": 134380,
    "endMs": 134680,
    "startFrame": 4031,
    "endFrame": 4040
  },
  {
    "sectionId": "part09_recover",
    "word": "ranked",
    "startMs": 134680,
    "endMs": 135020,
    "startFrame": 4040,
    "endFrame": 4051
  },
  {
    "sectionId": "part09_recover",
    "word": "actions:",
    "startMs": 135020,
    "endMs": 135560,
    "startFrame": 4051,
    "endFrame": 4067
  },
  {
    "sectionId": "part09_recover",
    "word": "resolve",
    "startMs": 136240,
    "endMs": 136500,
    "startFrame": 4087,
    "endFrame": 4095
  },
  {
    "sectionId": "part09_recover",
    "word": "the",
    "startMs": 136500,
    "endMs": 136740,
    "startFrame": 4095,
    "endFrame": 4102
  },
  {
    "sectionId": "part09_recover",
    "word": "central",
    "startMs": 136740,
    "endMs": 137080,
    "startFrame": 4102,
    "endFrame": 4112
  },
  {
    "sectionId": "part09_recover",
    "word": "blocker,",
    "startMs": 137080,
    "endMs": 137440,
    "startFrame": 4112,
    "endFrame": 4123
  },
  {
    "sectionId": "part09_recover",
    "word": "assign",
    "startMs": 138020,
    "endMs": 138220,
    "startFrame": 4141,
    "endFrame": 4147
  },
  {
    "sectionId": "part09_recover",
    "word": "ownership,",
    "startMs": 138220,
    "endMs": 138680,
    "startFrame": 4147,
    "endFrame": 4160
  },
  {
    "sectionId": "part09_recover",
    "word": "recheck",
    "startMs": 139480,
    "endMs": 139780,
    "startFrame": 4184,
    "endFrame": 4193
  },
  {
    "sectionId": "part09_recover",
    "word": "downstream",
    "startMs": 139780,
    "endMs": 140220,
    "startFrame": 4193,
    "endFrame": 4207
  },
  {
    "sectionId": "part09_recover",
    "word": "work,",
    "startMs": 140220,
    "endMs": 140680,
    "startFrame": 4207,
    "endFrame": 4220
  },
  {
    "sectionId": "part09_recover",
    "word": "and",
    "startMs": 141140,
    "endMs": 141200,
    "startFrame": 4234,
    "endFrame": 4236
  },
  {
    "sectionId": "part09_recover",
    "word": "confirm",
    "startMs": 141180,
    "endMs": 141540,
    "startFrame": 4235,
    "endFrame": 4246
  },
  {
    "sectionId": "part09_recover",
    "word": "the",
    "startMs": 141540,
    "endMs": 141860,
    "startFrame": 4246,
    "endFrame": 4256
  },
  {
    "sectionId": "part09_recover",
    "word": "missing",
    "startMs": 141860,
    "endMs": 142120,
    "startFrame": 4256,
    "endFrame": 4264
  },
  {
    "sectionId": "part09_recover",
    "word": "dependency",
    "startMs": 142120,
    "endMs": 142700,
    "startFrame": 4264,
    "endFrame": 4281
  },
  {
    "sectionId": "part09_recover",
    "word": "context.",
    "startMs": 142700,
    "endMs": 143260,
    "startFrame": 4281,
    "endFrame": 4298
  },
  {
    "sectionId": "part09_recover",
    "word": "The",
    "startMs": 144220,
    "endMs": 144280,
    "startFrame": 4327,
    "endFrame": 4328
  },
  {
    "sectionId": "part09_recover",
    "word": "plan",
    "startMs": 144260,
    "endMs": 144540,
    "startFrame": 4328,
    "endFrame": 4336
  },
  {
    "sectionId": "part09_recover",
    "word": "is",
    "startMs": 144540,
    "endMs": 144920,
    "startFrame": 4336,
    "endFrame": 4348
  },
  {
    "sectionId": "part09_recover",
    "word": "read-only.",
    "startMs": 144920,
    "endMs": 145820,
    "startFrame": 4348,
    "endFrame": 4375
  },
  {
    "sectionId": "part09_recover",
    "word": "ShipSignal",
    "startMs": 145820,
    "endMs": 146720,
    "startFrame": 4375,
    "endFrame": 4402
  },
  {
    "sectionId": "part09_recover",
    "word": "does",
    "startMs": 146720,
    "endMs": 146960,
    "startFrame": 4402,
    "endFrame": 4409
  },
  {
    "sectionId": "part09_recover",
    "word": "not",
    "startMs": 146960,
    "endMs": 147180,
    "startFrame": 4409,
    "endFrame": 4415
  },
  {
    "sectionId": "part09_recover",
    "word": "change",
    "startMs": 147180,
    "endMs": 147680,
    "startFrame": 4415,
    "endFrame": 4430
  },
  {
    "sectionId": "part09_recover",
    "word": "Jira",
    "startMs": 147680,
    "endMs": 148060,
    "startFrame": 4430,
    "endFrame": 4442
  },
  {
    "sectionId": "part09_recover",
    "word": "issues.",
    "startMs": 148060,
    "endMs": 148280,
    "startFrame": 4442,
    "endFrame": 4448
  },
  {
    "sectionId": "part10_simulate",
    "word": "Finally,",
    "startMs": 150200,
    "endMs": 150520,
    "startFrame": 4506,
    "endFrame": 4516
  },
  {
    "sectionId": "part10_simulate",
    "word": "run",
    "startMs": 150680,
    "endMs": 150960,
    "startFrame": 4520,
    "endFrame": 4529
  },
  {
    "sectionId": "part10_simulate",
    "word": "the",
    "startMs": 150960,
    "endMs": 151180,
    "startFrame": 4529,
    "endFrame": 4535
  },
  {
    "sectionId": "part10_simulate",
    "word": "five-day",
    "startMs": 151180,
    "endMs": 151780,
    "startFrame": 4535,
    "endFrame": 4553
  },
  {
    "sectionId": "part10_simulate",
    "word": "exposure",
    "startMs": 151780,
    "endMs": 152180,
    "startFrame": 4553,
    "endFrame": 4565
  },
  {
    "sectionId": "part10_simulate",
    "word": "simulation",
    "startMs": 152180,
    "endMs": 152760,
    "startFrame": 4565,
    "endFrame": 4583
  },
  {
    "sectionId": "part10_simulate",
    "word": "for",
    "startMs": 152760,
    "endMs": 153300,
    "startFrame": 4583,
    "endFrame": 4599
  },
  {
    "sectionId": "part10_simulate",
    "word": "KAN-5.",
    "startMs": 153300,
    "endMs": 154160,
    "startFrame": 4599,
    "endFrame": 4625
  },
  {
    "sectionId": "part10_simulate",
    "word": "The",
    "startMs": 154900,
    "endMs": 154980,
    "startFrame": 4647,
    "endFrame": 4649
  },
  {
    "sectionId": "part10_simulate",
    "word": "baseline",
    "startMs": 154980,
    "endMs": 155240,
    "startFrame": 4649,
    "endFrame": 4657
  },
  {
    "sectionId": "part10_simulate",
    "word": "shows",
    "startMs": 155240,
    "endMs": 155740,
    "startFrame": 4657,
    "endFrame": 4672
  },
  {
    "sectionId": "part10_simulate",
    "word": "two",
    "startMs": 155740,
    "endMs": 156100,
    "startFrame": 4672,
    "endFrame": 4683
  },
  {
    "sectionId": "part10_simulate",
    "word": "exposed",
    "startMs": 156100,
    "endMs": 156540,
    "startFrame": 4683,
    "endFrame": 4696
  },
  {
    "sectionId": "part10_simulate",
    "word": "items;",
    "startMs": 156540,
    "endMs": 157180,
    "startFrame": 4696,
    "endFrame": 4715
  },
  {
    "sectionId": "part10_simulate",
    "word": "the",
    "startMs": 157840,
    "endMs": 157900,
    "startFrame": 4735,
    "endFrame": 4737
  },
  {
    "sectionId": "part10_simulate",
    "word": "hypothetical",
    "startMs": 157860,
    "endMs": 158060,
    "startFrame": 4736,
    "endFrame": 4742
  },
  {
    "sectionId": "part10_simulate",
    "word": "shows",
    "startMs": 158060,
    "endMs": 158820,
    "startFrame": 4742,
    "endFrame": 4765
  },
  {
    "sectionId": "part10_simulate",
    "word": "two",
    "startMs": 158820,
    "endMs": 159160,
    "startFrame": 4765,
    "endFrame": 4775
  },
  {
    "sectionId": "part10_simulate",
    "word": "as",
    "startMs": 159160,
    "endMs": 159380,
    "startFrame": 4775,
    "endFrame": 4781
  },
  {
    "sectionId": "part10_simulate",
    "word": "well.",
    "startMs": 159380,
    "endMs": 159580,
    "startFrame": 4781,
    "endFrame": 4787
  },
  {
    "sectionId": "part10_simulate",
    "word": "KAN-4",
    "startMs": 160460,
    "endMs": 161120,
    "startFrame": 4814,
    "endFrame": 4834
  },
  {
    "sectionId": "part10_simulate",
    "word": "is",
    "startMs": 161120,
    "endMs": 161380,
    "startFrame": 4834,
    "endFrame": 4841
  },
  {
    "sectionId": "part10_simulate",
    "word": "one",
    "startMs": 161380,
    "endMs": 161580,
    "startFrame": 4841,
    "endFrame": 4847
  },
  {
    "sectionId": "part10_simulate",
    "word": "hop",
    "startMs": 161580,
    "endMs": 161860,
    "startFrame": 4847,
    "endFrame": 4856
  },
  {
    "sectionId": "part10_simulate",
    "word": "away",
    "startMs": 161860,
    "endMs": 162140,
    "startFrame": 4856,
    "endFrame": 4864
  },
  {
    "sectionId": "part10_simulate",
    "word": "and",
    "startMs": 162140,
    "endMs": 162640,
    "startFrame": 4864,
    "endFrame": 4879
  },
  {
    "sectionId": "part10_simulate",
    "word": "KAN-6",
    "startMs": 162640,
    "endMs": 163460,
    "startFrame": 4879,
    "endFrame": 4904
  },
  {
    "sectionId": "part10_simulate",
    "word": "is",
    "startMs": 163460,
    "endMs": 163700,
    "startFrame": 4904,
    "endFrame": 4911
  },
  {
    "sectionId": "part10_simulate",
    "word": "two.",
    "startMs": 163700,
    "endMs": 163960,
    "startFrame": 4911,
    "endFrame": 4919
  },
  {
    "sectionId": "part10_simulate",
    "word": "No",
    "startMs": 164800,
    "endMs": 164860,
    "startFrame": 4944,
    "endFrame": 4946
  },
  {
    "sectionId": "part10_simulate",
    "word": "release",
    "startMs": 164800,
    "endMs": 165020,
    "startFrame": 4944,
    "endFrame": 4951
  },
  {
    "sectionId": "part10_simulate",
    "word": "date",
    "startMs": 165020,
    "endMs": 165460,
    "startFrame": 4951,
    "endFrame": 4964
  },
  {
    "sectionId": "part10_simulate",
    "word": "is",
    "startMs": 165460,
    "endMs": 165700,
    "startFrame": 4964,
    "endFrame": 4971
  },
  {
    "sectionId": "part10_simulate",
    "word": "invented.",
    "startMs": 165700,
    "endMs": 165860,
    "startFrame": 4971,
    "endFrame": 4976
  },
  {
    "sectionId": "part11_conclusion",
    "word": "ShipSignal",
    "startMs": 167800,
    "endMs": 168340,
    "startFrame": 5034,
    "endFrame": 5050
  },
  {
    "sectionId": "part11_conclusion",
    "word": "turns",
    "startMs": 168340,
    "endMs": 168660,
    "startFrame": 5050,
    "endFrame": 5060
  },
  {
    "sectionId": "part11_conclusion",
    "word": "scattered",
    "startMs": 168660,
    "endMs": 169180,
    "startFrame": 5060,
    "endFrame": 5075
  },
  {
    "sectionId": "part11_conclusion",
    "word": "signals",
    "startMs": 169180,
    "endMs": 169680,
    "startFrame": 5075,
    "endFrame": 5090
  },
  {
    "sectionId": "part11_conclusion",
    "word": "into",
    "startMs": 169680,
    "endMs": 170000,
    "startFrame": 5090,
    "endFrame": 5100
  },
  {
    "sectionId": "part11_conclusion",
    "word": "a",
    "startMs": 170000,
    "endMs": 170120,
    "startFrame": 5100,
    "endFrame": 5104
  },
  {
    "sectionId": "part11_conclusion",
    "word": "clearer",
    "startMs": 170120,
    "endMs": 170300,
    "startFrame": 5104,
    "endFrame": 5109
  },
  {
    "sectionId": "part11_conclusion",
    "word": "path:",
    "startMs": 170300,
    "endMs": 170840,
    "startFrame": 5109,
    "endFrame": 5125
  },
  {
    "sectionId": "part11_conclusion",
    "word": "detect,",
    "startMs": 171480,
    "endMs": 171620,
    "startFrame": 5144,
    "endFrame": 5149
  },
  {
    "sectionId": "part11_conclusion",
    "word": "trace,",
    "startMs": 172100,
    "endMs": 172300,
    "startFrame": 5163,
    "endFrame": 5169
  },
  {
    "sectionId": "part11_conclusion",
    "word": "simulate,",
    "startMs": 173240,
    "endMs": 173300,
    "startFrame": 5197,
    "endFrame": 5199
  },
  {
    "sectionId": "part11_conclusion",
    "word": "recommend,",
    "startMs": 173800,
    "endMs": 173960,
    "startFrame": 5214,
    "endFrame": 5219
  },
  {
    "sectionId": "part11_conclusion",
    "word": "and",
    "startMs": 174360,
    "endMs": 174420,
    "startFrame": 5231,
    "endFrame": 5233
  },
  {
    "sectionId": "part11_conclusion",
    "word": "explain.",
    "startMs": 174400,
    "endMs": 174780,
    "startFrame": 5232,
    "endFrame": 5243
  },
  {
    "sectionId": "part11_conclusion",
    "word": "See",
    "startMs": 175740,
    "endMs": 175800,
    "startFrame": 5272,
    "endFrame": 5274
  },
  {
    "sectionId": "part11_conclusion",
    "word": "the",
    "startMs": 175760,
    "endMs": 175900,
    "startFrame": 5273,
    "endFrame": 5277
  },
  {
    "sectionId": "part11_conclusion",
    "word": "risk",
    "startMs": 175900,
    "endMs": 176180,
    "startFrame": 5277,
    "endFrame": 5285
  },
  {
    "sectionId": "part11_conclusion",
    "word": "before",
    "startMs": 176180,
    "endMs": 176480,
    "startFrame": 5285,
    "endFrame": 5294
  },
  {
    "sectionId": "part11_conclusion",
    "word": "it",
    "startMs": 176480,
    "endMs": 176880,
    "startFrame": 5294,
    "endFrame": 5306
  },
  {
    "sectionId": "part11_conclusion",
    "word": "becomes",
    "startMs": 176880,
    "endMs": 177180,
    "startFrame": 5306,
    "endFrame": 5315
  },
  {
    "sectionId": "part11_conclusion",
    "word": "your",
    "startMs": 177180,
    "endMs": 177480,
    "startFrame": 5315,
    "endFrame": 5324
  },
  {
    "sectionId": "part11_conclusion",
    "word": "release",
    "startMs": 177480,
    "endMs": 177780,
    "startFrame": 5324,
    "endFrame": 5333
  },
  {
    "sectionId": "part11_conclusion",
    "word": "surprise.",
    "startMs": 177780,
    "endMs": 178140,
    "startFrame": 5333,
    "endFrame": 5344
  }
];

export const FILM_CAPTIONS: Caption[] = [
  {
    "text": "A",
    "startMs": 600,
    "endMs": 660,
    "timestampMs": 630,
    "confidence": 1.0
  },
  {
    "text": " release",
    "startMs": 640,
    "endMs": 920,
    "timestampMs": 780,
    "confidence": 1.0
  },
  {
    "text": " can",
    "startMs": 920,
    "endMs": 1180,
    "timestampMs": 1050,
    "confidence": 1.0
  },
  {
    "text": " look",
    "startMs": 1180,
    "endMs": 1400,
    "timestampMs": 1290,
    "confidence": 1.0
  },
  {
    "text": " ready",
    "startMs": 1400,
    "endMs": 1600,
    "timestampMs": 1500,
    "confidence": 1.0
  },
  {
    "text": " while",
    "startMs": 1600,
    "endMs": 1960,
    "timestampMs": 1780,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 1960,
    "endMs": 2080,
    "timestampMs": 2020,
    "confidence": 1.0
  },
  {
    "text": " work",
    "startMs": 2080,
    "endMs": 2280,
    "timestampMs": 2180,
    "confidence": 1.0
  },
  {
    "text": " behind",
    "startMs": 2280,
    "endMs": 2720,
    "timestampMs": 2500,
    "confidence": 1.0
  },
  {
    "text": " it",
    "startMs": 2720,
    "endMs": 2880,
    "timestampMs": 2800,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 2880,
    "endMs": 3000,
    "timestampMs": 2940,
    "confidence": 1.0
  },
  {
    "text": " quietly",
    "startMs": 3000,
    "endMs": 3300,
    "timestampMs": 3150,
    "confidence": 1.0
  },
  {
    "text": " stuck.",
    "startMs": 3300,
    "endMs": 3920,
    "timestampMs": 3610,
    "confidence": 1.0
  },
  {
    "text": " One",
    "startMs": 4820,
    "endMs": 4880,
    "timestampMs": 4850,
    "confidence": 1.0
  },
  {
    "text": " unresolved",
    "startMs": 4860,
    "endMs": 5380,
    "timestampMs": 5120,
    "confidence": 1.0
  },
  {
    "text": " dependency",
    "startMs": 5380,
    "endMs": 6160,
    "timestampMs": 5770,
    "confidence": 1.0
  },
  {
    "text": " can",
    "startMs": 6160,
    "endMs": 6680,
    "timestampMs": 6420,
    "confidence": 1.0
  },
  {
    "text": " hold",
    "startMs": 6680,
    "endMs": 6960,
    "timestampMs": 6820,
    "confidence": 1.0
  },
  {
    "text": " up",
    "startMs": 6960,
    "endMs": 7180,
    "timestampMs": 7070,
    "confidence": 1.0
  },
  {
    "text": " testing,",
    "startMs": 7180,
    "endMs": 7500,
    "timestampMs": 7340,
    "confidence": 1.0
  },
  {
    "text": " coordination,",
    "startMs": 8060,
    "endMs": 8420,
    "timestampMs": 8240,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 9440,
    "endMs": 9540,
    "timestampMs": 9490,
    "confidence": 1.0
  },
  {
    "text": " everything",
    "startMs": 9540,
    "endMs": 9860,
    "timestampMs": 9700,
    "confidence": 1.0
  },
  {
    "text": " that",
    "startMs": 9860,
    "endMs": 10240,
    "timestampMs": 10050,
    "confidence": 1.0
  },
  {
    "text": " needs",
    "startMs": 10240,
    "endMs": 10460,
    "timestampMs": 10350,
    "confidence": 1.0
  },
  {
    "text": " to",
    "startMs": 10460,
    "endMs": 10740,
    "timestampMs": 10600,
    "confidence": 1.0
  },
  {
    "text": " happen",
    "startMs": 10740,
    "endMs": 11000,
    "timestampMs": 10870,
    "confidence": 1.0
  },
  {
    "text": " next.",
    "startMs": 11000,
    "endMs": 11240,
    "timestampMs": 11120,
    "confidence": 1.0
  },
  {
    "text": "Here",
    "startMs": 14200,
    "endMs": 14300,
    "timestampMs": 14250,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 14300,
    "endMs": 14440,
    "timestampMs": 14370,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 14440,
    "endMs": 14560,
    "timestampMs": 14500,
    "confidence": 1.0
  },
  {
    "text": " chain.",
    "startMs": 14560,
    "endMs": 14920,
    "timestampMs": 14740,
    "confidence": 1.0
  },
  {
    "text": " KAN-5,",
    "startMs": 15660,
    "endMs": 16668,
    "timestampMs": 16164,
    "confidence": 1.0
  },
  {
    "text": " Prepare",
    "startMs": 16668,
    "endMs": 16920,
    "timestampMs": 16794,
    "confidence": 1.0
  },
  {
    "text": " deployment",
    "startMs": 16920,
    "endMs": 17380,
    "timestampMs": 17150,
    "confidence": 1.0
  },
  {
    "text": " configuration,",
    "startMs": 17380,
    "endMs": 17860,
    "timestampMs": 17620,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 18580,
    "endMs": 18660,
    "timestampMs": 18620,
    "confidence": 1.0
  },
  {
    "text": " high",
    "startMs": 18660,
    "endMs": 18920,
    "timestampMs": 18790,
    "confidence": 1.0
  },
  {
    "text": " priority,",
    "startMs": 18920,
    "endMs": 19540,
    "timestampMs": 19230,
    "confidence": 1.0
  },
  {
    "text": " still",
    "startMs": 19540,
    "endMs": 20140,
    "timestampMs": 19840,
    "confidence": 1.0
  },
  {
    "text": " To",
    "startMs": 20140,
    "endMs": 20380,
    "timestampMs": 20260,
    "confidence": 1.0
  },
  {
    "text": " Do,",
    "startMs": 20380,
    "endMs": 20580,
    "timestampMs": 20480,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 20580,
    "endMs": 20840,
    "timestampMs": 20710,
    "confidence": 1.0
  },
  {
    "text": " unassigned.",
    "startMs": 20840,
    "endMs": 21460,
    "timestampMs": 21150,
    "confidence": 1.0
  },
  {
    "text": " It",
    "startMs": 22180,
    "endMs": 22240,
    "timestampMs": 22210,
    "confidence": 1.0
  },
  {
    "text": " blocks",
    "startMs": 22200,
    "endMs": 22420,
    "timestampMs": 22310,
    "confidence": 1.0
  },
  {
    "text": " KAN-4,",
    "startMs": 22420,
    "endMs": 23940,
    "timestampMs": 23180,
    "confidence": 1.0
  },
  {
    "text": " ShipSignal",
    "startMs": 23940,
    "endMs": 24320,
    "timestampMs": 24130,
    "confidence": 1.0
  },
  {
    "text": " Live",
    "startMs": 24320,
    "endMs": 24540,
    "timestampMs": 24430,
    "confidence": 1.0
  },
  {
    "text": " Integration",
    "startMs": 24540,
    "endMs": 24900,
    "timestampMs": 24720,
    "confidence": 1.0
  },
  {
    "text": " Test.",
    "startMs": 24900,
    "endMs": 25440,
    "timestampMs": 25170,
    "confidence": 1.0
  },
  {
    "text": " KAN-4",
    "startMs": 26300,
    "endMs": 26940,
    "timestampMs": 26620,
    "confidence": 1.0
  },
  {
    "text": " then",
    "startMs": 26940,
    "endMs": 27180,
    "timestampMs": 27060,
    "confidence": 1.0
  },
  {
    "text": " blocks",
    "startMs": 27180,
    "endMs": 27380,
    "timestampMs": 27280,
    "confidence": 1.0
  },
  {
    "text": " KAN-6,",
    "startMs": 27380,
    "endMs": 28560,
    "timestampMs": 27970,
    "confidence": 1.0
  },
  {
    "text": " Release",
    "startMs": 28940,
    "endMs": 29320,
    "timestampMs": 29130,
    "confidence": 1.0
  },
  {
    "text": " smoke",
    "startMs": 29320,
    "endMs": 29700,
    "timestampMs": 29510,
    "confidence": 1.0
  },
  {
    "text": " testing.",
    "startMs": 29700,
    "endMs": 30100,
    "timestampMs": 29900,
    "confidence": 1.0
  },
  {
    "text": " Three",
    "startMs": 31080,
    "endMs": 31140,
    "timestampMs": 31110,
    "confidence": 1.0
  },
  {
    "text": " work",
    "startMs": 31080,
    "endMs": 31340,
    "timestampMs": 31210,
    "confidence": 1.0
  },
  {
    "text": " items,",
    "startMs": 31340,
    "endMs": 31660,
    "timestampMs": 31500,
    "confidence": 1.0
  },
  {
    "text": " connected",
    "startMs": 31660,
    "endMs": 32260,
    "timestampMs": 31960,
    "confidence": 1.0
  },
  {
    "text": " by",
    "startMs": 32260,
    "endMs": 32640,
    "timestampMs": 32450,
    "confidence": 1.0
  },
  {
    "text": " two",
    "startMs": 32640,
    "endMs": 32900,
    "timestampMs": 32770,
    "confidence": 1.0
  },
  {
    "text": " blocking",
    "startMs": 32900,
    "endMs": 33220,
    "timestampMs": 33060,
    "confidence": 1.0
  },
  {
    "text": " relationships",
    "startMs": 33220,
    "endMs": 34000,
    "timestampMs": 33610,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 34370,
    "endMs": 34740,
    "timestampMs": 34555,
    "confidence": 1.0
  },
  {
    "text": " one",
    "startMs": 34740,
    "endMs": 34960,
    "timestampMs": 34850,
    "confidence": 1.0
  },
  {
    "text": " upstream",
    "startMs": 34960,
    "endMs": 35200,
    "timestampMs": 35080,
    "confidence": 1.0
  },
  {
    "text": " task",
    "startMs": 35200,
    "endMs": 35840,
    "timestampMs": 35520,
    "confidence": 1.0
  },
  {
    "text": " sits",
    "startMs": 35840,
    "endMs": 36220,
    "timestampMs": 36030,
    "confidence": 1.0
  },
  {
    "text": " at",
    "startMs": 36220,
    "endMs": 36400,
    "timestampMs": 36310,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 36400,
    "endMs": 36480,
    "timestampMs": 36440,
    "confidence": 1.0
  },
  {
    "text": " center.",
    "startMs": 36480,
    "endMs": 36700,
    "timestampMs": 36590,
    "confidence": 1.0
  },
  {
    "text": "When",
    "startMs": 38200,
    "endMs": 38260,
    "timestampMs": 38230,
    "confidence": 1.0
  },
  {
    "text": " each",
    "startMs": 38260,
    "endMs": 38460,
    "timestampMs": 38360,
    "confidence": 1.0
  },
  {
    "text": " ticket",
    "startMs": 38460,
    "endMs": 38780,
    "timestampMs": 38620,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 38780,
    "endMs": 39100,
    "timestampMs": 38940,
    "confidence": 1.0
  },
  {
    "text": " viewed",
    "startMs": 39100,
    "endMs": 39300,
    "timestampMs": 39200,
    "confidence": 1.0
  },
  {
    "text": " alone,",
    "startMs": 39300,
    "endMs": 39760,
    "timestampMs": 39530,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 40320,
    "endMs": 40400,
    "timestampMs": 40360,
    "confidence": 1.0
  },
  {
    "text": " wider",
    "startMs": 40400,
    "endMs": 40620,
    "timestampMs": 40510,
    "confidence": 1.0
  },
  {
    "text": " impact",
    "startMs": 40620,
    "endMs": 41120,
    "timestampMs": 40870,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 41120,
    "endMs": 41480,
    "timestampMs": 41300,
    "confidence": 1.0
  },
  {
    "text": " easy",
    "startMs": 41480,
    "endMs": 41720,
    "timestampMs": 41600,
    "confidence": 1.0
  },
  {
    "text": " to",
    "startMs": 41720,
    "endMs": 42040,
    "timestampMs": 41880,
    "confidence": 1.0
  },
  {
    "text": " miss.",
    "startMs": 42040,
    "endMs": 42240,
    "timestampMs": 42140,
    "confidence": 1.0
  },
  {
    "text": " Teams",
    "startMs": 43360,
    "endMs": 43420,
    "timestampMs": 43390,
    "confidence": 1.0
  },
  {
    "text": " must",
    "startMs": 43360,
    "endMs": 43580,
    "timestampMs": 43470,
    "confidence": 1.0
  },
  {
    "text": " manually",
    "startMs": 43580,
    "endMs": 43920,
    "timestampMs": 43750,
    "confidence": 1.0
  },
  {
    "text": " trace",
    "startMs": 43920,
    "endMs": 44520,
    "timestampMs": 44220,
    "confidence": 1.0
  },
  {
    "text": " links,",
    "startMs": 44520,
    "endMs": 44800,
    "timestampMs": 44660,
    "confidence": 1.0
  },
  {
    "text": " identify",
    "startMs": 45260,
    "endMs": 45680,
    "timestampMs": 45470,
    "confidence": 1.0
  },
  {
    "text": " ownership",
    "startMs": 45680,
    "endMs": 46260,
    "timestampMs": 45970,
    "confidence": 1.0
  },
  {
    "text": " gaps,",
    "startMs": 46260,
    "endMs": 46720,
    "timestampMs": 46490,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 47120,
    "endMs": 47220,
    "timestampMs": 47170,
    "confidence": 1.0
  },
  {
    "text": " work",
    "startMs": 47220,
    "endMs": 47420,
    "timestampMs": 47320,
    "confidence": 1.0
  },
  {
    "text": " out",
    "startMs": 47420,
    "endMs": 47620,
    "timestampMs": 47520,
    "confidence": 1.0
  },
  {
    "text": " what",
    "startMs": 47620,
    "endMs": 47880,
    "timestampMs": 47750,
    "confidence": 1.0
  },
  {
    "text": " else",
    "startMs": 47880,
    "endMs": 48080,
    "timestampMs": 47980,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 48080,
    "endMs": 48260,
    "timestampMs": 48170,
    "confidence": 1.0
  },
  {
    "text": " waiting.",
    "startMs": 48260,
    "endMs": 48460,
    "timestampMs": 48360,
    "confidence": 1.0
  },
  {
    "text": "ShipSignal",
    "startMs": 50400,
    "endMs": 50880,
    "timestampMs": 50640,
    "confidence": 1.0
  },
  {
    "text": " makes",
    "startMs": 50880,
    "endMs": 51260,
    "timestampMs": 51070,
    "confidence": 1.0
  },
  {
    "text": " that",
    "startMs": 51260,
    "endMs": 51480,
    "timestampMs": 51370,
    "confidence": 1.0
  },
  {
    "text": " investigation",
    "startMs": 51480,
    "endMs": 52140,
    "timestampMs": 51810,
    "confidence": 1.0
  },
  {
    "text": " visible.",
    "startMs": 52140,
    "endMs": 52740,
    "timestampMs": 52440,
    "confidence": 1.0
  },
  {
    "text": " It",
    "startMs": 53540,
    "endMs": 53600,
    "timestampMs": 53570,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 53600,
    "endMs": 53740,
    "timestampMs": 53670,
    "confidence": 1.0
  },
  {
    "text": " an",
    "startMs": 53740,
    "endMs": 53860,
    "timestampMs": 53800,
    "confidence": 1.0
  },
  {
    "text": " Engineering",
    "startMs": 53860,
    "endMs": 54280,
    "timestampMs": 54070,
    "confidence": 1.0
  },
  {
    "text": " Risk",
    "startMs": 54280,
    "endMs": 54960,
    "timestampMs": 54620,
    "confidence": 1.0
  },
  {
    "text": " Command",
    "startMs": 54960,
    "endMs": 55280,
    "timestampMs": 55120,
    "confidence": 1.0
  },
  {
    "text": " Center",
    "startMs": 55280,
    "endMs": 55800,
    "timestampMs": 55540,
    "confidence": 1.0
  },
  {
    "text": " for",
    "startMs": 55800,
    "endMs": 55980,
    "timestampMs": 55890,
    "confidence": 1.0
  },
  {
    "text": " Jira,",
    "startMs": 55980,
    "endMs": 56460,
    "timestampMs": 56220,
    "confidence": 1.0
  },
  {
    "text": " built",
    "startMs": 56820,
    "endMs": 57180,
    "timestampMs": 57000,
    "confidence": 1.0
  },
  {
    "text": " to",
    "startMs": 57180,
    "endMs": 57360,
    "timestampMs": 57270,
    "confidence": 1.0
  },
  {
    "text": " help",
    "startMs": 57360,
    "endMs": 57540,
    "timestampMs": 57450,
    "confidence": 1.0
  },
  {
    "text": " teams",
    "startMs": 57540,
    "endMs": 57900,
    "timestampMs": 57720,
    "confidence": 1.0
  },
  {
    "text": " detect",
    "startMs": 57900,
    "endMs": 58380,
    "timestampMs": 58140,
    "confidence": 1.0
  },
  {
    "text": " risk,",
    "startMs": 58380,
    "endMs": 58920,
    "timestampMs": 58650,
    "confidence": 1.0
  },
  {
    "text": " understand",
    "startMs": 59200,
    "endMs": 59640,
    "timestampMs": 59420,
    "confidence": 1.0
  },
  {
    "text": " dependencies,",
    "startMs": 59640,
    "endMs": 60440,
    "timestampMs": 60040,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 61300,
    "endMs": 61360,
    "timestampMs": 61330,
    "confidence": 1.0
  },
  {
    "text": " choose",
    "startMs": 61320,
    "endMs": 61540,
    "timestampMs": 61430,
    "confidence": 1.0
  },
  {
    "text": " a",
    "startMs": 61540,
    "endMs": 61800,
    "timestampMs": 61670,
    "confidence": 1.0
  },
  {
    "text": " practical",
    "startMs": 61800,
    "endMs": 62240,
    "timestampMs": 62020,
    "confidence": 1.0
  },
  {
    "text": " next",
    "startMs": 62240,
    "endMs": 62540,
    "timestampMs": 62390,
    "confidence": 1.0
  },
  {
    "text": " step.",
    "startMs": 62540,
    "endMs": 62920,
    "timestampMs": 62730,
    "confidence": 1.0
  },
  {
    "text": "ShipSignal",
    "startMs": 64600,
    "endMs": 65060,
    "timestampMs": 64830,
    "confidence": 1.0
  },
  {
    "text": " brings",
    "startMs": 65060,
    "endMs": 65440,
    "timestampMs": 65250,
    "confidence": 1.0
  },
  {
    "text": " together",
    "startMs": 65440,
    "endMs": 65920,
    "timestampMs": 65680,
    "confidence": 1.0
  },
  {
    "text": " available",
    "startMs": 65920,
    "endMs": 66360,
    "timestampMs": 66140,
    "confidence": 1.0
  },
  {
    "text": " Jira",
    "startMs": 66360,
    "endMs": 66980,
    "timestampMs": 66670,
    "confidence": 1.0
  },
  {
    "text": " issue",
    "startMs": 66980,
    "endMs": 67320,
    "timestampMs": 67150,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 67320,
    "endMs": 67580,
    "timestampMs": 67450,
    "confidence": 1.0
  },
  {
    "text": " relationship",
    "startMs": 67580,
    "endMs": 68020,
    "timestampMs": 67800,
    "confidence": 1.0
  },
  {
    "text": " data,",
    "startMs": 68020,
    "endMs": 68640,
    "timestampMs": 68330,
    "confidence": 1.0
  },
  {
    "text": " normalizes",
    "startMs": 69440,
    "endMs": 70000,
    "timestampMs": 69720,
    "confidence": 1.0
  },
  {
    "text": " it",
    "startMs": 70000,
    "endMs": 70240,
    "timestampMs": 70120,
    "confidence": 1.0
  },
  {
    "text": " into",
    "startMs": 70240,
    "endMs": 70460,
    "timestampMs": 70350,
    "confidence": 1.0
  },
  {
    "text": " a",
    "startMs": 70460,
    "endMs": 70580,
    "timestampMs": 70520,
    "confidence": 1.0
  },
  {
    "text": " dependency",
    "startMs": 70580,
    "endMs": 70900,
    "timestampMs": 70740,
    "confidence": 1.0
  },
  {
    "text": " graph,",
    "startMs": 70900,
    "endMs": 71480,
    "timestampMs": 71190,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 71760,
    "endMs": 72200,
    "timestampMs": 71980,
    "confidence": 1.0
  },
  {
    "text": " evaluates",
    "startMs": 72200,
    "endMs": 72640,
    "timestampMs": 72420,
    "confidence": 1.0
  },
  {
    "text": " explicit",
    "startMs": 72640,
    "endMs": 73240,
    "timestampMs": 72940,
    "confidence": 1.0
  },
  {
    "text": " risk",
    "startMs": 73240,
    "endMs": 73600,
    "timestampMs": 73420,
    "confidence": 1.0
  },
  {
    "text": " rules.",
    "startMs": 73600,
    "endMs": 73980,
    "timestampMs": 73790,
    "confidence": 1.0
  },
  {
    "text": " It",
    "startMs": 74820,
    "endMs": 74880,
    "timestampMs": 74850,
    "confidence": 1.0
  },
  {
    "text": " traces",
    "startMs": 74860,
    "endMs": 75200,
    "timestampMs": 75030,
    "confidence": 1.0
  },
  {
    "text": " downstream",
    "startMs": 75200,
    "endMs": 75640,
    "timestampMs": 75420,
    "confidence": 1.0
  },
  {
    "text": " exposure,",
    "startMs": 75640,
    "endMs": 76660,
    "timestampMs": 76150,
    "confidence": 1.0
  },
  {
    "text": " keeps",
    "startMs": 77360,
    "endMs": 77480,
    "timestampMs": 77420,
    "confidence": 1.0
  },
  {
    "text": " evidence",
    "startMs": 77480,
    "endMs": 77960,
    "timestampMs": 77720,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 77960,
    "endMs": 78280,
    "timestampMs": 78120,
    "confidence": 1.0
  },
  {
    "text": " source",
    "startMs": 78280,
    "endMs": 78540,
    "timestampMs": 78410,
    "confidence": 1.0
  },
  {
    "text": " provenance",
    "startMs": 78540,
    "endMs": 79200,
    "timestampMs": 78870,
    "confidence": 1.0
  },
  {
    "text": " visible,",
    "startMs": 79200,
    "endMs": 79520,
    "timestampMs": 79360,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 80160,
    "endMs": 80220,
    "timestampMs": 80190,
    "confidence": 1.0
  },
  {
    "text": " generates",
    "startMs": 80200,
    "endMs": 80640,
    "timestampMs": 80420,
    "confidence": 1.0
  },
  {
    "text": " ranked,",
    "startMs": 80640,
    "endMs": 81160,
    "timestampMs": 80900,
    "confidence": 1.0
  },
  {
    "text": " read-only",
    "startMs": 81160,
    "endMs": 82220,
    "timestampMs": 81690,
    "confidence": 1.0
  },
  {
    "text": " recovery",
    "startMs": 82220,
    "endMs": 82620,
    "timestampMs": 82420,
    "confidence": 1.0
  },
  {
    "text": " recommendations.",
    "startMs": 82620,
    "endMs": 83260,
    "timestampMs": 82940,
    "confidence": 1.0
  },
  {
    "text": "Now",
    "startMs": 85400,
    "endMs": 85540,
    "timestampMs": 85470,
    "confidence": 1.0
  },
  {
    "text": " let's",
    "startMs": 85540,
    "endMs": 85880,
    "timestampMs": 85710,
    "confidence": 1.0
  },
  {
    "text": " see",
    "startMs": 85880,
    "endMs": 86060,
    "timestampMs": 85970,
    "confidence": 1.0
  },
  {
    "text": " it",
    "startMs": 86060,
    "endMs": 86180,
    "timestampMs": 86120,
    "confidence": 1.0
  },
  {
    "text": " in",
    "startMs": 86180,
    "endMs": 86260,
    "timestampMs": 86220,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 86260,
    "endMs": 86320,
    "timestampMs": 86290,
    "confidence": 1.0
  },
  {
    "text": " product.",
    "startMs": 86320,
    "endMs": 86600,
    "timestampMs": 86460,
    "confidence": 1.0
  },
  {
    "text": " First,",
    "startMs": 87780,
    "endMs": 87840,
    "timestampMs": 87810,
    "confidence": 1.0
  },
  {
    "text": " check",
    "startMs": 87860,
    "endMs": 88220,
    "timestampMs": 88040,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 88220,
    "endMs": 88380,
    "timestampMs": 88300,
    "confidence": 1.0
  },
  {
    "text": " data",
    "startMs": 88380,
    "endMs": 88580,
    "timestampMs": 88480,
    "confidence": 1.0
  },
  {
    "text": " source",
    "startMs": 88580,
    "endMs": 88920,
    "timestampMs": 88750,
    "confidence": 1.0
  },
  {
    "text": " shown",
    "startMs": 88920,
    "endMs": 89320,
    "timestampMs": 89120,
    "confidence": 1.0
  },
  {
    "text": " on",
    "startMs": 89320,
    "endMs": 89520,
    "timestampMs": 89420,
    "confidence": 1.0
  },
  {
    "text": " screen.",
    "startMs": 89520,
    "endMs": 89860,
    "timestampMs": 89690,
    "confidence": 1.0
  },
  {
    "text": " This",
    "startMs": 90640,
    "endMs": 90720,
    "timestampMs": 90680,
    "confidence": 1.0
  },
  {
    "text": " walkthrough",
    "startMs": 90720,
    "endMs": 91340,
    "timestampMs": 91030,
    "confidence": 1.0
  },
  {
    "text": " uses",
    "startMs": 91340,
    "endMs": 91680,
    "timestampMs": 91510,
    "confidence": 1.0
  },
  {
    "text": " recorded",
    "startMs": 91680,
    "endMs": 92160,
    "timestampMs": 91920,
    "confidence": 1.0
  },
  {
    "text": " Replay",
    "startMs": 92160,
    "endMs": 92500,
    "timestampMs": 92330,
    "confidence": 1.0
  },
  {
    "text": " data,",
    "startMs": 92500,
    "endMs": 93060,
    "timestampMs": 92780,
    "confidence": 1.0
  },
  {
    "text": " clearly",
    "startMs": 93360,
    "endMs": 93640,
    "timestampMs": 93500,
    "confidence": 1.0
  },
  {
    "text": " labeled",
    "startMs": 93640,
    "endMs": 94140,
    "timestampMs": 93890,
    "confidence": 1.0
  },
  {
    "text": " on",
    "startMs": 94140,
    "endMs": 94400,
    "timestampMs": 94270,
    "confidence": 1.0
  },
  {
    "text": " screen.",
    "startMs": 94400,
    "endMs": 94740,
    "timestampMs": 94570,
    "confidence": 1.0
  },
  {
    "text": " Then",
    "startMs": 95660,
    "endMs": 95720,
    "timestampMs": 95690,
    "confidence": 1.0
  },
  {
    "text": " open",
    "startMs": 95700,
    "endMs": 95960,
    "timestampMs": 95830,
    "confidence": 1.0
  },
  {
    "text": " KAN-4",
    "startMs": 95960,
    "endMs": 97120,
    "timestampMs": 96540,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 97120,
    "endMs": 97400,
    "timestampMs": 97260,
    "confidence": 1.0
  },
  {
    "text": " inspect",
    "startMs": 97400,
    "endMs": 97760,
    "timestampMs": 97580,
    "confidence": 1.0
  },
  {
    "text": " its",
    "startMs": 97760,
    "endMs": 98020,
    "timestampMs": 97890,
    "confidence": 1.0
  },
  {
    "text": " risk",
    "startMs": 98020,
    "endMs": 98220,
    "timestampMs": 98120,
    "confidence": 1.0
  },
  {
    "text": " assessment.",
    "startMs": 98220,
    "endMs": 98560,
    "timestampMs": 98390,
    "confidence": 1.0
  },
  {
    "text": "Select",
    "startMs": 100200,
    "endMs": 100420,
    "timestampMs": 100310,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 100420,
    "endMs": 100660,
    "timestampMs": 100540,
    "confidence": 1.0
  },
  {
    "text": " upstream",
    "startMs": 100660,
    "endMs": 100840,
    "timestampMs": 100750,
    "confidence": 1.0
  },
  {
    "text": " blocker.",
    "startMs": 100840,
    "endMs": 101480,
    "timestampMs": 101160,
    "confidence": 1.0
  },
  {
    "text": " KAN-5",
    "startMs": 102360,
    "endMs": 103040,
    "timestampMs": 102700,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 103040,
    "endMs": 103260,
    "timestampMs": 103150,
    "confidence": 1.0
  },
  {
    "text": " still",
    "startMs": 103260,
    "endMs": 103480,
    "timestampMs": 103370,
    "confidence": 1.0
  },
  {
    "text": " To",
    "startMs": 103480,
    "endMs": 103660,
    "timestampMs": 103570,
    "confidence": 1.0
  },
  {
    "text": " Do,",
    "startMs": 103660,
    "endMs": 103860,
    "timestampMs": 103760,
    "confidence": 1.0
  },
  {
    "text": " High",
    "startMs": 103860,
    "endMs": 104420,
    "timestampMs": 104140,
    "confidence": 1.0
  },
  {
    "text": " priority,",
    "startMs": 104420,
    "endMs": 105100,
    "timestampMs": 104760,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 105100,
    "endMs": 105520,
    "timestampMs": 105310,
    "confidence": 1.0
  },
  {
    "text": " unassigned.",
    "startMs": 105520,
    "endMs": 106200,
    "timestampMs": 105860,
    "confidence": 1.0
  },
  {
    "text": " Follow",
    "startMs": 107140,
    "endMs": 107260,
    "timestampMs": 107200,
    "confidence": 1.0
  },
  {
    "text": " its",
    "startMs": 107260,
    "endMs": 107460,
    "timestampMs": 107360,
    "confidence": 1.0
  },
  {
    "text": " Blocks",
    "startMs": 107460,
    "endMs": 107720,
    "timestampMs": 107590,
    "confidence": 1.0
  },
  {
    "text": " link",
    "startMs": 107720,
    "endMs": 108120,
    "timestampMs": 107920,
    "confidence": 1.0
  },
  {
    "text": " into",
    "startMs": 108120,
    "endMs": 108320,
    "timestampMs": 108220,
    "confidence": 1.0
  },
  {
    "text": " KAN-4,",
    "startMs": 108320,
    "endMs": 109360,
    "timestampMs": 108840,
    "confidence": 1.0
  },
  {
    "text": " then",
    "startMs": 109780,
    "endMs": 109980,
    "timestampMs": 109880,
    "confidence": 1.0
  },
  {
    "text": " follow",
    "startMs": 109980,
    "endMs": 110360,
    "timestampMs": 110170,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 110360,
    "endMs": 110580,
    "timestampMs": 110470,
    "confidence": 1.0
  },
  {
    "text": " next",
    "startMs": 110580,
    "endMs": 110780,
    "timestampMs": 110680,
    "confidence": 1.0
  },
  {
    "text": " edge",
    "startMs": 110780,
    "endMs": 111100,
    "timestampMs": 110940,
    "confidence": 1.0
  },
  {
    "text": " to",
    "startMs": 111100,
    "endMs": 111360,
    "timestampMs": 111230,
    "confidence": 1.0
  },
  {
    "text": " KAN-6.",
    "startMs": 111360,
    "endMs": 112300,
    "timestampMs": 111830,
    "confidence": 1.0
  },
  {
    "text": " The",
    "startMs": 113000,
    "endMs": 113140,
    "timestampMs": 113070,
    "confidence": 1.0
  },
  {
    "text": " chain",
    "startMs": 113140,
    "endMs": 113380,
    "timestampMs": 113260,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 113380,
    "endMs": 113700,
    "timestampMs": 113540,
    "confidence": 1.0
  },
  {
    "text": " now",
    "startMs": 113700,
    "endMs": 113960,
    "timestampMs": 113830,
    "confidence": 1.0
  },
  {
    "text": " visible,",
    "startMs": 113960,
    "endMs": 114220,
    "timestampMs": 114090,
    "confidence": 1.0
  },
  {
    "text": " not",
    "startMs": 114800,
    "endMs": 114980,
    "timestampMs": 114890,
    "confidence": 1.0
  },
  {
    "text": " buried",
    "startMs": 114980,
    "endMs": 115380,
    "timestampMs": 115180,
    "confidence": 1.0
  },
  {
    "text": " across",
    "startMs": 115380,
    "endMs": 115660,
    "timestampMs": 115520,
    "confidence": 1.0
  },
  {
    "text": " separate",
    "startMs": 115660,
    "endMs": 116220,
    "timestampMs": 115940,
    "confidence": 1.0
  },
  {
    "text": " tickets.",
    "startMs": 116220,
    "endMs": 116500,
    "timestampMs": 116360,
    "confidence": 1.0
  },
  {
    "text": "Open",
    "startMs": 118200,
    "endMs": 118460,
    "timestampMs": 118330,
    "confidence": 1.0
  },
  {
    "text": " Risk",
    "startMs": 118460,
    "endMs": 118840,
    "timestampMs": 118650,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 118840,
    "endMs": 119100,
    "timestampMs": 118970,
    "confidence": 1.0
  },
  {
    "text": " Evidence.",
    "startMs": 119100,
    "endMs": 119480,
    "timestampMs": 119290,
    "confidence": 1.0
  },
  {
    "text": " Here,",
    "startMs": 120400,
    "endMs": 120580,
    "timestampMs": 120490,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 120840,
    "endMs": 121040,
    "timestampMs": 120940,
    "confidence": 1.0
  },
  {
    "text": " assessment",
    "startMs": 121040,
    "endMs": 121400,
    "timestampMs": 121220,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 121400,
    "endMs": 121760,
    "timestampMs": 121580,
    "confidence": 1.0
  },
  {
    "text": " not",
    "startMs": 121760,
    "endMs": 121940,
    "timestampMs": 121850,
    "confidence": 1.0
  },
  {
    "text": " just",
    "startMs": 121940,
    "endMs": 122220,
    "timestampMs": 122080,
    "confidence": 1.0
  },
  {
    "text": " a",
    "startMs": 122220,
    "endMs": 122380,
    "timestampMs": 122300,
    "confidence": 1.0
  },
  {
    "text": " red",
    "startMs": 122380,
    "endMs": 122560,
    "timestampMs": 122470,
    "confidence": 1.0
  },
  {
    "text": " label.",
    "startMs": 122560,
    "endMs": 122960,
    "timestampMs": 122760,
    "confidence": 1.0
  },
  {
    "text": " You",
    "startMs": 123500,
    "endMs": 123660,
    "timestampMs": 123580,
    "confidence": 1.0
  },
  {
    "text": " can",
    "startMs": 123660,
    "endMs": 123800,
    "timestampMs": 123730,
    "confidence": 1.0
  },
  {
    "text": " inspect",
    "startMs": 123800,
    "endMs": 124080,
    "timestampMs": 123940,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 124080,
    "endMs": 124380,
    "timestampMs": 124230,
    "confidence": 1.0
  },
  {
    "text": " rules",
    "startMs": 124380,
    "endMs": 124700,
    "timestampMs": 124540,
    "confidence": 1.0
  },
  {
    "text": " that",
    "startMs": 124700,
    "endMs": 125020,
    "timestampMs": 124860,
    "confidence": 1.0
  },
  {
    "text": " fired,",
    "startMs": 125020,
    "endMs": 125300,
    "timestampMs": 125160,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 125880,
    "endMs": 125940,
    "timestampMs": 125910,
    "confidence": 1.0
  },
  {
    "text": " linked",
    "startMs": 125920,
    "endMs": 126140,
    "timestampMs": 126030,
    "confidence": 1.0
  },
  {
    "text": " records",
    "startMs": 126140,
    "endMs": 126560,
    "timestampMs": 126350,
    "confidence": 1.0
  },
  {
    "text": " behind",
    "startMs": 126560,
    "endMs": 127040,
    "timestampMs": 126800,
    "confidence": 1.0
  },
  {
    "text": " them,",
    "startMs": 127040,
    "endMs": 127420,
    "timestampMs": 127230,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 127800,
    "endMs": 127940,
    "timestampMs": 127870,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 127940,
    "endMs": 128020,
    "timestampMs": 127980,
    "confidence": 1.0
  },
  {
    "text": " missing",
    "startMs": 128020,
    "endMs": 128260,
    "timestampMs": 128140,
    "confidence": 1.0
  },
  {
    "text": " context",
    "startMs": 128260,
    "endMs": 128800,
    "timestampMs": 128530,
    "confidence": 1.0
  },
  {
    "text": " that",
    "startMs": 128800,
    "endMs": 129200,
    "timestampMs": 129000,
    "confidence": 1.0
  },
  {
    "text": " still",
    "startMs": 129200,
    "endMs": 129460,
    "timestampMs": 129330,
    "confidence": 1.0
  },
  {
    "text": " needs",
    "startMs": 129460,
    "endMs": 129780,
    "timestampMs": 129620,
    "confidence": 1.0
  },
  {
    "text": " attention.",
    "startMs": 129780,
    "endMs": 130120,
    "timestampMs": 129950,
    "confidence": 1.0
  },
  {
    "text": "Next,",
    "startMs": 132000,
    "endMs": 132280,
    "timestampMs": 132140,
    "confidence": 1.0
  },
  {
    "text": " Recovery",
    "startMs": 132500,
    "endMs": 132900,
    "timestampMs": 132700,
    "confidence": 1.0
  },
  {
    "text": " turns",
    "startMs": 132900,
    "endMs": 133300,
    "timestampMs": 133100,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 133300,
    "endMs": 133540,
    "timestampMs": 133420,
    "confidence": 1.0
  },
  {
    "text": " analysis",
    "startMs": 133540,
    "endMs": 133860,
    "timestampMs": 133700,
    "confidence": 1.0
  },
  {
    "text": " into",
    "startMs": 133860,
    "endMs": 134380,
    "timestampMs": 134120,
    "confidence": 1.0
  },
  {
    "text": " four",
    "startMs": 134380,
    "endMs": 134680,
    "timestampMs": 134530,
    "confidence": 1.0
  },
  {
    "text": " ranked",
    "startMs": 134680,
    "endMs": 135020,
    "timestampMs": 134850,
    "confidence": 1.0
  },
  {
    "text": " actions:",
    "startMs": 135020,
    "endMs": 135560,
    "timestampMs": 135290,
    "confidence": 1.0
  },
  {
    "text": " resolve",
    "startMs": 136240,
    "endMs": 136500,
    "timestampMs": 136370,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 136500,
    "endMs": 136740,
    "timestampMs": 136620,
    "confidence": 1.0
  },
  {
    "text": " central",
    "startMs": 136740,
    "endMs": 137080,
    "timestampMs": 136910,
    "confidence": 1.0
  },
  {
    "text": " blocker,",
    "startMs": 137080,
    "endMs": 137440,
    "timestampMs": 137260,
    "confidence": 1.0
  },
  {
    "text": " assign",
    "startMs": 138020,
    "endMs": 138220,
    "timestampMs": 138120,
    "confidence": 1.0
  },
  {
    "text": " ownership,",
    "startMs": 138220,
    "endMs": 138680,
    "timestampMs": 138450,
    "confidence": 1.0
  },
  {
    "text": " recheck",
    "startMs": 139480,
    "endMs": 139780,
    "timestampMs": 139630,
    "confidence": 1.0
  },
  {
    "text": " downstream",
    "startMs": 139780,
    "endMs": 140220,
    "timestampMs": 140000,
    "confidence": 1.0
  },
  {
    "text": " work,",
    "startMs": 140220,
    "endMs": 140680,
    "timestampMs": 140450,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 141140,
    "endMs": 141200,
    "timestampMs": 141170,
    "confidence": 1.0
  },
  {
    "text": " confirm",
    "startMs": 141180,
    "endMs": 141540,
    "timestampMs": 141360,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 141540,
    "endMs": 141860,
    "timestampMs": 141700,
    "confidence": 1.0
  },
  {
    "text": " missing",
    "startMs": 141860,
    "endMs": 142120,
    "timestampMs": 141990,
    "confidence": 1.0
  },
  {
    "text": " dependency",
    "startMs": 142120,
    "endMs": 142700,
    "timestampMs": 142410,
    "confidence": 1.0
  },
  {
    "text": " context.",
    "startMs": 142700,
    "endMs": 143260,
    "timestampMs": 142980,
    "confidence": 1.0
  },
  {
    "text": " The",
    "startMs": 144220,
    "endMs": 144280,
    "timestampMs": 144250,
    "confidence": 1.0
  },
  {
    "text": " plan",
    "startMs": 144260,
    "endMs": 144540,
    "timestampMs": 144400,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 144540,
    "endMs": 144920,
    "timestampMs": 144730,
    "confidence": 1.0
  },
  {
    "text": " read-only.",
    "startMs": 144920,
    "endMs": 145820,
    "timestampMs": 145370,
    "confidence": 1.0
  },
  {
    "text": " ShipSignal",
    "startMs": 145820,
    "endMs": 146720,
    "timestampMs": 146270,
    "confidence": 1.0
  },
  {
    "text": " does",
    "startMs": 146720,
    "endMs": 146960,
    "timestampMs": 146840,
    "confidence": 1.0
  },
  {
    "text": " not",
    "startMs": 146960,
    "endMs": 147180,
    "timestampMs": 147070,
    "confidence": 1.0
  },
  {
    "text": " change",
    "startMs": 147180,
    "endMs": 147680,
    "timestampMs": 147430,
    "confidence": 1.0
  },
  {
    "text": " Jira",
    "startMs": 147680,
    "endMs": 148060,
    "timestampMs": 147870,
    "confidence": 1.0
  },
  {
    "text": " issues.",
    "startMs": 148060,
    "endMs": 148280,
    "timestampMs": 148170,
    "confidence": 1.0
  },
  {
    "text": "Finally,",
    "startMs": 150200,
    "endMs": 150520,
    "timestampMs": 150360,
    "confidence": 1.0
  },
  {
    "text": " run",
    "startMs": 150680,
    "endMs": 150960,
    "timestampMs": 150820,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 150960,
    "endMs": 151180,
    "timestampMs": 151070,
    "confidence": 1.0
  },
  {
    "text": " five-day",
    "startMs": 151180,
    "endMs": 151780,
    "timestampMs": 151480,
    "confidence": 1.0
  },
  {
    "text": " exposure",
    "startMs": 151780,
    "endMs": 152180,
    "timestampMs": 151980,
    "confidence": 1.0
  },
  {
    "text": " simulation",
    "startMs": 152180,
    "endMs": 152760,
    "timestampMs": 152470,
    "confidence": 1.0
  },
  {
    "text": " for",
    "startMs": 152760,
    "endMs": 153300,
    "timestampMs": 153030,
    "confidence": 1.0
  },
  {
    "text": " KAN-5.",
    "startMs": 153300,
    "endMs": 154160,
    "timestampMs": 153730,
    "confidence": 1.0
  },
  {
    "text": " The",
    "startMs": 154900,
    "endMs": 154980,
    "timestampMs": 154940,
    "confidence": 1.0
  },
  {
    "text": " baseline",
    "startMs": 154980,
    "endMs": 155240,
    "timestampMs": 155110,
    "confidence": 1.0
  },
  {
    "text": " shows",
    "startMs": 155240,
    "endMs": 155740,
    "timestampMs": 155490,
    "confidence": 1.0
  },
  {
    "text": " two",
    "startMs": 155740,
    "endMs": 156100,
    "timestampMs": 155920,
    "confidence": 1.0
  },
  {
    "text": " exposed",
    "startMs": 156100,
    "endMs": 156540,
    "timestampMs": 156320,
    "confidence": 1.0
  },
  {
    "text": " items;",
    "startMs": 156540,
    "endMs": 157180,
    "timestampMs": 156860,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 157840,
    "endMs": 157900,
    "timestampMs": 157870,
    "confidence": 1.0
  },
  {
    "text": " hypothetical",
    "startMs": 157860,
    "endMs": 158060,
    "timestampMs": 157960,
    "confidence": 1.0
  },
  {
    "text": " shows",
    "startMs": 158060,
    "endMs": 158820,
    "timestampMs": 158440,
    "confidence": 1.0
  },
  {
    "text": " two",
    "startMs": 158820,
    "endMs": 159160,
    "timestampMs": 158990,
    "confidence": 1.0
  },
  {
    "text": " as",
    "startMs": 159160,
    "endMs": 159380,
    "timestampMs": 159270,
    "confidence": 1.0
  },
  {
    "text": " well.",
    "startMs": 159380,
    "endMs": 159580,
    "timestampMs": 159480,
    "confidence": 1.0
  },
  {
    "text": " KAN-4",
    "startMs": 160460,
    "endMs": 161120,
    "timestampMs": 160790,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 161120,
    "endMs": 161380,
    "timestampMs": 161250,
    "confidence": 1.0
  },
  {
    "text": " one",
    "startMs": 161380,
    "endMs": 161580,
    "timestampMs": 161480,
    "confidence": 1.0
  },
  {
    "text": " hop",
    "startMs": 161580,
    "endMs": 161860,
    "timestampMs": 161720,
    "confidence": 1.0
  },
  {
    "text": " away",
    "startMs": 161860,
    "endMs": 162140,
    "timestampMs": 162000,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 162140,
    "endMs": 162640,
    "timestampMs": 162390,
    "confidence": 1.0
  },
  {
    "text": " KAN-6",
    "startMs": 162640,
    "endMs": 163460,
    "timestampMs": 163050,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 163460,
    "endMs": 163700,
    "timestampMs": 163580,
    "confidence": 1.0
  },
  {
    "text": " two.",
    "startMs": 163700,
    "endMs": 163960,
    "timestampMs": 163830,
    "confidence": 1.0
  },
  {
    "text": " No",
    "startMs": 164800,
    "endMs": 164860,
    "timestampMs": 164830,
    "confidence": 1.0
  },
  {
    "text": " release",
    "startMs": 164800,
    "endMs": 165020,
    "timestampMs": 164910,
    "confidence": 1.0
  },
  {
    "text": " date",
    "startMs": 165020,
    "endMs": 165460,
    "timestampMs": 165240,
    "confidence": 1.0
  },
  {
    "text": " is",
    "startMs": 165460,
    "endMs": 165700,
    "timestampMs": 165580,
    "confidence": 1.0
  },
  {
    "text": " invented.",
    "startMs": 165700,
    "endMs": 165860,
    "timestampMs": 165780,
    "confidence": 1.0
  },
  {
    "text": "ShipSignal",
    "startMs": 167800,
    "endMs": 168340,
    "timestampMs": 168070,
    "confidence": 1.0
  },
  {
    "text": " turns",
    "startMs": 168340,
    "endMs": 168660,
    "timestampMs": 168500,
    "confidence": 1.0
  },
  {
    "text": " scattered",
    "startMs": 168660,
    "endMs": 169180,
    "timestampMs": 168920,
    "confidence": 1.0
  },
  {
    "text": " signals",
    "startMs": 169180,
    "endMs": 169680,
    "timestampMs": 169430,
    "confidence": 1.0
  },
  {
    "text": " into",
    "startMs": 169680,
    "endMs": 170000,
    "timestampMs": 169840,
    "confidence": 1.0
  },
  {
    "text": " a",
    "startMs": 170000,
    "endMs": 170120,
    "timestampMs": 170060,
    "confidence": 1.0
  },
  {
    "text": " clearer",
    "startMs": 170120,
    "endMs": 170300,
    "timestampMs": 170210,
    "confidence": 1.0
  },
  {
    "text": " path:",
    "startMs": 170300,
    "endMs": 170840,
    "timestampMs": 170570,
    "confidence": 1.0
  },
  {
    "text": " detect,",
    "startMs": 171480,
    "endMs": 171620,
    "timestampMs": 171550,
    "confidence": 1.0
  },
  {
    "text": " trace,",
    "startMs": 172100,
    "endMs": 172300,
    "timestampMs": 172200,
    "confidence": 1.0
  },
  {
    "text": " simulate,",
    "startMs": 173240,
    "endMs": 173300,
    "timestampMs": 173270,
    "confidence": 1.0
  },
  {
    "text": " recommend,",
    "startMs": 173800,
    "endMs": 173960,
    "timestampMs": 173880,
    "confidence": 1.0
  },
  {
    "text": " and",
    "startMs": 174360,
    "endMs": 174420,
    "timestampMs": 174390,
    "confidence": 1.0
  },
  {
    "text": " explain.",
    "startMs": 174400,
    "endMs": 174780,
    "timestampMs": 174590,
    "confidence": 1.0
  },
  {
    "text": " See",
    "startMs": 175740,
    "endMs": 175800,
    "timestampMs": 175770,
    "confidence": 1.0
  },
  {
    "text": " the",
    "startMs": 175760,
    "endMs": 175900,
    "timestampMs": 175830,
    "confidence": 1.0
  },
  {
    "text": " risk",
    "startMs": 175900,
    "endMs": 176180,
    "timestampMs": 176040,
    "confidence": 1.0
  },
  {
    "text": " before",
    "startMs": 176180,
    "endMs": 176480,
    "timestampMs": 176330,
    "confidence": 1.0
  },
  {
    "text": " it",
    "startMs": 176480,
    "endMs": 176880,
    "timestampMs": 176680,
    "confidence": 1.0
  },
  {
    "text": " becomes",
    "startMs": 176880,
    "endMs": 177180,
    "timestampMs": 177030,
    "confidence": 1.0
  },
  {
    "text": " your",
    "startMs": 177180,
    "endMs": 177480,
    "timestampMs": 177330,
    "confidence": 1.0
  },
  {
    "text": " release",
    "startMs": 177480,
    "endMs": 177780,
    "timestampMs": 177630,
    "confidence": 1.0
  },
  {
    "text": " surprise.",
    "startMs": 177780,
    "endMs": 178140,
    "timestampMs": 177960,
    "confidence": 1.0
  }
];
