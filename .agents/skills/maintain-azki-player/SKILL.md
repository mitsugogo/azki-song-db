---
name: maintain-azki-player
description: Implement, debug, and verify the shared YouTube player in AZKi Song Database. Use for main/mini transitions, route changes, song or video changes, playback position, volume, mute, and related state transitions.
---

# Maintain the shared player

Identify how the video, playback position, playing/paused state, volume, mute, and display target should change across the requested interaction, then fix that transition.

## Implementation entry points

- `src/app/components/SharedYouTubePlayer.tsx`: shared iframe, display slots, source handoff, and ready delivery.
- `src/app/components/MainPlayer.tsx`, `MiniPlayer.tsx`, `YouTubePlayer.tsx`: display targets, controls, and IFrame API integration.
- `src/app/hook/useGlobalPlayer.tsx`, `usePageTransition.tsx`: global state and leaving `/watch`.
- `src/app/hook/usePlayerLifecycle.tsx`, `usePlayerControls.tsx`, `usePlayerControlsApi.tsx`, `usePlayerVolume.tsx`: initialization, playback/seek, volume, and persistence.

Read the root `AGENTS.md`, target tests, and relevant installed Next.js guides before implementation. Locate the layer that already owns the behavior instead of duplicating synchronization elsewhere.

## Investigation and implementation decisions

1. Record the initial state and interaction sequence. Distinguish video ID, song start time, URL `t`, and live player time.
2. Select the relevant transitions and compare expected with observed behavior:
   - Main to mini, mini to main, and leaving `/watch`.
   - Another song in the same video, another video, and explicit player recreation.
   - Playing versus paused, before versus after initial ready.
   - Volume changes, mute, restored values, and cross-tab changes when relevant.
3. Preserve the same iframe when changing display targets. The current implementation keeps it in a fixed host that follows the slot rectangle. Avoid reloads caused by reparenting the iframe or introducing a second player.
4. Preserve the separate roles of `sourceId`, `videoId`, and `playerKey`. Distinguish same-video source handoff from explicit recreation for the same source. Keep ready redelivery after a handler returns `false` and preserve `isSharedPlayerHandoff`; do not synthesize another statechange during handoff.
5. Prefer live player time when available to construct `/watch?t=` on maximize. Do not seek to the initial start time on every display transition or introduce a reciprocal seek loop.
6. Use the persistence/application path in `usePlayerVolume`. Check that reading and writing state do not trigger each other repeatedly. Compare close behavior and temporary source disappearance during navigation with the existing lifecycle.

When changing embed size, visibility, autoplay, native controls, or Referer behavior, also apply `implement-youtube-compliance` when available. Otherwise check the relevant sections of the official [minimum functionality requirements](https://developers.google.com/youtube/terms/required-minimum-functionality) and [IFrame API](https://developers.google.com/youtube/iframe_api_reference). Check those requirements separately from this site's state transitions.

## Verification

- Display targets and ready handoff: `src/app/components/__tests__/SharedYouTubePlayer.test.tsx`.
- Navigation: `src/app/hook/__tests__/usePageTransition.test.tsx` and `useGlobalPlayer.test.tsx`.
- Controls and volume: `MainPlayer.test.tsx`, `MiniPlayer.test.tsx`, `YouTubePlayer.test.tsx`, and nearby tests for the changed player hooks.

Run relevant cases and verify behavior such as iframe preservation and the absence of unintended seek/play calls. Mocked success does not prove real video playback. Limit browser/E2E checks to user requests or behavior that cannot be verified otherwise.

Report the corrected interaction sequence, preserved state, test results, and what remains unverified with real videos or browsers.
