# Matched day/night entrance pacing — 30 October 2026

The user noticed that the daylight entrance felt slower than the night version and asked for both to follow the night pace. Both players already used the same 4.8-second active-progress clock. Eight baseline Chromium runs (1440px desktop and 390px phone, two per theme/profile) finished in approximately 5.25–5.32 seconds including preparation and the white handoff; elapsed playback time was not the source of the difference.

Inspection of the original, unmodified source videos showed different authored camera/door trajectories: the night doorway starts opening around native frame 80, while the daylight doorway waits until approximately frame 96. The films also have different white-light tails.

`src/lib/menara-timing.ts` maps the daylight footage onto corresponding night landmarks with a continuous monotone cubic. The night source keeps its existing timing:

| Shared night timeline | Daylight native frame | Visual phase |
| --- | --- | --- |
| Opening through 20% | Unchanged normalized progress | Shared idle plate and framing settlement |
| 60 / 142 | 60 / 143 | Approach to the pavilion |
| 80 / 142 | 96 / 143 | First opening of the central door |
| 100 / 142 | 110 / 143 | Bright, open doorway |
| 135 / 142 | 128 / 143 | Near-white light |
| 100% | Final native frame | Existing exact-white handoff |

These landmarks are visual correspondences between two separately generated films, not pixel-identical poses. Both button and manual scroll/swipe/keyboard inputs use the shared timeline. Camera framing continues to follow the frame actually painted. The button clock remains 4.8 seconds of active progress and still waits for each requested frame; its three-frame maximum step is now enforced after mapping, in native-frame space. Delayed decoding extends elapsed playback rather than jumping ahead.

No source frames, resolutions, compression quality, caches, renderer work limits, white overlay timing or content/nav gate were changed. The native 2.4-second reverse films and bounded reverse fallback remain on their original native timelines, ending on the same frame zero and crop. The mapper applies only to forward entry.

`tests/menara-pacing.spec.ts` checks monotonicity/endpoints, corresponding phases, the native-frame cap under normal and long rendering steps, and actual button, wheel/touch, white-gate and reverse journeys in desktop and phone contexts. Existing platform tests continue to cover native return continuity and slower-frame recovery.

## Verification results

All four pacing cases passed: two timing/invariant checks and the desktop/phone browser journeys. Each browser journey exercises both themes with button playback, wheel or native touch input, the exact-white boundary, and two native returns to frame zero. Native frames remain bounded to at most three per automatic advance; content and navigation remain gated through white.

Production-preview Chromium measurements at 1440px desktop and 390px phone, taken serially on the same workstation, confirm the first door-opening phases now coincide. Times below are measured from the first moving native frame, at daylight frame 96 / night frame 80. Before values show the range of two baseline runs; after values show one production run per profile/theme.

| Profile | Light before | Dark before | Light after | Dark after |
| --- | --- | --- | --- | --- |
| Desktop | 3,149–3,160ms | 2,592–2,644ms | 2,660ms | 2,646ms |
| Phone | 3,168–3,178ms | 2,641–2,657ms | 2,663ms | 2,667ms |

The previous approximately half-second daylight delay is reduced to 14ms on desktop and 4ms on phone in these runs. Total click-to-content time remains approximately 5.25–5.29 seconds, including loading preparation and the white handoff. These are local emulated-browser measurements, not guarantees for every physical device or network; the decoder intentionally holds safely when frames are delayed.
