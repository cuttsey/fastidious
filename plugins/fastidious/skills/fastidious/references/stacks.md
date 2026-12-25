# Fitting a build to the project's stack

Look at what the project uses before writing anything: `package.json`, the config files, the folder names. Keep its router, styling and components. Read only the section you need, and check a fast-moving API against the installed version's own documentation.

## The rule for every web framework

The scene is one browser-only component. It gets a canvas, calls `mountStage`, and calls `destroy()` when it leaves. Words stay in the framework's own server-rendered markup, with `data-chapter` on each section, so the page is readable before any script runs. Install `three` from npm in place of the import map, copy `scene-stage.js` into the source tree, and load it with a dynamic `import()` so it never delays the first paint.

## React and Next.js

```jsx
'use client';
import { useEffect, useRef } from 'react';
export function Stage({ children }) {
  const canvas = useRef(null), track = useRef(null);
  useEffect(() => {
    let stage, gone = false;
    Promise.all([import('./scene-stage.js'), import('./chapters.js')]).then(([{ mountStage }, { chapters }]) => {
      if (!gone) stage = mountStage({ canvas: canvas.current, track: track.current, chapters: chapters() });
    });
    return () => { gone = true; stage?.destroy(); };
  }, []);
  return <><canvas ref={canvas} aria-hidden="true" className="stage" /><main ref={track}>{children}</main></>;
}
```

- `chapters` is a function, because Strict Mode mounts twice and a layer belongs to one stage.
- Sections can stay server components, passed as `children`. Never put the scroll position in React state: read `--t` in CSS, or use `onFrame` with a ref.
- With shadcn/ui or Tailwind, put the build's colours, type and easing in the theme's variables first, then restyle each component you use. An unstyled default is a tell.
- If the project already uses React Three Fiber, keep it, and take the lighting, poses and transitions as recipes.

## Vue and Nuxt

Mount in `onMounted`, call `destroy()` in `onBeforeUnmount`, and keep the stage in a plain variable, never a `ref`: a reactive proxy round three's objects breaks them and is slow. In Nuxt, name the file `Stage.client.vue`, or wrap only the canvas in `<ClientOnly>`, so the words are still rendered on the server.

## Svelte and SvelteKit

`onMount(() => { ...; return () => stage?.destroy(); })` with the dynamic import inside. Use `$state.raw` or a plain variable for the stage. `onMount` never runs on the server.

## Astro, and plain HTML

Put it in a `<script>` in the component. Astro bundles it. With view transitions on, mount on `astro:page-load` and destroy on `astro:before-swap`. Plain HTML needs only the import map from the starter page.

## Angular

Mount in `afterNextRender`, outside Angular's zone if the project uses one (`NgZone.runOutsideAngular`), and call `destroy()` through `DestroyRef`.

## Site builders: Webflow, Framer, WordPress, Shopify

Host `scene-stage.js`, the scene file and the media as assets. Add one embed holding the canvas, and one module script before `</body>`. Put `data-chapter` on the builder's own sections, so the client can still edit the words. Shopify: make it a theme section with settings for text and media, and mount on `shopify:section:load`. WordPress: a block or enqueued module script, never pasted into the editor.

## React Native and Expo

`scene-stage` needs a browser. Build the same scene from native parts: Reanimated for the scroll clock and springs, React Native Skia for parallax, shaders and film frames, `expo-video` for footage, and React Three Fiber's native build for an object to turn. Read `accessibilityReduceMotion`, use the platform's haptics for contact, and test on a real mid-range phone.

## SwiftUI

`ScrollView` with `.scrollTransition` and `.visualEffect` for parallax; `.layerEffect` and `.distortionEffect` with Metal shaders for glass, water and ink; RealityKit or SceneKit for objects; `sensoryFeedback` for contact. Keep Dynamic Type, VoiceOver and Reduce Motion working.

## Jetpack Compose

`graphicsLayer` driven by scroll state read inside the lambda, so nothing recomposes; `RuntimeShader` (Android 13 and later) for materials, with a drawn fallback; Media3 for film; Filament or SceneView for objects. Read the system's animator duration scale and font scale.

## Desktop toolkits: WPF, WinUI, JavaFX, Qt

Composition and shader effects exist in each (Win2D and the Composition API, JavaFX `PerspectiveCamera`, Qt Quick 3D and `ShaderEffect`). Fastidious has no tested code for these. Apply the direction, colour, type and interface rules, and say that the motion work there is unproven.
