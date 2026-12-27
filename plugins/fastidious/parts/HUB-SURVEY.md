# Codrops Creative Hub survey

Source: [Codrops Creative Hub, all demos made at Codrops](https://tympanus.net/codrops/hub/all/codrops/), read 22 November 2026: 15 pages, **555 demos**, each with a GitHub repository. 363 are in the `codrops` organisation (MIT unless a repository says otherwise); 192 are by guest authors in their own repositories (licence read per repository); about 150 are WebGL, WebGPU, React Three Fiber or shader work; 29 are small "Sketch" studies.

## How the hub is worked through

Newest first, in intake runs of about ten. Each candidate goes through the five gates in `README.md`; resemblance to other sites is never a reason to reject. WebGL and WebGPU candidates are batched for a real-GPU review, because the headless check uses software rendering and is unfair to 3D. jQuery-era demos (roughly the oldest 150) are read for ideas, not code.

## Reviewed so far: 43

- Runs 001 to 004 (30): see `INTAKE-LOG.md`.
- Run 007 (3 from the hub): ScrollBasedLayoutAnimations became `scroll-formation`; TextCharacterAnimations was held; DepthScrollEffects and BreakingGlassTransitions were batched for a real-GPU review. See `INTAKE-LOG.md`.
- Run 006 (10): ContextAwareLogoAnimationScroll, PushGridItems, TextRepetitionEffect and astro-shop-view-transitions became parts; TextCharacterAnimations, LineTextHoverAnimations, HoverPreviewMiniMap, SlicedTextEffect, IntroGridMotionTransition and AntoineW/Codrops-GSAP-Scroll are cloned, licence-checked (all MIT) and queued for gating; TextCharacterAnimations was gated in run 007, the other five move to run 008.

## Queue for run 008 and after (DOM and GSAP, newest first)

Hover Animations for Terminal-like Typography (likely a hover mode for `scramble`), Hover Preview with Mini Map, On-Scroll Sliced Text, Hover Motion Intro, Choreographing Kinetic Typography on Scroll (guest, MIT), Balloon Button, Grid Item Reveal on Hover, Reflection Scroll, Dynamic Tooltip Reveal, Image Layer Animations with Clip-Path, Grid Item Hover Effect, On-Scroll Perspective Grid, Grid Flow, Text Block Transitions, On-Scroll SVG Filter Effect, Sliced Image Hover, Gooey Cursor, Gradient Mask Hover, Image Tiles Menu, Grid View Switch, Fullscreen Clip, More On-Scroll Typography, Tooltip to Gallery, Inline Layout Switch, Unreveal Effects, Smooth Panel Scroll, On-Scroll View Switch, Menu to Grid, Perspective Glitch Hover, Fullscreen Scrolling Slideshow, and the guest DOM demos (Atelier UI, Museum of Motion, Sticky Grid Scroll, Infinite Parallax Scroll, Grid Layout Transitions with Flip, Dual Wave Text, Telescope Zoom, Palmer's Draggable Grid, Infinite Layers Grid, Accessible WebGL Text).

## Batched for a real-GPU review

The newest WebGL and WebGPU demos first: Breaking Glass Transitions, Depth Scroll Effects, three-drape (guest library, Apache-2.0), Gooey Sticky Menu, Inline Hover Reveals, Lookbook Hover Effects, Seam Transitions, DomGL Cloth, Paper × domgl, Infinite Canvas, Dithering Shader, Bayer Dithering Backgrounds, Progressive Blur, Risograph Printing, Shape Lens Blur, plus the two held from run 004 (3DStackMotion, RotatingOnScrollAnimations).
