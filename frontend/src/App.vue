<template>
  <div id="app">

  <!-- Dynamic Environment Background (Deep blue-graphite void) -->
  <div class="page-background">
    <div class="vignette"></div>
  </div>

  <!-- Volumetric Atmospheric Haze (Kills pure digital black) -->
  <div class="volumetric-haze"></div>

  <!-- Film Grain Overlay (Awwwards cinematic 35mm texture) -->
  <div class="film-grain"></div>

    <!-- Smoky frosted blob (Pure CSS mask + backdrop-filter) -->
    <div class="smoke-blob" ref="frostBgRef"></div>

    <!-- The chamber's spec card: opens on the right when a chamber is clicked, so the chamber itself stays in view on the left -->
    <div class="info-block" ref="textPanelRef" @pointerenter="isPointerInPanel = true" @pointerleave="isPointerInPanel = false">
      <button class="info-close-btn" type="button" data-cursor="" aria-label="Close" @click="closePanel">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1 1L11 11M1 11L11 1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
      <div class="info-index"><i></i>{{ activeChamberData.index }} <span>/ 03 · {{ activeChamberData.subtitle }}</span></div>
      <h2 class="info-title"><small>ENVISYS</small><span v-html="hy(activeChamberData.model)"></span></h2>
      <div class="info-stat"><small>Temperature range</small><b>{{ activeChamberData.tempRange }}</b></div>
      <p class="info-desc">{{ activeChamberData.desc }}</p>
      <dl class="info-specs">
        <div v-for="sp in [activeChamberData.spec1, activeChamberData.spec2]" :key="sp"><dt>{{ sp.split(': ')[0] }}</dt><dd>{{ sp.split(': ')[1] }}</dd></div>
      </dl>
      <a class="info-cta" :href="activeChamberData.href" data-cursor="">View the series <svg viewBox="0 0 10 10"><path d="M1 9L9 1M3 1h6v6" fill="none" stroke="currentColor" stroke-width="1.4" /></svg></a>
    </div>

    <!-- EXACT ICOMAT PRELOADER -->
    <Preloader @complete="onPreloaderComplete" />

    <!-- EXACT ICOMAT NAVBAR & BRAND LOGO -->
    <Navbar ref="navbarRef" @build-click="handleBuildClick" />
    <ScrollBar />
    <ContactPanel :open="contactOpen" @close="contactOpen = false" />

    <!-- EXACT ICOMAT HERO OVERLAY (TITLE, PARAGRAPH, SCROLL PILL) -->
    <HeroOverlay ref="heroOverlayRef" @scroll-down="onScrollDown" />

    <!-- PHASE 2 TELEMETRY CALLOUTS (Shooting Lines & Targeted Components) -->
    <TelemetryCallouts ref="telemetryCalloutsRef" />

    <!-- PHASE 3 FLEET OVERVIEW (Dotted Lines, Tactical Badges & Specification Matrix) -->
    <FleetOverview 
      ref="fleetOverviewRef" 
      @select-unit="openChamberModal" 
      @unit-hover="onFleetUnitHover"
    />

    <!-- PHASE 4 TYPOGRAPHY (3D "We are ..." statement over the chamber dive) -->
    <PhaseFourText />

    <!-- PHASE 4 INTERIOR TAKEOVER (statement lit word-by-word on scroll) -->
    <ChamberStatement />

    <!-- Persistent temperature gauge: enters with us, stays while the page scrolls past it -->
    <TempGauge ref="tempGaugeRef" />

    <!-- After the chamber: one scrolling column (trust → autonomy → call to action → footer),
         with the cold blue lifting into white and clearing to a pale tint on the way -->
    <TrustSection @build="handleBuildClick" />

    <div id="__layout"><div id="scroller" class="layout" data-v-314f53c6><main class="layout__page" data-v-314f53c6><div class="main-page" data-v-314f53c6><div class="start-screen-wrapper" data-v-34202237><div class="start-screen night-mode" ref="startScreenRef" data-v-34202237><div class="start-screen__canvas-wrapper" data-v-741cd722 data-v-34202237>

  <!-- FIXED CANVAS WRAP -->
  <div class="canvas-fixed-wrap">    <TresCanvas v-if="sceneOn" ref="tresCanvasRef" window-size :clear-color="'#050609'" :clear-alpha="1" :tone-mapping="THREE.NeutralToneMapping" :tone-mapping-exposure="1.12" :pixel-ratio="pixelRatio" :antialias="!lowEnd" power-preference="high-performance">
      <TresPerspectiveCamera ref="cameraRef" :fov="30" :near="0.5" :far="250" />
      
      <!-- Fog (Soft cold bluish-ash atmospheric gallery void, slightly brightened) -->
      <TresFog :args="['#050609', 38, 160]" />

      <!-- Gentle Global Ambient Base Light (Brightened to lift deep shadow values) -->
      <TresAmbientLight :intensity="lean ? 1.15 : 0.8" color="#d8dee8" />

      <!-- Environment Lighting (Brightened studio illumination with crisp metallic reflections) -->
      <Environment v-if="!lean" :background="false" :environment-intensity="0.72" :frames="1" :resolution="256">
        <!-- Overhead luminous ceiling flood centered directly over chamber (cold bluish-ash tint) -->
        <Lightformer :intensity="5.8" :position="[0, tunnelH - 2.5, 0]" :scale="[8, 12, 1]" :rotation="[-Math.PI/2, 0, 0]" color="#fff7ee" />
        <!-- Rear Top Rim Lightformer: cuts metallic outlines along top bevels -->
        <Lightformer :intensity="6.8" :position="[0, 3.8, -3.5]" :scale="[6, 0.5, 1]" color="#d9e4f5" />
        <!-- Left & Right Kickers -->
        <Lightformer :intensity="5.0" :position="[-3.8, 1, -1.5]" :scale="[0.4, 7, 1]" :rotation="[0, Math.PI/3, 0]" color="#bccbe2" />
        <Lightformer :intensity="5.0" :position="[3.8, 1, -1.5]" :scale="[0.4, 7, 1]" :rotation="[0, -Math.PI/3, 0]" color="#bccbe2" />
      </Environment>

      <!-- Background 3D Text Effect (ENVISYS in Monument Extended, the brand face with Seamless Looping Video Inside) -->
      <TresGroup ref="bgTextGroupRef" :position="[0, 5.1, -15]" :scale="scrollProxy.textScale * textK">
        <!-- Solid white base text for guaranteed legibility -->
        <TresText
          ref="bgTextRef"
          text="ENVISYS"
          font="/fonts/MonumentExtended-Ultrabold.woff"
          :fontSize="9.5"
          :letterSpacing="0.02"
          color="white"
          :fillOpacity="0.75"
          :clipRect="textClipRect"
          anchorX="center"
          anchorY="middle"
          cast-shadow
        />
        <!-- Seamless dual-buffer video overlays (A and B smoothly crossfade at the seam) -->
        <TresText
          v-if="textVideoMatA"
          ref="bgTextVideoRefA"
          text="ENVISYS"
          font="/fonts/MonumentExtended-Ultrabold.woff"
          :fontSize="9.5"
          :letterSpacing="0.02"
          :material="textVideoMatA"
          :clipRect="textClipRect"
          anchorX="center"
          anchorY="middle"
          :position="[0, 0, 0.04]"
        />
        <TresText
          v-if="textVideoMatB"
          ref="bgTextVideoRefB"
          text="ENVISYS"
          font="/fonts/MonumentExtended-Ultrabold.woff"
          :fontSize="9.5"
          :letterSpacing="0.02"
          :material="textVideoMatB"
          :clipRect="textClipRect"
          anchorX="center"
          anchorY="middle"
          :position="[0, 0, 0.041]"
        />
      </TresGroup>

      <!-- PHASE 4 HEADLINE: lives in the scene (camera flies between the words, floor reflects them) -->
      <TresGroup ref="p4GroupRef" :visible="false">
        <TresText
          v-for="w in p4Words"
          :key="w.text"
          :text="w.text"
          font="/fonts/MonumentExtended-Regular.woff"
          :fontSize="0.9"
          :letterSpacing="-0.035"
          :material="w.mat"
          :anchorX="w.anchor"
          anchorY="middle"
          :position="w.pos"
          :rotation="[0, w.rotY, 0]"
        />
      </TresGroup>

      <!-- Clean Studio Rim & Key Lights (Brightened cold bluish ash) -->
      <!-- High rear grazing directional light for clean metallic silhouette -->
      <TresDirectionalLight :position="[0, 5.5, -4]" :intensity="5.2" color="#d6e3f6" />
      <!-- Left & Right grazing rim directional kickers -->
      <TresDirectionalLight :position="[-4.5, 3.5, -3]" :intensity="3.5" color="#c4d1e6" />
      <TresDirectionalLight :position="[4.5, 3.5, -3]" :intensity="3.5" color="#c4d1e6" />
      <!-- High-angle side fill lights (soft cold architectural bounce) -->
      <TresPointLight v-if="!lean" :position="[-4.5, 2.5, -2]" :intensity="3.8" color="#9db0cc" :distance="16" />
      <TresPointLight v-if="!lean" :position="[4.5, 2.5, -2]" :intensity="3.8" color="#9db0cc" :distance="16" />

      <!-- Side Wall Subtle Cold Bluish-Ash Ambient Fill -->
      <TresPointLight v-if="!lean" :position="[-tunnelW/2 + 2, 3, -4]" :intensity="3.0" color="#343c4c" :distance="38" />
      <TresPointLight v-if="!lean" :position="[tunnelW/2 - 2, 3, -4]" :intensity="3.0" color="#343c4c" :distance="38" />
      <TresPointLight v-if="!lean" :position="[-tunnelW/2 + 2, 3, 12]" :intensity="2.4" color="#2c3342" :distance="32" />
      <TresPointLight v-if="!lean" :position="[tunnelW/2 - 2, 3, 12]" :intensity="2.4" color="#2c3342" :distance="32" />

      <!-- Phase 3 Fleet Fill Lights (Evenly lit, no pure black faces) -->
      <TresPointLight v-if="!lean" ref="fleetL" :position="[-14, 2, 14]" :intensity="0" color="#e6ebf3" :distance="45" />
      <TresPointLight v-if="!lean" ref="fleetCenter" :position="[0, 2, 16]" :intensity="0" color="#e6ebf3" :distance="45" />
      <TresPointLight v-if="!lean" ref="fleetR" :position="[14, 2, 14]" :intensity="0" color="#e6ebf3" :distance="45" />

      <!-- Front key: a soft studio light from above the camera onto the hero chamber, so its white front reads bright against the dark
           tunnel (the rim lights above only catch its edges) -->
      <TresSpotLight :position="[0, 7.5, 13]" :angle="0.3" :penumbra="1" :intensity="140" color="#fff6ee" />

      <!-- Interactive Mouse Spotlight -->
      <TresSpotLight 
        ref="mouseSpotLightRef" 
        :angle="0.4" 
        :penumbra="1" 
        :intensity="spotlightIntensity" 
        color="#fff6ee"
      />

      <!-- Tunnel Scene -->
      <TresGroup ref="tunnelGroupRef">
        <!-- Floor (Dark polished industrial obsidian floor with clamped subtle highlights) -->
        <TresMesh :rotation="[-Math.PI/2, 0, 0]" :position="[0, -2.05, 0]">
          <TresPlaneGeometry :args="[tunnelW, tunnelD]" />
          <MeshReflectionMaterial 
            v-if="floorSeamMap && scrollProxy.transitionScale < 0.1"
            color="#08090c"
            :map="floorSeamMap"
            :metalness="0.12"
            :roughness="0.30"
            :key="reflRes"
            :resolution="reflRes"
            :blur="[220, 70]"
            :mixBlur="0.95"
            :mixStrength="0.42"
            :mirror="0.16"
            :depthScale="0"
            :fog="true"
          />
          <TresMeshStandardMaterial v-else-if="floorSeamMap" color="#08090c" :map="floorSeamMap" :metalness="0.15" :roughness="0.3" :fog="true" />
        </TresMesh>

        <!-- Ceiling (Industrial Aperture: heavy radial vignette light pool directly over the chamber) -->
        <TresMesh :rotation="[Math.PI/2, 0, 0]" :position="[0, tunnelH - 2.05, 0]">
          <TresPlaneGeometry :args="[tunnelW, tunnelD]" />
          <TresMeshStandardMaterial 
            v-if="ceilingGridMap && ceilingVignetteMap" 
            color="#05060a" 
            :map="ceilingGridMap" 
            :emissiveMap="ceilingVignetteMap" 
            emissive="#ffffff" 
            :emissiveIntensity="1.0" 
            :fog="true" 
          />
        </TresMesh>

        <!-- Left Wall (Architectural Concrete / Tadao Ando Monolithic Slabs) -->
        <TresMesh :rotation="[0, Math.PI/2, 0]" :position="[-tunnelW/2, (tunnelH/2) - 2.05, 0]" :visible="!isDebug">
          <TresPlaneGeometry :args="[tunnelD, tunnelH]" />
          <TresMeshStandardMaterial 
            v-if="wallNoiseMap && wallEmissiveMap" 
            color="#17191e" 
            :map="wallNoiseMap" 
            :emissiveMap="wallEmissiveMap" 
            emissive="#ffffff" 
            :emissiveIntensity="0.2" 
            :roughness="0.88" 
            :metalness="0.08" 
            :fog="true" 
          />
        </TresMesh>

        <!-- Right Wall (Architectural Concrete / Tadao Ando Monolithic Slabs) -->
        <TresMesh :rotation="[0, -Math.PI/2, 0]" :position="[tunnelW/2, (tunnelH/2) - 2.05, 0]" :visible="!isDebug">
          <TresPlaneGeometry :args="[tunnelD, tunnelH]" />
          <TresMeshStandardMaterial 
            v-if="wallNoiseMap && wallEmissiveMap" 
            color="#17191e" 
            :map="wallNoiseMap" 
            :emissiveMap="wallEmissiveMap" 
            emissive="#ffffff" 
            :emissiveIntensity="0.2" 
            :roughness="0.88" 
            :metalness="0.08" 
            :fog="true" 
          />
        </TresMesh>
      </TresGroup>

      <!-- Main Chamber Shadow (Render Once) -->
      <ContactShadows :position="[0, -2.04, 0]" :opacity="0.8" :blur="1.8" :resolution="512" :scale="10" :frames="1" />

      <!-- Main chamber group (Unit 02 in Phase 3) -->
      <TresGroup 
        ref="chamberGroupRef"
        @pointerdown="() => onChamberPointerDown(1)"
        @pointerup="() => onChamberPointerUp(1)"
        @pointerenter="() => onChamberHover(1)"
        @pointerleave="onChamberLeave"
      >
        <primitive v-if="chamberScene" :object="chamberScene" :scale="2.5" :position="[0, -2.05, 0]" />
      </TresGroup>

      <!-- Fleet clones (Unit 01 Left, Unit 03 Right) -->
      <TresGroup 
        ref="cloneARef"
        @pointerdown="() => onChamberPointerDown(0)"
        @pointerup="() => onChamberPointerUp(0)"
        @pointerenter="() => onChamberHover(0)"
        @pointerleave="onChamberLeave"
      >
        <primitive v-if="cloneA" :object="cloneA" :scale="2.5" :position="[0, -2.05, 0]" />
      </TresGroup>
      <TresGroup 
        ref="cloneBRef"
        @pointerdown="() => onChamberPointerDown(2)"
        @pointerup="() => onChamberPointerUp(2)"
        @pointerenter="() => onChamberHover(2)"
        @pointerleave="onChamberLeave"
      >
        <primitive v-if="cloneB" :object="cloneB" :scale="2.5" :position="[0, -2.05, 0]" />
      </TresGroup>

      <!-- Next-Scene Transition Chamber -->
      <TresGroup ref="transitionChamberRef">
        <primitive v-if="transitionChamber" :object="transitionChamber" :scale="2.5" :position="[0, -2.05, 0]" />
      </TresGroup>

      <!-- Chamber portal: a smoke "window" sitting exactly on the interior back wall -->
      <TresMesh v-if="portal" :position="portal.pos" :material="portalMat">
        <TresPlaneGeometry :args="portal.size" />
      </TresMesh>
      <!-- Cold smoke rolling out of the door as it opens -->
      <primitive :object="smokeGroup" />

      <!-- 3D Floating Dust Particles System -->
      <primitive v-if="dustPoints" :object="dustPoints" />
    </TresCanvas>

  </div><!-- /canvas-fixed-wrap -->

</div></div></div></div></main>
<component :is="Cursor" v-if="Cursor" />
</div></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import gsap from 'gsap'
import Lenis from 'lenis'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { MathUtils, Box3, Vector3, CanvasTexture, RepeatWrapping } from 'three'
import * as THREE from 'three'
import { screenUI } from './utils/chamberScene'
import { sliceWarm } from './utils/warm'
import { defaultFleetConfig } from './config/fleetConfig'
import { hy } from './config/verticals'
import { Environment, Lightformer, ContactShadows, MeshReflectionMaterial } from '@tresjs/cientos'
import { extend } from '@tresjs/core'
import { Text } from 'troika-three-text'
import Preloader from './components/Preloader.vue'
import Navbar from './components/Navbar.vue'
import ScrollBar from './components/ScrollBar.vue'
import ContactPanel from './components/ContactPanel.vue'
import HeroOverlay from './components/HeroOverlay.vue'
import TelemetryCallouts from './components/TelemetryCallouts.vue'
import FleetOverview from './components/FleetOverview.vue'
import PhaseFourText from './components/PhaseFourText.vue'
import ChamberStatement from './components/ChamberStatement.vue'
import TempGauge from './components/TempGauge.vue'
import TrustSection from './components/TrustSection.vue'
import { Cursor, lowEnd, chamberModel, tier } from './utils/device'
import { CH_FROM, chCascade } from './utils/splitChars'

extend({ Text })


// ── Phase 4 3D headline: per-glyph flip-up cascade, driven by p4 progress ──
function makeGlyphMat() {
  const uProg = { value: 0 }
  const uOut = { value: 0 }
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false, fog: false })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uProg = uProg
    shader.uniforms.uOut = uOut
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uProg;\nuniform float uOut;\nvarying float vP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float tw = max(uTroikaTotalBounds.z - uTroikaTotalBounds.x, 0.0001);
        float gn = clamp((aTroikaGlyphBounds.x - uTroikaTotalBounds.x) / tw, 0.0, 1.0);
        float pp = clamp((uProg - gn * 0.6) / 0.4, 0.0, 1.0);
        pp = 1.0 - pow(1.0 - pp, 3.0);
        float ang = (1.0 - pp) * -1.45;
        float py = aTroikaGlyphBounds.y - uTroikaPositionOffset.y;
        float dy = transformed.y - py;
        transformed.y = py + dy * cos(ang);
        transformed.z += dy * sin(ang);
        vP = pp * (1.0 - uOut);`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vP;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vP;')
  }
  return { mat, uProg, uOut }
}
// Two blocks flank the chamber (behind its front plane), left high / right low; as the camera
// dives in they stream off the sides in order — we pass them.
const p4Words = [
  { text: 'Built for', anchor: 'right', pos: [-2.5, 2.0, -1.5],  rotY: 0.18,  ...makeGlyphMat() },
  { text: 'extremes',  anchor: 'right', pos: [-2.5, 0.9, -1.5],  rotY: 0.18,  ...makeGlyphMat() },
  { text: 'Tested to', anchor: 'left',  pos: [2.5, 0.0, -1.5],   rotY: -0.18, ...makeGlyphMat() },
  { text: 'failure',   anchor: 'left',  pos: [2.5, -1.1, -1.5],  rotY: -0.18, ...makeGlyphMat() }
]
const p4 = { w0: 0, w1: 0, w2: 0, w3: 0, out: 0 }
const p4GroupRef = ref<any>(null)

// ── Chamber portal: moving smoke "window" on the interior back wall (Jesko-style, our palette) ──
const portal = shallowRef<{ pos: number[]; size: number[]; frontZ: number } | null>(null)
const tunnelGroupRef = ref<any>(null)
let lastPortalOnly = false
let portalCamZ = -0.3 // final camera z; recomputed from the model's real interior depth

const portalMat = new THREE.ShaderMaterial({
  transparent: true,
  toneMapped: false,
  uniforms: { uTime: { value: 0 }, uReveal: { value: 0 }, uCool: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    varying vec2 vUv;
    uniform float uTime, uReveal, uCool;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= 0.5; } return v; }
    void main(){
      float t = uTime * 0.05;
      float cool = clamp(uCool, 0.0, 1.0);

      // HOT: heat, not stripes. Domain-warped turbulence gives soft rising tongues of ember:
      // black → deep red → orange → amber, with a white-hot core where the heat is strongest.
      // As the chamber cools it lifts away upward while the blue rises.
      float lift = smoothstep(0.35, 0.8, cool);
      float yy = vUv.y - lift * 1.25;
      vec2 hp = vec2(vUv.x * 1.7, yy * 1.3);
      float w1 = fbm(hp * 1.5 + vec2(0.0, -t * 2.2));
      float w2 = fbm(hp * 2.6 + vec2(w1 * 1.9, w1 * 1.4 - t * 3.0));
      float shimmer = 0.5 + 0.5 * sin((yy * 9.0 - t * 14.0) + w2 * 6.0);
      float k = smoothstep(-0.1, 0.85, yy - 0.28 + (w2 - 0.5) * 0.95 + shimmer * 0.03);
      vec3 black  = vec3(0.006, 0.002, 0.0005);
      vec3 red    = vec3(0.62, 0.035, 0.01);
      vec3 orange = vec3(1.0, 0.36, 0.05);
      vec3 amber  = vec3(1.0, 0.58, 0.14);
      vec3 core   = vec3(1.0, 0.86, 0.55);
      vec3 hot = mix(black, red, smoothstep(0.0, 0.32, k));
      hot = mix(hot, orange, smoothstep(0.28, 0.62, k));
      hot = mix(hot, amber, smoothstep(0.6, 0.9, k));
      hot = mix(hot, core, smoothstep(0.88, 1.0, k) * (0.4 + 0.6 * w1));
      float x = vUv.x;

      // COLD: deep blue light rising from the bottom centre, with a few soft clouds in it
      float dist = length((vUv - vec2(0.5, -0.1)) * vec2(1.0, 2.4));
      float R = mix(0.0, 2.55, smoothstep(0.3, 1.0, cool));
      float bl = smoothstep(R, R - 0.95, dist);
      float cloud = fbm(vUv * vec2(2.4, 1.7) + vec2(t * 0.6, -t * 0.35));
      vec3 deep = vec3(0.0015, 0.004, 0.009);
      vec3 mid  = vec3(0.001, 0.075, 0.155);
      vec3 hi   = vec3(0.10, 0.36, 0.60);
      vec3 cold = mix(deep, mid, smoothstep(0.0, 0.6, bl));
      cold = mix(cold, hi, smoothstep(0.55, 1.0, bl) * (0.35 + 0.65 * cloud) * 0.3 * smoothstep(0.6, 1.0, cool));

      vec3 col = mix(hot, cold, smoothstep(0.0, 0.5, bl));
      col += (hash(vUv * 900.0 + uTime) - 0.5) * 0.006;           // dither: no banding

      // the window brightens up from the bottom as the door opens
      float a = smoothstep(0.0, 0.3, uReveal * 1.6 - (1.0 - vUv.y));
      gl_FragColor = vec4(col, a);
      #include <colorspace_fragment>
    }
  `
})
const camRight = new THREE.Vector3()
const camUp = new THREE.Vector3()
const pq = new THREE.Vector3()

function makePuffTexture() {
  // built from plain data, not a canvas: creating the page's first 2D canvas costs ~1 s and used to land on the preloader's logo
  const N = 128, px = new Float32Array(N * N)
  const add = (cx: number, cy: number, r: number, a0: number) => {
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(N, Math.ceil(cy + r)); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(N, Math.ceil(cx + r)); x++) {
        const d = Math.hypot(x - cx, y - cy) / r
        if (d < 1) px[y * N + x] += a0 * (1 - d)
      }
  }
  add(64, 64, 62, 0.9)
  for (let i = 0; i < 34; i++) add(20 + Math.random() * 88, 20 + Math.random() * 88, 10 + Math.random() * 26, 0.06 + Math.random() * 0.16)
  const data = new Uint8Array(N * N * 4)
  for (let i = 0; i < N * N; i++) { data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = 255; data[i * 4 + 3] = Math.min(255, px[i] * 255) }
  const t = new THREE.DataTexture(data, N, N)
  t.needsUpdate = true
  return t
}
const smokeGroup = new THREE.Group()
const puffTex = makePuffTexture()
const puffs = Array.from({ length: 28 }, () => {
  const mat = new THREE.SpriteMaterial({ map: puffTex, color: 0xddd4d0, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })
  const s = new THREE.Sprite(mat)
  smokeGroup.add(s)
  return { s, mat, off: new THREE.Vector3(), seed: Math.random(), v: 0.5 + Math.random() * 0.6, x: (Math.random() - 0.5) * 2.8, y: -1.95 + Math.random() * 1.0, size: 2.0 + Math.random() * 2.4, sway: Math.random() * 6.28 }
})



const tempGaugeRef = ref<any>(null)
const heroOverlayRef = ref<any>(null)
const telemetryCalloutsRef = ref<any>(null)
const fleetOverviewRef = ref<any>(null)
const navbarRef = ref<any>(null)

// --- 1. Transition Chamber Configuration ---
// Adjust these to control the duplicate chamber that arrives at the end
const transitionChamberArrivalDuration = 7; // Shortened speed (was implicit)
const transitionChamberStartZ = -30; // Starts far behind
// -------------------------------------------

// ── Info Panel State & GSAP Timeline ──────────────────────────────────────────
const isPanelOpen = ref(false)
const isPointerInPanel = ref(false)
const frostBgRef = ref<HTMLElement | null>(null)
const textPanelRef = ref<HTMLElement | null>(null)
const panelTl = gsap.timeline({ paused: true })

interface ChamberModalData {
  index: string
  model: string
  subtitle: string
  tempRange: string
  desc: string
  spec1: string
  spec2: string
  href: string
}

// the card is built from the same fleet data as the tags and spec strips (config/fleetConfig.ts), so they can never disagree
const SERIES_PAGE = ['/products/thermal-shock-chambers', '/products/environmental-test-chambers', '/products/benchtop-environmental-chamber']
const chamberModalList: Record<number, ChamberModalData> = Object.fromEntries(defaultFleetConfig.chambers.map((c, i) => [i,
  { index: c.order, model: c.model, subtitle: c.subtitle, tempRange: c.tempRange, desc: c.desc, spec1: c.spec1, spec2: c.spec2, href: SERIES_PAGE[i] }]))

const activeChamberData = ref<ChamberModalData>(chamberModalList[1])

function openChamberModal(idx: number) {
  if (chamberModalList[idx]) {
    activeChamberData.value = chamberModalList[idx]
  }
  openPanel(window.innerWidth / 2, window.innerHeight / 2)
}

// phones / touch devices: lighter 3D (smaller mirror, lower pixel ratio, no antialias), hero word sized to fit the narrow screen
const isMobile = ref(window.matchMedia('(max-width: 800px)').matches || window.matchMedia('(pointer: coarse)').matches)
const textK = isMobile.value ? 0.3 : 1
const textLift = isMobile.value ? 0.9 : 0
// Lighting for everyone: every extra light multiplies each shader's size, and on Windows (ANGLE/D3D) each of the ~15 programs then costs
// ~0.45 s to compile at first draw, even on a fast GPU. Fewer lights = no load delay anywhere, and the look is practically the same.
const lean = ref(true)
const pixelRatio = ref(1)
const isDebug = new URLSearchParams(window.location.search).get('debug') === 'lineup'

// Tunnel refs
const tunnelW = ref(20)
const tunnelH = ref(10)
const tunnelD = ref(100)
const wallNoiseMap = ref<any>(null)
const wallEmissiveMap = ref<any>(null)
const floorSeamMap = ref<any>(null)
const ceilingGridMap = ref<any>(null)
const ceilingVignetteMap = ref<any>(null)

function generateTextures() {
  // 1. Tadao Ando Architectural Cast Concrete Wall Texture (1024 x 1024)
  const wallCanvas = document.createElement('canvas')
  wallCanvas.width = 1024; wallCanvas.height = 1024
  const wCtx = wallCanvas.getContext('2d')!
  
  // Base architectural concrete tone (tinty cold bluish ash slate)
  wCtx.fillStyle = '#1b1e24'
  wCtx.fillRect(0, 0, 1024, 1024)
  
  // Natural fine aggregate concrete stippling with cold bluish-ash tone
  const wImg = wCtx.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < wImg.data.length; i += 4) {
    const v = 28 + Math.floor(Math.random() * 8)
    wImg.data[i] = v
    wImg.data[i+1] = v + 3
    wImg.data[i+2] = v + 4 // cold bluish-ash tint
    wImg.data[i+3] = 255
  }
  wCtx.putImageData(wImg, 0, 0)
  
  // Horizontal formwork joints (3 major monolithic slab seams)
  const horizontalSeams = [256, 512, 768]
  horizontalSeams.forEach(y => {
    // Reveal groove shadow
    wCtx.strokeStyle = 'rgba(7, 8, 11, 0.65)'
    wCtx.lineWidth = 3
    wCtx.beginPath(); wCtx.moveTo(0, y); wCtx.lineTo(1024, y); wCtx.stroke()
    // Concrete edge chamfer catchlight (cold ash highlight)
    wCtx.strokeStyle = 'rgba(222, 228, 238, 0.09)'
    wCtx.lineWidth = 1.5
    wCtx.beginPath(); wCtx.moveTo(0, y + 2); wCtx.lineTo(1024, y + 2); wCtx.stroke()
  })

  // Major vertical slab expansion joints (wide spacing = 12m wide bays)
  const verticalSeams = [512]
  verticalSeams.forEach(x => {
    wCtx.strokeStyle = 'rgba(7, 8, 11, 0.65)'
    wCtx.lineWidth = 3
    wCtx.beginPath(); wCtx.moveTo(x, 0); wCtx.lineTo(x, 1024); wCtx.stroke()
    wCtx.strokeStyle = 'rgba(222, 228, 238, 0.09)'
    wCtx.lineWidth = 1.5
    wCtx.beginPath(); wCtx.moveTo(x + 2, 0); wCtx.lineTo(x + 2, 1024); wCtx.stroke()
  })

  // Tadao Ando Signature Formwork Tie-Holes (P-con indentations)
  const tieX = [128, 384, 640, 896]
  const tieY = [64, 192, 320, 448, 576, 704, 832, 960]
  tieX.forEach(x => {
    tieY.forEach(y => {
      // Outer subtle shadow bevel
      wCtx.fillStyle = 'rgba(5, 6, 9, 0.45)'
      wCtx.beginPath(); wCtx.arc(x, y + 0.5, 4, 0, Math.PI * 2); wCtx.fill()
      // Recessed hole interior
      wCtx.fillStyle = '#0d0f13'
      wCtx.beginPath(); wCtx.arc(x, y, 3, 0, Math.PI * 2); wCtx.fill()
      // Tiny bottom rim catchlight
      wCtx.strokeStyle = 'rgba(222, 228, 238, 0.1)'
      wCtx.lineWidth = 1
      wCtx.beginPath(); wCtx.arc(x, y, 3, 0.2 * Math.PI, 0.8 * Math.PI); wCtx.stroke()
    })
  })

  // Smooth ambient occlusion at bottom (seamless junction with floor)
  const floorShadow = wCtx.createLinearGradient(0, 860, 0, 1024)
  floorShadow.addColorStop(0, 'rgba(0, 0, 0, 0)')
  floorShadow.addColorStop(1, 'rgba(5, 6, 9, 0.75)')
  wCtx.fillStyle = floorShadow
  wCtx.fillRect(0, 860, 1024, 164)

  const wallTex = new CanvasTexture(wallCanvas)
  wallTex.wrapS = wallTex.wrapT = RepeatWrapping
  wallTex.repeat.set(tunnelD.value / 12, 1) // 12-meter monolithic concrete slabs
  wallNoiseMap.value = wallTex

  // 1b. Wall Emissive Map (Ceiling Lightbox Grazing Wash with cold ash tone)
  const emissiveCanvas = document.createElement('canvas')
  emissiveCanvas.width = 1024; emissiveCanvas.height = 1024
  const eCtx = emissiveCanvas.getContext('2d')!
  eCtx.fillStyle = '#000000'
  eCtx.fillRect(0, 0, 1024, 1024)

  // Overhead lightbox grazing glow running down the top of the wall
  const eWash = eCtx.createLinearGradient(0, 0, 0, 320)
  eWash.addColorStop(0, 'rgba(226, 232, 242, 0.22)')
  eWash.addColorStop(0.5, 'rgba(190, 200, 218, 0.07)')
  eWash.addColorStop(1, 'rgba(0, 0, 0, 0)')
  eCtx.fillStyle = eWash
  eCtx.fillRect(0, 0, 1024, 320)

  const wallEmissiveTex = new CanvasTexture(emissiveCanvas)
  wallEmissiveTex.wrapS = wallEmissiveTex.wrapT = RepeatWrapping
  wallEmissiveTex.repeat.set(tunnelD.value / 12, 1)
  wallEmissiveMap.value = wallEmissiveTex

  // 2. Polished Architectural Concrete Floor Texture (512 x 512)
  const floorCanvas = document.createElement('canvas')
  floorCanvas.width = 512; floorCanvas.height = 512
  const fCtx = floorCanvas.getContext('2d')!
  fCtx.fillStyle = '#080a0e'
  fCtx.fillRect(0, 0, 512, 512)

  // Silky aggregate micro-texture
  const fImg = fCtx.getImageData(0, 0, 512, 512)
  for (let i = 0; i < fImg.data.length; i += 4) {
    const v = 14 + Math.floor(Math.random() * 5)
    fImg.data[i] = v
    fImg.data[i+1] = v + 1
    fImg.data[i+2] = v + 2
    fImg.data[i+3] = 255
  }
  fCtx.putImageData(fImg, 0, 0)

  // Architectural expansion joint border
  fCtx.strokeStyle = 'rgba(214, 222, 236, 0.035)'
  fCtx.lineWidth = 1
  fCtx.strokeRect(0, 0, 512, 512)

  const floorTex = new CanvasTexture(floorCanvas)
  floorTex.wrapS = floorTex.wrapT = RepeatWrapping
  floorTex.repeat.set(tunnelW.value / 8, tunnelD.value / 8) // 8-meter architectural bays
  floorSeamMap.value = floorTex

  // 3. Suspended Industrial Ceiling Grid (512 x 512)
  const ceilCanvas = document.createElement('canvas')
  ceilCanvas.width = 512; ceilCanvas.height = 512
  const cCtx = ceilCanvas.getContext('2d')!
  
  // Dark industrial structural steel T-bar frame
  cCtx.fillStyle = '#050a0b'
  cCtx.fillRect(0, 0, 512, 512)
  
  // Industrial diffuser panel with cold bluish ash gradient
  const cPanelGrad = cCtx.createRadialGradient(256, 256, 30, 256, 256, 240)
  cPanelGrad.addColorStop(0, '#d8e7e4')
  cPanelGrad.addColorStop(0.75, '#a8bcb8')
  cPanelGrad.addColorStop(1, '#566b68')
  cCtx.fillStyle = cPanelGrad
  // 12px dark structural flange border
  cCtx.fillRect(12, 12, 512 - 24, 512 - 24)

  const ceilTex = new CanvasTexture(ceilCanvas)
  ceilTex.wrapS = ceilTex.wrapT = RepeatWrapping
  ceilTex.repeat.set(tunnelW.value / 4, tunnelD.value / 4) // Clean 4m lightbox modules
  ceilingGridMap.value = ceilTex

  // 3b. Ceiling Heavy Radial Light Pool / Vignette Map (1024 x 1024, covers entire ceiling plane)
  // Pools intense focused light directly over the chamber, edges fade into total pitch-black void
  const ceilVignetteCanvas = document.createElement('canvas')
  ceilVignetteCanvas.width = 1024; ceilVignetteCanvas.height = 1024
  const cvCtx = ceilVignetteCanvas.getContext('2d')!
  cvCtx.fillStyle = '#000000'
  cvCtx.fillRect(0, 0, 1024, 1024)

  // Elliptical radial spotlight centered at 512, 512 (directly above X=0, Z=0)
  const ceilRadial = cvCtx.createRadialGradient(512, 512, 20, 512, 512, 420)
  ceilRadial.addColorStop(0, 'rgba(215, 235, 232, 1.0)')
  ceilRadial.addColorStop(0.18, 'rgba(190, 215, 212, 0.85)')
  ceilRadial.addColorStop(0.42, 'rgba(110, 135, 132, 0.35)')
  ceilRadial.addColorStop(0.65, 'rgba(30, 42, 44, 0.08)')
  ceilRadial.addColorStop(0.85, 'rgba(0, 0, 0, 0.0)')
  ceilRadial.addColorStop(1, 'rgba(0, 0, 0, 0.0)')
  cvCtx.fillStyle = ceilRadial
  cvCtx.fillRect(0, 0, 1024, 1024)

  const ceilVignetteTex = new CanvasTexture(ceilVignetteCanvas)
  ceilVignetteTex.wrapS = ceilVignetteTex.wrapT = THREE.ClampToEdgeWrapping
  ceilingVignetteMap.value = ceilVignetteTex
}

onMounted(() => {
  pixelRatio.value = lowEnd ? 1 : Math.min(window.devicePixelRatio || 1, isMobile.value ? 1.75 : 1.5)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    panelTl.to(frostBgRef.value, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
  } else {
    // Animates CSS variable for the mask radius to open the blob
    panelTl.to(frostBgRef.value, { '--radius': '2600px', duration: 0.8, ease: 'power3.out' }, 0)
  }
  
  // Stagger all child elements in the info block (starts at 0.2s)
  panelTl.fromTo('.info-block > *', 
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' },
    0.2
  )

  panelTl.eventCallback('onStart', () => {
    document.documentElement.classList.add('ci-open')
    if (textPanelRef.value) {
      textPanelRef.value.style.visibility = 'visible'
      textPanelRef.value.style.pointerEvents = 'auto'
    }
    if (frostBgRef.value) frostBgRef.value.style.pointerEvents = 'auto'
  })
  
  panelTl.eventCallback('onReverseComplete', () => {
    document.documentElement.classList.remove('ci-open')
    if (textPanelRef.value) {
      textPanelRef.value.style.visibility = 'hidden'
      textPanelRef.value.style.pointerEvents = 'none'
    }
    if (frostBgRef.value) frostBgRef.value.style.pointerEvents = 'none'
  })



})

function openPanel(cx: number, cy: number) {
  if (isPanelOpen.value) return
  isPanelOpen.value = true
  
  if (frostBgRef.value) {
    frostBgRef.value.style.setProperty('--cx', `${cx}px`)
    frostBgRef.value.style.setProperty('--cy', `${cy}px`)
  }
  
  panelTl.play()
}

function closePanel() {
  if (!isPanelOpen.value) return
  isPanelOpen.value = false
  document.documentElement.classList.remove('ci-open')
  panelTl.reverse()
}

function closePanelImmediate() {
  if (!isPanelOpen.value) return
  isPanelOpen.value = false
  document.documentElement.classList.remove('ci-open')
  panelTl.pause(0)
  if (textPanelRef.value) {
    textPanelRef.value.style.visibility = 'hidden'
    textPanelRef.value.style.pointerEvents = 'none'
  }
  if (frostBgRef.value) {
    frostBgRef.value.style.pointerEvents = 'none'
  }
}

// Global safety closes
window.addEventListener('resize', closePanelImmediate)
window.addEventListener('blur', closePanelImmediate)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePanel()
})

// Raycaster handlers for Chamber
let globalPointerX = window.innerWidth / 2
let globalPointerY = window.innerHeight / 2
let globalPointerDownX = 0
let globalPointerDownY = 0
let lastChamberClickTime = 0

window.addEventListener('pointerdown', (e) => {
  globalPointerDownX = e.clientX
  globalPointerDownY = e.clientY
})
window.addEventListener('pointermove', (e) => {
  globalPointerX = e.clientX
  globalPointerY = e.clientY
})

function onChamberPointerDown(_unitIdx: number) {
  // Tracked globally
}

function onChamberPointerUp(unitIdx: number) {
  const dx = globalPointerX - globalPointerDownX
  const dy = globalPointerY - globalPointerDownY
  const dist = Math.sqrt(dx * dx + dy * dy)
  
  if (dist < 15) { // Responsive threshold for click & touch
    lastChamberClickTime = performance.now()
    if (scrollProxy.cloneScale > 0.4) {
      // In Phase 3: clicking any chamber opens its Image 1 modal instantly!
      openChamberModal(unitIdx)
    } else if (unitIdx === 1 && !isPanelOpen.value) {
      // In Phase 1/2: open the hero telemetry panel
      openPanel(globalPointerX, globalPointerY)
    }
  }
}

const hoveredFleetUnit = ref<number | null>(null)

// Once the opaque pages cover the whole screen the 3D scene is invisible: stop rendering it and stop
// it catching hover/clicks (it used to open the ET950 panel from anywhere down the page).
const pageCovered = ref(false)
const tresCanvasRef = ref<any>(null)

let hoveredChamberIdx = -1

function onChamberHover(unitIdx: number) {
  hoveredChamberIdx = unitIdx
  document.body.classList.add('is-hovering-chamber')
  if (scrollProxy.cloneScale > 0.3) {
    hoveredFleetUnit.value = unitIdx
    fleetOverviewRef.value?.onHoverStart(unitIdx)
  }
}

function onChamberLeave() {
  hoveredChamberIdx = -1
  document.body.classList.remove('is-hovering-chamber')
  hoveredFleetUnit.value = null
  fleetOverviewRef.value?.onHoverEnd()
}

function onFleetUnitHover(unitIdx: number | null) {
  hoveredFleetUnit.value = unitIdx
}





// Global click to close empty space
window.addEventListener('pointerup', (e) => {
  // Ignore if handled by chamber raycast just a moment ago
  if (performance.now() - lastChamberClickTime < 50) return 
  
  const target = e.target as HTMLElement
  if (target.closest('.info-block')) return

  if (isPanelOpen.value) {
    closePanel()
  }
})

// ── Refs ────────────────────────────────────────────────────────────────────
const cameraRef       = ref<any>(null)
// The 3D canvas (its WebGL context asks for the high-performance GPU, a ~1 s hitch on laptops that switch GPUs) is created only once
// the preloader's logo has drawn itself, so the logo always plays clean.
const sceneOn = ref(false)
window.addEventListener('preloader:logo', () => { sceneOn.value = true }, { once: true })
setTimeout(() => { sceneOn.value = true }, 6000)
const reflRes = ref(lowEnd ? 256 : isMobile.value ? 384 : 512) // mirrored-floor resolution; steps down on weak GPUs, never removed
const mouseSpotLightRef = ref<any>(null)
const fleetL          = ref<any>(null)
const fleetCenter     = ref<any>(null)
const fleetR          = ref<any>(null)
const chamberGroupRef = ref<any>(null)
const blob1Ref        = ref<HTMLElement | null>(null)
const blob2Ref        = ref<HTMLElement | null>(null)
const blob3Ref        = ref<HTMLElement | null>(null)
const cloneARef       = ref<any>(null)
const cloneBRef       = ref<any>(null)

const bgTextGroupRef   = ref<any>(null)
const bgTextRef        = ref<any>(null)
const bgTextVideoRefA  = ref<any>(null)
const bgTextVideoRefB  = ref<any>(null)
const textVideoMatA    = shallowRef<any>(null)
const textVideoMatB    = shallowRef<any>(null)
const textClipRect     = ref<any>([-70, -30, -70, 30])
const navbarLogoRef    = ref<HTMLElement | null>(null)

import { watchEffect } from 'vue'
watchEffect(() => {
  if (cameraRef.value) {
    cameraRef.value.layers.enable(1)
  }
  if (bgTextRef.value) {
    bgTextRef.value.layers.set(1)
  }
  if (bgTextVideoRefA.value) {
    bgTextVideoRefA.value.layers.set(1)
  }
  if (bgTextVideoRefB.value) {
    bgTextVideoRefB.value.layers.set(1)
  }
})
const transitionChamberRef = ref<any>(null)
const startScreenRef  = ref<any>(null)

let activeVideo = 'A'
let videoElA: HTMLVideoElement | null = null
let videoElB: HTMLVideoElement | null = null

// Reactive scene state
const exposure       = ref(1)
const spotlightIntensity = ref(60) // Default for touch devices (retuned for Neutral tone mapping, which clips highlights harder)
let mouseHasMoved = false

// GLB scenes
const chamberScene = shallowRef<any>(null)
const cloneA       = shallowRef<any>(null)
const cloneB       = shallowRef<any>(null)
const transitionChamber = shallowRef<any>(null)

// 3D Floating Dust Particles System (Killing pure black void with physical atmospheric motes)
const dustPoints = shallowRef<any>(null)
const DUST_COUNT = 320
let dustGeo: any = null
const dustSpeeds = new Float32Array(DUST_COUNT * 3)

function createDustTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64; canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.25, 'rgba(245, 243, 240, 0.75)')
  grad.addColorStop(0.55, 'rgba(220, 218, 215, 0.22)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

function initDustParticles() {
  const positions = new Float32Array(DUST_COUNT * 3)
  for (let i = 0; i < DUST_COUNT; i++) {
    const i3 = i * 3
    positions[i3] = (Math.random() - 0.5) * 22     // X: -11 to +11
    positions[i3 + 1] = -1.8 + Math.random() * 8.5 // Y: -1.8 to +6.7
    positions[i3 + 2] = -18 + Math.random() * 26   // Z: -18 to +8 (depth parallax!)
    
    dustSpeeds[i3] = (Math.random() - 0.5) * 0.0025
    dustSpeeds[i3 + 1] = 0.0008 + Math.random() * 0.002
    dustSpeeds[i3 + 2] = (Math.random() - 0.5) * 0.0025
  }

  dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const dustMat = new THREE.PointsMaterial({
    size: 0.12,
    map: createDustTexture(),
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: new THREE.Color('#f0eee8')
  })

  dustPoints.value = new THREE.Points(dustGeo, dustMat)
}

// Animation
// the controller page on the door's touchscreen is repainted a few times a second (set in the model loader below)
let hmiAt = -1, hmiDraw: (t: number) => void = () => {}
let doorAnim = { mixer: null as any, action: null as any, duration: 0 }
// the ET950's door is its own node, hinged on the left: it swings about the chamber's vertical, as on the products page
const doorSwing = { node: null as any, q: new THREE.Quaternion(), turn: new THREE.Quaternion(), up: new THREE.Vector3(0, 1, 0), at: -1 }

// ── GSAP Scroll Proxy ────────────────────────────────────────────────────────
const scrollProxy = { 
  door: 0, 
  chamberYaw: 0, // Straight start
  camX: 0, camY: 0, camZ: 0,
  lookX: 0, lookY: 0, lookZ: 0,
  camRoll: 0,
  fogFar: 35, // Dynamic fog distance
  temp: 180, // chamber temperature (deg C). We enter hot (+180, ember) and cool to -70 (deep blue) as the page scrolls
  cloneAx: 0, cloneAy: 0, cloneAz: -80, 
  cloneBx: 0, cloneBy: 0, cloneBz: -80,
  cloneScale: 0, // Used to keep clones completely invisible until Phase 3
  cloneFade: 1,  // Multiplies color and envMapIntensity
  fleetLightIntensity: 0, // Dynamically lights up the sides in Phase 3
  transitionZ: transitionChamberStartZ,
  transitionScale: 0,
  textY: 5.1,
  textScale: 0.44,
  textOpacity: 1,
  logoOpacity: 0
}
if (typeof window !== 'undefined') (window as any).scrollProxy = scrollProxy

// Camera state
let baseDistance = 0
let baseSizeY    = 0
const baseCameraPos    = new Vector3()
const baseCameraTarget = new Vector3()
const projVecA         = new Vector3()
const projVecC         = new Vector3()
const projVecB         = new Vector3()
// world height of each fleet tag's anchor: a little above that chamber's own top (set as the models load), so the tag's hairline
// and the dotted line between tags never touch a roof, whatever the chamber's size
const fleetTop = [3.7, 3.7, 3.7]
const TAG_GAP = 0.45
let targetMouseOffsetX = 0
let targetMouseOffsetY = 0
let mouseOffsetX = 0
let mouseOffsetY = 0
let currentYaw   = 0
let targetMouseX = 0
let targetMouseY = 0
let parallaxX = 0
let parallaxY = 0

// ── Night mode toggle ───────────────────────────────────
let isNight = true // Start in night mode
const toggleNightMode = () => {
  isNight = !isNight
  if (startScreenRef.value) {
    if (isNight) startScreenRef.value.classList.add('night-mode')
    else startScreenRef.value.classList.remove('night-mode')
  }
  const tl = gsap.timeline()
  const proxy = { exp: exposure.value }
  if (isNight) {
    document.querySelector('.start-header__logo:not(.start-header__logo--nightmode)')!.setAttribute('style','display:none;')
    document.querySelector('.start-header__logo--nightmode')!.setAttribute('style','display:block;')
    tl.to(proxy, { exp:1, duration:1, ease:'power2.inOut', onUpdate:()=>{ exposure.value=proxy.exp }}, 0)
    tl.to('.link-switcher,.clock,.scroll-down,.sound-switcher__text,.start-screen__footer-left',{ color:'#fff', fill:'#fff', duration:0.5 }, 0)
  } else {
    document.querySelector('.start-header__logo:not(.start-header__logo--nightmode)')!.setAttribute('style','display:block;')
    document.querySelector('.start-header__logo--nightmode')!.setAttribute('style','display:none;')
    tl.to(proxy, { exp:1.5, duration:1, ease:'power2.inOut', onUpdate:()=>{ exposure.value=proxy.exp }}, 0)
    tl.to('.link-switcher,.clock,.scroll-down,.sound-switcher__text,.start-screen__footer-left',{ color:'#101011', fill:'#101011', duration:0.5 }, 0)
  }
}
if (typeof window !== 'undefined') (window as any).toggleNightMode = toggleNightMode

// ── onMounted ───────────────────────────────────────────────────────────────
onMounted(() => {
  holdRender()
  // Prevent browser from restoring previous scroll position and causing GSAP to snap
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual'
  }
  window.scrollTo(0, 0)
  initDustParticles()
  
  // ── 3D Text Video Textures (Dual Buffers for Seamless Continuous Crossfade Loop) ──
  const setupVideoEl = () => {
    const v = document.createElement('video')
    v.crossOrigin = 'anonymous'
    v.muted = true
    v.playsInline = true
    v.setAttribute('playsinline', '')
    v.setAttribute('webkit-playsinline', '')
    v.style.display = 'none'
    document.body.appendChild(v)
    return v
  }

  videoElA = setupVideoEl()
  videoElB = setupVideoEl()
  // the two smoke videos (2 MB) are only seen much later; they load once the scene is up, so a phone's bandwidth goes to the model first
  // B starts loading once A can play (from the cache, not a second download of the same file at the same moment), and a failed load
  // gets one retry with a fresh request: after quick reloads the two parallel requests could leave both videos with "no supported
  // source" and the ENVISYS letters without their smoke
  const SMOKE = '/videos/smoke.webm'
  const giveSmoke = () => {
    for (const v of [videoElA!, videoElB!]) v.addEventListener('error', () => {
      if (v.dataset.retry) return
      v.dataset.retry = '1'; v.src = `${SMOKE}?r=${Date.now()}`
      if (v === videoElA) v.play().catch(() => {})
    })
    videoElA!.addEventListener('canplaythrough', () => { if (!videoElB!.src) videoElB!.src = SMOKE }, { once: true })
    videoElA!.src = SMOKE
    videoElA!.play().catch(e => console.warn('Video A play:', e))
  }
  ;(window as any).__sceneReady ? giveSmoke() : window.addEventListener('scene:ready', giveSmoke, { once: true })

  const videoTexA = new THREE.VideoTexture(videoElA)
  videoTexA.minFilter = THREE.LinearFilter
  videoTexA.magFilter = THREE.LinearFilter
  videoTexA.generateMipmaps = false
  videoTexA.wrapS = THREE.MirroredRepeatWrapping
  videoTexA.wrapT = THREE.ClampToEdgeWrapping

  const videoTexB = new THREE.VideoTexture(videoElB)
  videoTexB.minFilter = THREE.LinearFilter
  videoTexB.magFilter = THREE.LinearFilter
  videoTexB.generateMipmaps = false
  videoTexB.wrapS = THREE.MirroredRepeatWrapping
  videoTexB.wrapT = THREE.ClampToEdgeWrapping

  const updateVideoAspect = () => {
    const vW = videoElA?.videoWidth || 1024
    const vH = videoElA?.videoHeight || 576
    const videoAspect = vW / vH // 1.7778 (16:9)

    let textW = 72
    let textH = 9.5
    const tri = bgTextVideoRefA.value?.textRenderInfo || bgTextRef.value?.textRenderInfo
    if (tri && tri.blockBounds) {
      textW = tri.blockBounds[2] - tri.blockBounds[0]
      textH = tri.blockBounds[3] - tri.blockBounds[1]
    }
    const textAspect = textW / textH
    const repeatX = textAspect / videoAspect

    videoTexA.repeat.set(repeatX, 1)
    videoTexA.offset.set(0, 0)
    videoTexA.needsUpdate = true

    videoTexB.repeat.set(repeatX, 1)
    videoTexB.offset.set(0, 0)
    videoTexB.needsUpdate = true
  }

  videoElA.addEventListener('loadedmetadata', updateVideoAspect)
  setTimeout(updateVideoAspect, 600)
  setTimeout(updateVideoAspect, 2000)

  textVideoMatA.value = new THREE.MeshBasicMaterial({
    map: videoTexA,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.NormalBlending
  })

  textVideoMatB.value = new THREE.MeshBasicMaterial({
    map: videoTexB,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.NormalBlending
  })
  
  gsap.registerPlugin(ScrollTrigger)
  gsap.set('.link-switcher,.clock,.scroll-down,.sound-switcher__text,.start-screen__footer-left',{ color:'#ffffff', fill:'#ffffff' })

  const scrollerEl = document.querySelector('#scroller') as HTMLElement
  if (scrollerEl) scrollerEl.scrollTop = 0 // Reset custom scroller
  
  // eventsTarget: window so wheel/touch still scrolls while the pointer is over the interactive overlay sections
  const lenis = new Lenis({ wrapper: scrollerEl, content: document.querySelector('.layout__page') as HTMLElement, eventsTarget: window, lerp: 0.08, smoothWheel: true, syncTouch: window.matchMedia('(pointer: coarse)').matches, syncTouchLerp: 0.1 }) // touch: the later sections live in a fixed layer outside the scroller, so a native swipe that starts on a card has nothing to scroll; Lenis drives touch itself
  ;(window as any).lenisInstance = lenis
  // Touch fling: Lenis takes its momentum from the last frame's speed, which is often 0 on a phone (touch events and frames do not line
  // up), so a hard flick stopped where the finger did. Measure the finger's own speed over its last 120 ms and glide on from there.
  if (window.matchMedia('(pointer: coarse)').matches) {
    let pts: [number, number][] = []
    addEventListener('touchstart', (e) => { pts = [[e.touches[0].clientY, e.timeStamp]] }, { passive: true })
    addEventListener('touchmove', (e) => { pts.push([e.touches[0].clientY, e.timeStamp]); if (pts.length > 10) pts.shift() }, { passive: true })
    addEventListener('touchend', (e) => {
      const recent = pts.filter((q) => e.timeStamp - q[1] < 120)
      if (recent.length < 2) return
      const v = (recent[0][0] - recent[recent.length - 1][0]) / Math.max(16, recent[recent.length - 1][1] - recent[0][1]) // px/ms, + scrolls down
      if (Math.abs(v) < 0.25) return
      lenis.scrollTo((lenis as any).targetScroll + v * 420, { duration: 1 + Math.min(0.7, Math.abs(v) * 0.18), easing: (t: number) => 1 - Math.pow(1 - t, 3.5) })
    }, { passive: true })
  }
  
  lenis.on('scroll', (e: any) => {
    // Close panel on scroll start if pointer isn't inside it
    if (Math.abs(e.velocity) > 0 && isPanelOpen.value && !isPointerInPanel.value) {
      closePanelImmediate()
    }
    ScrollTrigger.update()
  })

  window.addEventListener('mousemove', (e) => {
    if (!mouseHasMoved) {
      mouseHasMoved = true
      gsap.to(spotlightIntensity, { value: 92, duration: 0.5, overwrite: true }) // the pointer's torch: a touch brighter than before, still soft enough not to burn out the white chamber
    }
    const nx = (e.clientX/window.innerWidth)*2-1
    const ny = -(e.clientY/window.innerHeight)*2+1
    targetMouseOffsetX = nx*0.15
    targetMouseOffsetY = ny*0.08
    targetMouseX       = nx
    targetMouseY       = ny
  })

  // ── Main ticker (render loop logic) ────────────────────────────────────
  // Adaptive resolution: the best frame rate seen stands in for the screen's refresh rate (60, 120, 144 Hz...).
  // While the 3D scene is drawing, any 2s window that falls clearly short of it steps the resolution down, to 1x.
  let frameCount = 0
  let lastFpsTime = performance.now()
  let bestFps = 0

  gsap.ticker.add((time) => {
    const covered = document.documentElement.dataset.covered === '1'
    if (!covered && time - hmiAt > 0.25) { hmiAt = time; hmiDraw(time) }
    if (covered !== pageCovered.value) {
      pageCovered.value = covered
      if (covered) onChamberLeave()
      // pause / resume Tres's own render loop (changing props would rebuild the whole scene)
      const loop = tresCanvasRef.value?.context?.loop
      if (loop) covered ? loop.stop() : loop.start()
    }
    // Adaptive Pixel Ratio Rule
    // steps down while frames run slow against the best seen, or below 45 fps outright (a weak GPU is slow from the start)
    if (!covered && pixelRatio.value > 0.75) {
      frameCount++
      const now = performance.now()
      if (now - lastFpsTime >= 2000) {
        const fps = (frameCount * 1000) / (now - lastFpsTime)
        bestFps = Math.max(bestFps, fps)
        if (fps < bestFps * 0.85 || fps < 45) pixelRatio.value = Math.max(0.75, pixelRatio.value - 0.25)
        frameCount = 0
        lastFpsTime = now
      }
    } else {
      frameCount = 0
      lastFpsTime = performance.now()
    }

    lenis.raf(time * 1000)
    if (covered) return // the 3D scene is hidden under the sections: none of the scene updates below are visible

    // Interactive Three Graces Spotlight
    if (mouseSpotLightRef.value) {
      if (!mouseHasMoved) {
        targetMouseX = Math.sin(time * 0.5) * 0.2
        targetMouseY = Math.cos(time * 0.3) * 0.2
      }
      const targetLightX = targetMouseX * 12
      const targetLightY = targetMouseY * 10
      const targetLightZ = 12
      
      mouseSpotLightRef.value.position.x += (targetLightX - mouseSpotLightRef.value.position.x) * 0.1
      mouseSpotLightRef.value.position.y += (targetLightY - mouseSpotLightRef.value.position.y) * 0.1
      mouseSpotLightRef.value.position.z += (targetLightZ - mouseSpotLightRef.value.position.z) * 0.1

      // Soften cursor light in Phase 3 so it only adds a highlight near the cursor
      // Leaving the other phases' behaviour unchanged
      const isPhase3 = scrollProxy.cloneScale > 0.4
      mouseSpotLightRef.value.intensity = isPhase3 ? 35 : spotlightIntensity.value
    }

    // Phase 3 Fleet side & center lighting (Evenly lit, no pure black faces)
    if (fleetL.value) fleetL.value.intensity = scrollProxy.fleetLightIntensity
    if (fleetR.value) fleetR.value.intensity = scrollProxy.fleetLightIntensity
    if (fleetCenter.value) fleetCenter.value.intensity = scrollProxy.fleetLightIntensity * 0.75

    // Background Parallax Drift
    parallaxX += (targetMouseX * -30 - parallaxX) * 0.05
    parallaxY += (targetMouseY * -30 - parallaxY) * 0.05
    if (blob1Ref.value) blob1Ref.value.style.transform = `translate(${parallaxX}px, ${parallaxY}px)`
    if (blob2Ref.value) blob2Ref.value.style.transform = `translate(${parallaxX * 0.7}px, ${parallaxY * 0.7}px)`
    if (blob3Ref.value) blob3Ref.value.style.transform = `translate(${parallaxX * 1.3}px, ${parallaxY * 1.3}px)`

    // 3D Floating Dust Drift (Screen feels alive before scrolling)
    if (dustPoints.value && dustGeo) {
      const pos = dustGeo.attributes.position.array as Float32Array
      for (let i = 0; i < DUST_COUNT; i++) {
        const i3 = i * 3
        pos[i3] += dustSpeeds[i3] + Math.sin(time * 0.35 + i) * 0.001
        pos[i3 + 1] += dustSpeeds[i3 + 1] + Math.cos(time * 0.25 + i * 0.7) * 0.0006
        pos[i3 + 2] += dustSpeeds[i3 + 2] + Math.sin(time * 0.3 + i * 1.3) * 0.001
        
        // Dynamic volume wrapping
        if (pos[i3 + 1] > 7.0) pos[i3 + 1] = -1.8
        if (pos[i3] > 11) pos[i3] = -11
        if (pos[i3] < -11) pos[i3] = 11
        if (pos[i3 + 2] > 8) pos[i3 + 2] = -18
        if (pos[i3 + 2] < -18) pos[i3 + 2] = 8
      }
      dustGeo.attributes.position.needsUpdate = true
    }

    // Door animation (ONLY update if time actually changed to prevent constant heavy skeletal matrix calculations)
    if (doorAnim.mixer && doorAnim.action && doorAnim.duration) {
      const newTime = scrollProxy.door * doorAnim.duration
      if (Math.abs(doorAnim.action.time - newTime) > 0.0001) {
        doorAnim.action.time = newTime
        doorAnim.mixer.update(0)
      }
    }
    if (doorSwing.node && doorSwing.at !== scrollProxy.door) {
      doorSwing.at = scrollProxy.door
      doorSwing.node.quaternion.copy(doorSwing.turn.setFromAxisAngle(doorSwing.up, -Math.PI / 2 * scrollProxy.door)).multiply(doorSwing.q)
    }

    // Dynamic Fleet Spread
    if (cloneARef.value && cloneBRef.value) {
      const fade = scrollProxy.cloneFade
      
      const updateClone = (cloneRef: any, x: number, y: number, z: number, unit: number) => {
        cloneRef.position.set(isDebug ? 0 : x, isDebug ? y : y, isDebug ? 0 : z)
        const lean = hoveredFleetUnit.value === unit ? targetMouseX * 0.3 : 0
        cloneRef.rotation.y += (lean - cloneRef.rotation.y) * 0.08
        cloneRef.scale.setScalar(isDebug ? 1 : scrollProxy.cloneScale)
        
        // Only toggle visibility. Do not traverse materials on every frame!
        const isVisible = fade > 0 && scrollProxy.cloneScale > 0
        if (cloneRef.visible !== isVisible) {
          cloneRef.visible = isVisible
        }
      }
      
      // Uniform chamber sizing matching reference
      updateClone(cloneARef.value, scrollProxy.cloneAx, scrollProxy.cloneAy, scrollProxy.cloneAz, 0)
      updateClone(cloneBRef.value, scrollProxy.cloneBx, scrollProxy.cloneBy, scrollProxy.cloneBz, 2)
    }
    // Hide transition chamber completely when scale is 0 to save massive draw calls
    if (transitionChamberRef.value) {
      transitionChamberRef.value.position.set(0, 0, scrollProxy.transitionZ)
      transitionChamberRef.value.scale.setScalar(scrollProxy.transitionScale)
      transitionChamberRef.value.visible = scrollProxy.transitionScale > 0
    }

    // A hovered chamber that has since been hidden/moved away fires no pointerleave: drop the state.
    if (hoveredChamberIdx !== -1) {
      const ref = [cloneARef.value, chamberGroupRef.value, cloneBRef.value][hoveredChamberIdx]
      if (!ref || !ref.visible || (hoveredChamberIdx !== 1 && scrollProxy.cloneFade <= 0) || scrollProxy.camZ < portalCamZ + 1.1) onChamberLeave()
    }

    // Once the smoke window fills the screen, nothing else is visible: stop drawing the
    // tunnel, chambers and floor mirror (huge saving) and render the portal alone.
    const portalOnly = scrollProxy.camZ < portalCamZ + 1.1
    if (portalOnly !== lastPortalOnly) {
      lastPortalOnly = portalOnly
      ;[tunnelGroupRef.value, chamberGroupRef.value, bgTextGroupRef.value].forEach((g: any) => { if (g) g.visible = !portalOnly })
      if (dustPoints.value) dustPoints.value.visible = !portalOnly
    }

    // Hot/cold window field + the smoke that rolls out of the door
    if (portal.value) {
      const u = portalMat.uniforms
      u.uTime.value = time
      u.uReveal.value = MathUtils.smoothstep(scrollProxy.door, 0.04, 0.9)
      u.uCool.value = MathUtils.clamp((180 - scrollProxy.temp) / 250, 0, 1)

      // Smoke seeps out of the opening as soon as the lid cracks, and parts around the cursor
      const open = MathUtils.smoothstep(scrollProxy.door, 0.02, 0.35)
      const near = MathUtils.smoothstep(scrollProxy.camZ, 3.5, 8)
      const cam = cameraRef.value
      if (cam) {
        camRight.setFromMatrixColumn(cam.matrixWorld, 0)
        camUp.setFromMatrixColumn(cam.matrixWorld, 1)
      }
      const aspect = window.innerWidth / window.innerHeight
      puffs.forEach((p) => {
        const life = (time * 0.045 * p.v + p.seed) % 1
        const bx = p.x * (1 + life * 1.5) + Math.sin(time * 0.4 + p.sway) * 0.25 * life
        const by = p.y + life * 0.9
        const bz = portal.value!.frontZ - 0.9 + life * 6.5
        let tx = 0, ty = 0, tz = 0
        if (cam && mouseHasMoved && open * near > 0.05) {
          pq.set(bx + p.off.x, by + p.off.y, bz + p.off.z).project(cam)
          const dx = (pq.x - targetMouseX) * aspect, dy = pq.y - targetMouseY
          const d = Math.hypot(dx, dy), R = 0.55
          if (d < R && pq.z < 1) {
            const f = 1 - d / R, push = f * f * 2.8, nx = dx / (d || 1), ny = dy / (d || 1)
            tx = (camRight.x * nx + camUp.x * ny) * push
            ty = (camRight.y * nx + camUp.y * ny) * push
            tz = (camRight.z * nx + camUp.z * ny) * push
          }
        }
        p.off.x += (tx - p.off.x) * 0.09
        p.off.y += (ty - p.off.y) * 0.09
        p.off.z += (tz - p.off.z) * 0.09
        p.s.position.set(bx + p.off.x, by + p.off.y, bz + p.off.z)
        const sc = p.size * (0.45 + life * 1.9)
        p.s.scale.set(sc, sc, 1)
        p.mat.opacity = open * near * 0.2 * Math.sin(Math.PI * life)
      })
    }

    // Persistent temperature gauge
    tempGaugeRef.value?.setTemp(scrollProxy.temp)

    // Phase 4 headline progress -> shader uniforms
    if (p4GroupRef.value) {
      const prog = [p4.w0, p4.w1, p4.w2, p4.w3]
      p4Words.forEach((w, i) => { w.uProg.value = prog[i]; w.uOut.value = p4.out })
      p4GroupRef.value.visible = p4.w0 > 0 && p4.out < 1
    }

    // Update Phase 0 Text/Logo Handoff
    if (bgTextGroupRef.value) {
      // Rotational Parallax (Swinging):
      // Extremely soft and subtle interaction per your request (barely moves).
      const targetTextRotY = targetMouseX * -0.02
      const targetTextX = targetMouseX * -0.15
      const targetTextY = scrollProxy.textY + (targetMouseY * -0.05) + textLift // phones: the word sits higher, clear of the chamber's top
      
      bgTextGroupRef.value.rotation.y += (targetTextRotY - bgTextGroupRef.value.rotation.y) * 0.05
      bgTextGroupRef.value.position.x += (targetTextX - bgTextGroupRef.value.position.x) * 0.1
      bgTextGroupRef.value.position.y += (targetTextY - bgTextGroupRef.value.position.y) * 0.1
      bgTextGroupRef.value.position.z = -15 // Hard anchored in center

      bgTextGroupRef.value.scale.setScalar(scrollProxy.textScale * textK)
      // Hide completely when faded out to save rendering/raycasting
      bgTextGroupRef.value.visible = scrollProxy.textOpacity > 0
    }
    if (bgTextRef.value) {
      bgTextRef.value.fillOpacity = scrollProxy.textOpacity * 0.75
    }

    // Seamless continuous crossfade loop (zero frame drops, zero sync calls)
    // the smoke clips only feed the 3D title: once it has faded out, stop decoding them
    const textShown = scrollProxy.textOpacity > 0.005
    if (videoElA && videoElB && !textShown) {
      if (!videoElA.paused) videoElA.pause()
      if (!videoElB.paused) videoElB.pause()
    } else if (videoElA && videoElB && videoElA.paused && videoElB.paused) {
      ;(activeVideo === 'A' ? videoElA : videoElB).play().catch(() => {})
    }
    if (textShown && textVideoMatA.value && textVideoMatB.value && videoElA && videoElB) {
      const dur = videoElA.duration || 5.466
      const fadeSec = 0.95

      if (activeVideo === 'A') {
        const cur = videoElA.currentTime
        if (cur >= dur - fadeSec) {
          if (videoElB.paused) {
            videoElB.currentTime = 0
            videoElB.play().catch(() => {})
          }
          const t = Math.min(1, Math.max(0, (cur - (dur - fadeSec)) / fadeSec))
          const blend = Math.sin(t * Math.PI * 0.5)
          textVideoMatA.value.opacity = scrollProxy.textOpacity * 0.85 * (1 - blend)
          textVideoMatB.value.opacity = scrollProxy.textOpacity * 0.85 * blend
          if (cur >= dur - 0.06 || videoElA.ended) {
            activeVideo = 'B'
            videoElA.pause()
          }
        } else {
          textVideoMatA.value.opacity = scrollProxy.textOpacity * 0.85
          textVideoMatB.value.opacity = 0
        }
      } else {
        const cur = videoElB.currentTime
        if (cur >= dur - fadeSec) {
          if (videoElA.paused) {
            videoElA.currentTime = 0
            videoElA.play().catch(() => {})
          }
          const t = Math.min(1, Math.max(0, (cur - (dur - fadeSec)) / fadeSec))
          const blend = Math.sin(t * Math.PI * 0.5)
          textVideoMatB.value.opacity = scrollProxy.textOpacity * 0.85 * (1 - blend)
          textVideoMatA.value.opacity = scrollProxy.textOpacity * 0.85 * blend
          if (cur >= dur - 0.06 || videoElB.ended) {
            activeVideo = 'A'
            videoElB.pause()
          }
        } else {
          textVideoMatB.value.opacity = scrollProxy.textOpacity * 0.85
          textVideoMatA.value.opacity = 0
        }
      }
    }
    if (navbarLogoRef.value) {
      navbarLogoRef.value.style.opacity = scrollProxy.logoOpacity.toString()
    }

    // Camera motion
    if (cameraRef.value && baseDistance > 0) {
      if (isDebug) {
        cameraRef.value.position.set(0, 40, 0)
        cameraRef.value.lookAt(0, 0, 0)
        cameraRef.value.rotation.z = 0
      } else {
        mouseOffsetX += (targetMouseOffsetX - mouseOffsetX) * 0.05
        mouseOffsetY += (targetMouseOffsetY - mouseOffsetY) * 0.05
        const driftX = Math.sin(time*0.5)*0.03
        const driftY = Math.cos(time*0.4)*0.03
        
        const targetYaw = targetMouseX * MathUtils.degToRad(4)
        currentYaw += (targetYaw - currentYaw) * 0.05
        
        if (chamberGroupRef.value) chamberGroupRef.value.rotation.y = currentYaw + scrollProxy.chamberYaw

        cameraRef.value.position.set(
          scrollProxy.camX + mouseOffsetX + driftX,
          scrollProxy.camY + mouseOffsetY + driftY,
          scrollProxy.camZ
        )
        
        cameraRef.value.lookAt(scrollProxy.lookX, scrollProxy.lookY, scrollProxy.lookZ)
        cameraRef.value.rotation.z = scrollProxy.camRoll

        // Real-time 3D camera projection for FleetOverview tags and spec strips
        if (fleetOverviewRef.value && scrollProxy.cloneScale > 0) {
          const cam = cameraRef.value
          const w = window.innerWidth
          const h = window.innerHeight
          
          // Project just above the top of each chamber so the tag and its hairline stand clear of the roof:
          projVecA.set(scrollProxy.cloneAx, fleetTop[0] + scrollProxy.cloneAy, scrollProxy.cloneAz).project(cam)
          projVecC.set(0, fleetTop[1], 0).project(cam)
          projVecB.set(scrollProxy.cloneBx, fleetTop[2] + scrollProxy.cloneBy, scrollProxy.cloneBz).project(cam)

          fleetOverviewRef.value.setProjectedAnchors([
            { x: (projVecA.x * 0.5 + 0.5) * w, y: (-projVecA.y * 0.5 + 0.5) * h },
            { x: (projVecC.x * 0.5 + 0.5) * w, y: (-projVecC.y * 0.5 + 0.5) * h },
            { x: (projVecB.x * 0.5 + 0.5) * w, y: (-projVecB.y * 0.5 + 0.5) * h }
          ])
        }
      }
    }
  })
  gsap.ticker.lagSmoothing(0)

  // ── Load GLBs ──────────────────────────────────────────────────────────
  const draco = new DRACOLoader()
  draco.setDecoderPath('/draco/')
  const loader = new GLTFLoader()
  loader.setDRACOLoader(draco)
  // The hero is the products page's ET950. Under this stage's strong studio light its white is held back to a soft grey-white
  // (it reads as white on screen, never blown out), and the gloss on the black centre strip is taken down to satin, so the strip
  // reads as a dark panel instead of a mirror of the light boxes.
  const hmi = screenUI(); hmiDraw = hmi.draw
  // The chamber's clearcoat is ~0, so the lighter standard shader looks the same and compiles/renders much cheaper.
  const stdCache = new Map<any, any>()
  const lite = (m: any) => {
    if (!m?.isMeshPhysicalMaterial || m.transmission > 0 || m.sheen > 0 || m.iridescence > 0) return m
    let s = stdCache.get(m)
    if (!s) { s = new THREE.MeshStandardMaterial(); s.copy(m); s.name = m.name; stdCache.set(m, s) }
    return s
  }
  const liteMesh = (o: any) => { o.material = Array.isArray(o.material) ? o.material.map(lite) : lite(o.material) }
  const finish = (mat: any) => {
    if (mat.name === 'Powder_White') { mat.color.setRGB(0.74, 0.748, 0.757); mat.envMapIntensity = 0.95; mat.roughness = 0.55; if ('clearcoat' in mat) mat.clearcoat = 0.08 }
    else if (mat.name === 'HMI_Screen') { mat.map = null; mat.color.set(0x000000); mat.emissive.set(0xffffff); mat.emissiveMap = hmi.tex; mat.emissiveIntensity = 0.8; mat.roughness = 0.5; mat.metalness = 0; mat.needsUpdate = true } // the same live controller page the products page paints on its door
    else if (mat.name === 'Logo_Silver') { mat.color.setRGB(0.88, 0.89, 0.9); mat.metalness = 0.35; mat.roughness = 0.35 } // full metal mirrors the dark tunnel and the letters vanish
    else if (mat.name === 'Gloss_Black') { mat.color.setRGB(0.014, 0.015, 0.017); mat.roughness = 0.88; mat.metalness = 0; if ('clearcoat' in mat) mat.clearcoat = 0; mat.envMapIntensity = 0.45 } // matte: the pointer's torch must not show as a hot spot on it
  }
  // On this stage the chamber stands on its plinth, not its castors: the wheels (their own material) and the wheel brackets
  // (the hardware below the body) are cut away, then the body is set down on the floor and centred front to back.
  const seat = (root: any) => {
    root.updateMatrixWorld(true)
    const body = new Box3(); root.traverse((o: any) => { if (o.isMesh && o.material?.name === 'Powder_White') body.expandByObject(o) })
    const cut = body.min.y + 0.002, gone: any[] = [], v = new Vector3()
    root.traverse((o: any) => {
      if (!o.isMesh) return
      if (o.material?.name === 'Castor_Rubber') { gone.push(o); return }
      if (o.material?.name !== 'Hardware_Black') return
      const g = o.geometry, pos = g.attributes.position, n0 = pos.count, ys = new Float32Array(n0)
      for (let i = 0; i < n0; i++) ys[i] = v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).y
      const src = g.index ? g.index.array : Array.from({ length: n0 }, (_, i) => i), map = new Int32Array(n0).fill(-1), idx: number[] = []
      let n = 0
      for (let t = 0; t < src.length; t += 3) {
        const a = src[t], b = src[t + 1], c = src[t + 2]
        if (Math.max(ys[a], ys[b], ys[c]) <= cut) continue
        for (const k of [a, b, c]) { if (map[k] < 0) map[k] = n++; idx.push(map[k]) }
      }
      const ng = new THREE.BufferGeometry()
      for (const [name, at] of Object.entries(g.attributes) as [string, any][]) {
        const it = at.itemSize, arr = new Float32Array(n * it), get = ['getX', 'getY', 'getZ', 'getW']
        for (let i = 0; i < n0; i++) if (map[i] >= 0) for (let j = 0; j < it; j++) arr[map[i] * it + j] = at[get[j]](i)
        ng.setAttribute(name, new THREE.BufferAttribute(arr, it))
      }
      ng.setIndex(idx); o.geometry = ng; g.dispose()
    })
    gone.forEach((o) => o.parent.remove(o))
    const b = new Box3().setFromObject(root), cz = (b.min.z + b.max.z) / 2 - 0.04
    root.children.forEach((c: any) => { c.position.y -= b.min.y; c.position.z -= cz })
  }
  // Measured inner walls (cavBox) and back plate (hitZ) of each chamber model, from the ray tests in the loader below; refresh an entry
  // from window.__cavity after a model change (a changed model gets a new key and is simply measured again)
  const CAVITY: Record<string, { min: number[]; max: number[]; hitZ: number }> = {
    '/models/et950.glb|43469': { min: [-0.495981, 0.863535, -0.13503], max: [0.495971, 1.901001, 0.911022], hitZ: -0.059009 },
    '/models/et950_m.glb|17776': { min: [-0.495982, 0.863498, -0.135288], max: [0.495985, 1.900981, 0.911207], hitZ: -0.059306 }
  }
  // The model is unpacked and measured only once the preloader's logo has drawn itself (that work blocks the page for ~1 s and
  // made the logo stutter). The file itself is already downloading (preloaded by main.ts).
  // the silent preloader of the weakest tier (window.__poster) signals at mount, before this listener exists: don't wait for it
  const logoDrawn = new Promise<void>(res => { if ((window as any).__poster) return res(); window.addEventListener('preloader:logo', () => res(), { once: true }); setTimeout(res, 6000) })
  logoDrawn.then(() => loader.load(chamberModel, (gltf: any) => {
    // Keep the Blender materials; only their colours are set (finish, above)
    gltf.scene.traverse((child: any) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = false // Prevents CAD self-shadow fighting
        liteMesh(child)
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material]
          mats.forEach((mat: any) => {
            if (!mat) return
            mat.fog = false
            mat.depthWrite = true
            finish(mat)
          })
        }
      }
    })
    
    seat(gltf.scene)
    chamberScene.value = gltf.scene

    // Compute exact bounding box post-scale
    const box  = new Box3().setFromObject(gltf.scene)
    const size = new Vector3(); box.getSize(size); size.multiplyScalar(2.5)
    
    // Set Tunnel Dimensions dynamically based on chamber's bounding box
    // Widened to 8.5x to comfortably fit the fleet lineup!
    tunnelW.value = size.x * 8.5
    tunnelH.value = size.y * 2.6
    tunnelD.value = size.z * 50 // Lengthened to hide the end wall
    generateTextures()
    
    // DIAGNOSIS LOGGING
    console.log("--- DIAGNOSE LINE-UP ---")
    console.log(`[TUNNEL INTERIOR BOUNDS] X: ${-tunnelW.value/2} to ${tunnelW.value/2}, Y: -2.05 to ${tunnelH.value - 2.05}, Z: ${-tunnelD.value/2} to ${tunnelD.value/2}`)
    
    const worldBox = new Box3().setFromObject(gltf.scene)
    const chamberWorldPos = new Vector3(0, -2.05, 0)
    console.log(`[MAIN CHAMBER] WorldPos: ${chamberWorldPos.toArray()}, BBox Min: ${worldBox.min.toArray()}, BBox Max: ${worldBox.max.toArray()}`)
    
    const cloneAPos = new Vector3(-12, -2.05, 0)
    const cloneBPos = new Vector3(12, -2.05, 0)
    console.log(`[CLONE A] WorldPos: ${cloneAPos.toArray()}, outside tunnel X bounds (-6.445)`)
    console.log(`[CLONE B] WorldPos: ${cloneBPos.toArray()}, outside tunnel X bounds (+6.445)`)
    
    console.log(`[BASE Y CHECK] Chamber Base Y: -2.05. Floor Plane Y: -2.05. Sits exactly on floor.`)
    console.log("------------------------")

    // Interior cavity -> exact-size smoke window on its back wall (world = model * 2.5 + (0,-2.05,0))
    let cavity: any = null
    gltf.scene.traverse((o: any) => { if (o.isMesh && (o.material?.name === 'Cavity_Interior.001' || o.material?.name === 'Cavity_Steel')) cavity = o })
    gltf.scene.updateMatrixWorld(true)
    const cb = cavity ? new Box3().setFromObject(cavity) : new Box3(new Vector3(-0.623, 0.769, -1.005), new Vector3(0.623, 2.038, 0.937))
    // The steel liner mesh also holds everything inside the hot space (shelf rails, rods, trays, ducts). From the front they show as stray
    // bars and blocks beside the fire window, and they come apart as the camera moves. Rays from the middle of the space find its true inner
    // walls (the farthest first hit, so a rail that sticks out of a wall is not taken for the wall); the liner's shader then skips whatever lies
    // inside them. The walls themselves, on the boundary, stay, and so does a thin lip at the front.
    // The ray tests below take ~0.4 s of blocking work at every visit, and their result only depends on the model file: known models
    // use the stored result (CAVITY, keyed by file and the liner's vertex count, so a changed model is measured again).
    const cavKey = cavity ? `${chamberModel}|${cavity.geometry.attributes.position.count}` : ''
    const known = CAVITY[cavKey]
    let cavBox: any = null
    if (cavity && known) cavBox = new Box3(new Vector3().fromArray(known.min), new Vector3().fromArray(known.max))
    else if (cavity) {
      const rc = new THREE.Raycaster(), mat = cavity.material, side = mat.side
      mat.side = THREE.DoubleSide
      const c = cb.getCenter(new Vector3()), sz = cb.getSize(new Vector3()), span = [-0.32, -0.12, 0.12, 0.32]
      const reach = (dir: any, a: 0 | 1 | 2, b: 0 | 1 | 2) => {
        let best = 0
        for (const u of span) for (const v of span) {
          const o = c.clone(); o.setComponent(a, o.getComponent(a) + u * sz.getComponent(a)); o.setComponent(b, o.getComponent(b) + v * sz.getComponent(b))
          rc.set(o, dir); const h = rc.intersectObject(cavity, false)[0]; if (h) best = Math.max(best, h.distance)
        }
        return best
      }
      const e = 0.004, xp = reach(new Vector3(1, 0, 0), 1, 2), xn = reach(new Vector3(-1, 0, 0), 1, 2), yp = reach(new Vector3(0, 1, 0), 0, 2), yn = reach(new Vector3(0, -1, 0), 0, 2), zn = reach(new Vector3(0, 0, -1), 0, 1)
      mat.side = side
      cavBox = new Box3(new Vector3(c.x - xn + e, c.y - yn + e, c.z - zn + e), new Vector3(c.x + xp - e, c.y + yp - e, cb.max.z - 0.03))
      ;(window as any).__cavity = { key: cavKey, min: cavBox.min.toArray(), max: cavBox.max.toArray() } // to refresh CAVITY after a model change
    }
    if (cavity && cavBox) {
      const box = cavBox
      // the same rule for the black hardware inside (shelf posts standing on the floor): its box reaches a little below the floor
      let hw: any = null
      gltf.scene.traverse((o: any) => { if (o.isMesh && o.material?.name === 'Hardware_Black' && o.parent?.name === 'Chamber') hw = o })
      const skip = (m: any, b: any) => {
        const inner = b.clone().applyMatrix4(m.matrixWorld.clone().invert()), mt = m.material
        mt.onBeforeCompile = (sh: any) => {
          sh.uniforms.uCavMin = { value: inner.min }
          sh.uniforms.uCavMax = { value: inner.max }
          sh.vertexShader = 'varying vec3 vCavPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCavPos = position;')
          sh.fragmentShader = 'uniform vec3 uCavMin, uCavMax;\nvarying vec3 vCavPos;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (all(greaterThan(vCavPos, uCavMin)) && all(lessThan(vCavPos, uCavMax))) discard;')
        }
        mt.needsUpdate = true
      }
      skip(cavity, box)
      if (hw) skip(hw, new Box3(new Vector3(box.min.x, box.min.y - 0.08, box.min.z), box.max))
    }
    const W =(cb.max.x - cb.min.x) * 2.5, H = (cb.max.y - cb.min.y) * 2.5
    const pcx = ((cb.max.x + cb.min.x) / 2) * 2.5, pcy = ((cb.max.y + cb.min.y) / 2) * 2.5 - 2.05
    // The visible interior back (fan plate + shelf) sits well in front of the cavity's rear bound,
    // so find the nearest surface by casting rays from inside the cavity toward the back.
    let hitZ = cb.min.z
    if (known) hitZ = known.hitZ
    else {
      const rc = new THREE.Raycaster()
      const midY = (cb.min.y + cb.max.y) / 2, startZ = cb.max.z - 0.25
      const spanX = (cb.max.x - cb.min.x) * 0.3, spanY = (cb.max.y - cb.min.y) * 0.3
      let nearest = -Infinity
      ;[[0, 0], [spanX, spanY], [-spanX, spanY], [spanX, -spanY], [-spanX, -spanY]].forEach(([dx, dy]) => {
        rc.set(new Vector3((cb.max.x + cb.min.x) / 2 + dx, midY + dy, startZ), new Vector3(0, 0, -1))
        const hit = rc.intersectObject(gltf.scene, true)[0]
        if (hit) nearest = Math.max(nearest, hit.point.z)
      })
      if (nearest > -Infinity) hitZ = nearest
      if ((window as any).__cavity) (window as any).__cavity.hitZ = hitZ
    }
    const portalZ = hitZ * 2.5 + 0.04
    portalCamZ = portalZ + 2.2 // distance at which the window fills the frame (incl. wide viewports)
    portal.value = {
      pos: [pcx, pcy, portalZ],
      size: [W - 0.02, H - 0.02],
      frontZ: cb.max.z * 2.5 + 0.1
    }

    baseSizeY = size.y
    fleetTop[1] = -2.05 + size.y + TAG_GAP
    const center = new Vector3(); box.getCenter(center)
    center.multiplyScalar(2.5); center.add(new Vector3(0,-2.05,0))
    baseCameraTarget.copy(center)
    
    const fov = 30
    baseDistance = (size.y/0.45)/(2*Math.tan(MathUtils.degToRad(fov/2))) // the chamber fills 45% of the height: it stands in front of the lower part of the ENVISYS title, which stays readable above it
    const chamberFloorY = -2.05
    baseCameraPos.set(center.x, chamberFloorY+(0.3*baseSizeY), center.z+baseDistance)

    // Seed the GSAP proxy with true starting positions
    scrollProxy.camX = baseCameraPos.x
    // the opening shot sits a little higher: by parallax the near chamber drops below the far ENVISYS title (only the start
    // changes; every later move is relative to baseCameraPos / baseCameraTarget)
    scrollProxy.camY = baseCameraPos.y + 0.9
    scrollProxy.camZ = baseCameraPos.z
    scrollProxy.lookX = baseCameraTarget.x
    scrollProxy.lookY = baseCameraTarget.y + 0.3
    scrollProxy.lookZ = baseCameraTarget.z

    if (cameraRef.value) {
      cameraRef.value.position.copy(baseCameraPos)
      cameraRef.value.lookAt(baseCameraTarget)
    }

    // Animations
    if (gltf.animations?.length > 0) {
      doorAnim.mixer  = new THREE.AnimationMixer(gltf.scene)
      const action    = doorAnim.mixer.clipAction(gltf.animations[0])
      action.setLoop(THREE.LoopOnce, 1); action.clampWhenFinished = true
      action.paused = true; action.timeScale = 0; action.play()
      doorAnim.action   = action
      doorAnim.duration = gltf.animations[0].duration
    }
    const door = gltf.scene.getObjectByName('Door')
    if (door) { doorSwing.node = door; doorSwing.q.copy(door.quaternion) }

    // The fleet's side units are the other real models, at true size beside the ET950: the ETS300 thermal shock on the left and the
    // EM64 mini on the right (labels in config/fleetConfig.ts). They are small on screen, so they load the lighter phone cuts, which
    // keeps the fleet phase (3 chambers + mirrored floor pass) as light as the hero. If one fails, the ET950 stands in.
    const side = (url: string, put: (s: any) => void) => loader.load(url, (m: any) => {
      seat(m.scene)
      m.scene.traverse((child: any) => {
        if (!child.isMesh) return
        child.castShadow = true
        child.receiveShadow = false
        liteMesh(child)
        const mats = Array.isArray(child.material) ? child.material : [child.material]
        mats.forEach((mat: any) => { if (mat) { mat.fog = false; mat.depthWrite = true; finish(mat) } })
      })
      put(m.scene)
    }, undefined, () => put(gltf.scene.clone(true)))
    // shown at 2.5x, standing on the floor at -2.05. byDoor: measure the door instead of the whole model (the ETS300's hot-zone door
    // reaches the top of its body, while its basket rods stand far above it and would lift the tag off the screen)
    const topOf = (s: any, byDoor = false) => { s.updateMatrixWorld(true); const d = byDoor && s.getObjectByName('Door'); return -2.05 + new Box3().setFromObject(d || s).max.y * 2.5 + TAG_GAP }
    if (!isMobile.value) { // phones skip the fleet phase, so no side chambers
      side('/models/ets300_m.glb', (s) => { cloneA.value = s; fleetTop[0] = topOf(s, true) })
      side('/models/em64_m.glb', (s) => { cloneB.value = s; fleetTop[2] = topOf(s) })
    }
    transitionChamber.value = gltf.scene.clone(true)

    buildScrollTimeline()
    setTimeout(warmShaders, 30)
  }))
})

// ── The 4-Phase Cinematic Scroll Architecture ───────────────────────────────────────────
function buildScrollTimeline() {
  setTimeout(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".layout__page", 
        scroller: "#scroller",
        start: "top top",
        end: "bottom bottom",
        scrub: window.matchMedia('(pointer: coarse)').matches ? 0.2 : 1.5, // desktop: 1.5 s heavy physics; touch: follows the thumb (a 1.5 s lag felt like the page would not move)
      }
    })

    // Fleet tags/strips are invisible outside phase 3 — they must not catch the pointer either.
    tl.set(['.chamber-tag-wrapper', '.product-spec-strip'], { pointerEvents: 'none' }, 0)
    tl.set(['.chamber-tag-wrapper', '.product-spec-strip'], { pointerEvents: 'auto' }, 59)
    tl.set(['.chamber-tag-wrapper', '.product-spec-strip'], { pointerEvents: 'none' }, 104.5)

    // ── Phase 0 & 2: Intro Dissolve & Seamless Spec Pan (0 to 30) ──
    // 1. Immediately dissolve 3D background text on scroll start
    tl.to(scrollProxy, {
      textOpacity: 0,
      logoOpacity: 1,
      duration: 10,
      ease: 'power2.out'
    }, 0)

    // Slide tagline, mid-right text, and scroll pill cleanly out through their line masks (same mask effect they entered with)
    tl.to('.Hero_title__FZMTC .line', {
      y: '-115%',
      opacity: 0,
      duration: 10,
      stagger: 0.02,
      ease: 'power2.in'
    }, 0)
    tl.to('.Hero_text__cn7Li .line', {
      y: '-115%',
      opacity: 0,
      duration: 10,
      stagger: 0.02,
      ease: 'power2.in'
    }, 0)
    tl.to('.Hero_iconDownWrapper__FfrlA', {
      opacity: 0,
      scale: 0.7,
      duration: 8,
      ease: 'power2.in'
    }, 0)
    tl.to('.Hero_overlayWrapper', {
      opacity: 0,
      pointerEvents: 'none',
      duration: 10,
      ease: 'power2.in'
    }, 0)

    // 2. Direct, fluid transition to the spec inspection angle (no push-pull)
    tl.to(scrollProxy, { 
      camX: -1.8, 
      camY: baseCameraPos.y + 0.5, 
      camZ: baseCameraPos.z - (baseDistance * 0.6), 
      lookX: -3.0, 
      lookY: baseCameraTarget.y + 1.2, 
      duration: 30, 
      ease: 'power2.inOut' 
    }, 0)
    tl.fromTo(scrollProxy, 
      { chamberYaw: 0 }, 
      { chamberYaw: Math.PI * 2, duration: 30, ease: 'power2.inOut' }, 
      0
    )

    // ── Phase 2: Telemetry Callouts Shooting Lines & Targeting Dots (22 to 50) ──
    tl.to('.telemetry-callouts-layer', { opacity: 1, duration: 6, ease: 'power2.out' }, 22)
    tl.fromTo('.vanishing-line', 
      { scaleX: 0, transformOrigin: 'right center' }, 
      { scaleX: 1, duration: 8, stagger: 0.2, ease: 'expo.out' }, 
      22
    )
    tl.fromTo('.callout-dot', 
      { scale: 0 }, 
      { scale: 1, duration: 5, stagger: 0.2, ease: 'back.out(2)' }, 
      22.5
    )
    // Kinetic typography reveal from behind masks (matching Phase 1)
    tl.fromTo('.callout-heading.callout-line', 
      { y: '115%', opacity: 1 }, 
      { y: '0%', opacity: 1, duration: 6, stagger: 0.15, ease: 'power3.out' }, 
      23.5
    )
    tl.fromTo('.callout-text.callout-line', 
      { y: '115%', opacity: 1 }, 
      { y: '0%', opacity: 1, duration: 6, stagger: 0.15, ease: 'power3.out' }, 
      25
    )

    tl.fromTo('.callout-heading .ch', CH_FROM, chCascade(5, 0.02), 24)
    tl.fromTo('.callout-fade', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 5, stagger: 0.3, ease: 'power2.out' }, 23)
    // Retract lines and slide typography out through line masks before Phase 3
    tl.to('.vanishing-line', { scaleX: 0, transformOrigin: 'right center', duration: 5, stagger: 0.1, ease: 'power2.in' }, 47.5)
    tl.to('.callout-line', { y: '-115%', opacity: 0, duration: 4.5, stagger: 0.05, ease: 'power2.in' }, 48)
    tl.to('.callout-dot', { scale: 0, duration: 3, ease: 'power2.in' }, 48.5)
    tl.to('.telemetry-callouts-layer', { opacity: 0, duration: 3, ease: 'power2.in' }, 50)

    // ── Phase 3: The South-West Spread Motion & Angled Lineup (54 to 74) ──
    tl.to(scrollProxy, { 
      camX: -9, // Stay safely inside the new wider left wall
      camY: baseCameraPos.y + 6,  
      camZ: baseCameraPos.z + 4,  
      lookX: 0, 
      lookY: baseCameraTarget.y,
      lookZ: 0,
      duration: 20, 
      ease: 'power2.inOut' 
    }, 54)
    
    tl.to(scrollProxy, {
      cloneAx: -10, // Spread horizontally cleanly inside the wider tunnel
      cloneBx: 10,  
      cloneAy: -0.06,
      cloneBy: -0.06,
      cloneAz: 0, 
      cloneBz: 0, 
      cloneScale: 1, 
      fleetLightIntensity: 130, // Bright, crisp studio illumination on chamber faces
      duration: 20,
      ease: 'power3.out' 
    }, 54)

    // ── Fleet Overview UI Entrance (56 to 62) ──
    tl.to('.fleet-overview-container', { opacity: 1, duration: 2.5, ease: 'power2.out' }, 56)
    tl.fromTo('.fleet-title-line', 
      { y: '115%', opacity: 1 }, 
      { y: '0%', opacity: 1, duration: 4.5, stagger: 0.1, ease: 'power3.out' }, 
      56.5
    )
    tl.fromTo('.fleet-title-line .ch', CH_FROM, chCascade(4.5, 0.03), 56.8)
    tl.fromTo('.fleet-vector-line', 
      { opacity: 0 }, 
      { opacity: 1, duration: 3.5, ease: 'power2.out' }, 
      57
    )
    tl.fromTo('.chamber-tag-wrapper', 
      { opacity: 0, scale: 0.8 }, 
      { opacity: 1, scale: 1, duration: 3.5, stagger: 0.1, ease: 'back.out(1.5)' }, 
      57.5
    )
    tl.fromTo('.fleet-fade', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 3, stagger: 0.2, ease: 'power2.out' }, 57)
    tl.fromTo('.fleet-lead-text', 
      { opacity: 0, y: 15 }, 
      { opacity: 1, y: 0, duration: 4, ease: 'power2.out' }, 
      57
    )
    tl.fromTo('.product-spec-strip', 
      { opacity: 0, y: 15 }, 
      { opacity: 1, y: 0, duration: 3.5, stagger: 0.08, ease: 'power2.out' }, 
      57.5
    )

    // ── Phase 3 Extended Plateau (74 to 104): 30 full units of peaceful resting state! ──
    // All 3 chambers rest solidly in place, tags and specs are fully visible and clickable.

    // Plateau is never frozen: slow dolly keeps the hold alive (pacing)
    tl.to(scrollProxy, { camX: -7.8, camY: baseCameraPos.y + 5.6, duration: 30, ease: 'none' }, 74)

    // ── Fleet Overview UI Exit (104 to 108): smoothly slide out before Phase 4 door dive ──
    tl.to('.fleet-title-line', { y: '-115%', opacity: 0, duration: 3, stagger: 0.04, ease: 'power2.in' }, 104)
    tl.to(['.fleet-vector-line', '.chamber-tag-wrapper', '.fleet-lead-text', '.fleet-fade', '.product-spec-strip'], { opacity: 0, duration: 2.5, ease: 'power2.in' }, 104.5)
    tl.to('.fleet-overview-container', { opacity: 0, duration: 2, ease: 'power2.in' }, 107)

    // ── Dive into the chamber (104 to 158) ──
    // Re-timed for a gentler entrance: the camera takes 52 units instead of 32, and every move
    // starts before the previous one stops so the fleet -> dive handoff never stalls.
    // The side units shrink away instead of popping out of existence.
    // The fleet folds back into one unit: both side units glide in and tuck behind the main chamber.
    tl.to(scrollProxy, { cloneAx: 0, cloneBx: 0, cloneAz: -7, cloneBz: -7, duration: 16, ease: 'power3.inOut' }, 104)
    tl.to(scrollProxy, { cloneFade: 0, duration: 0.1 }, 122)

    // 1. Centre the camera's X/Y (104 to 130)
    tl.to(scrollProxy, {
      camX: 0,
      camY: baseCameraTarget.y + 0.8,
      lookX: 0,
      lookY: baseCameraTarget.y + 0.8,
      lookZ: 0,
      fogFar: 35, // Return fog to normal
      fleetLightIntensity: 0, // Fade out side lights as we center
      duration: 26,
      ease: 'sine.inOut'
    }, 104)

    // 2. Door opens on approach (114 to 140)
    tl.to(scrollProxy, { door: 1, duration: 26, ease: 'power2.inOut' }, 114)

    // 3. Fluid Z-dive all the way into the chamber, until the smoke window fills the screen (106 to 158)
    tl.to(scrollProxy, { camZ: portalCamZ, duration: 52, ease: 'power2.inOut' }, 106)
    tl.to(scrollProxy, { lookZ: -12, duration: 24, ease: 'sine.inOut' }, 134) // keep looking forward once inside

    // ── Pacing: 108–124 is deliberate silence — the door opens on an empty frame. ──
    // ── Phase 4 headline (124 to 143): a slower build, the camera flies between the words ──
    tl.to(p4, { w0: 1, duration: 7, ease: 'power2.out' }, 124)
    tl.to(p4, { w1: 1, duration: 7, ease: 'power2.out' }, 125)
    tl.to(p4, { w2: 1, duration: 7, ease: 'power2.out' }, 126.8)
    tl.to(p4, { w3: 1, duration: 7, ease: 'power2.out' }, 127.8)
    tl.to(p4, { out: 1, duration: 4, ease: 'power1.in' }, 139.5)
    tl.fromTo('.p4-fade', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 4, stagger: 0.3, ease: 'power2.out' }, 128)
    tl.to('.p4-fade', { opacity: 0, y: -10, duration: 3, ease: 'power2.in' }, 136)

    // ── Inside the chamber (142 to 262) ──
    // We enter hot (ember window), then the chamber cools to -70 (deep blue) while the page
    // scrolls: the statement rises past a persistent temperature gauge. Then the call to action.
    // Timeline end is pinned to 262; .layout__page is sized to match (see style block).
    tl.set('.cs-root', { visibility: 'visible' }, 142)
    tl.fromTo('.cs-text',
      { y: () => window.innerHeight * 1.1 },
      { y: () => -((document.querySelector('.cs-statement') as HTMLElement).offsetHeight + window.innerHeight * 0.12), duration: 34, ease: 'none' },
      166
    )
    // The ember eyebrow lives only until we enter the chamber
    tl.fromTo('.p4-eyebrow', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 3, ease: 'power2.out' }, 124)
    tl.to('.p4-eyebrow', { opacity: 0, duration: 2 }, 143)

    // Temperature gauge: constant presence; the marker drops as the field turns from ember to blue
    tl.set('.tg-root', { visibility: 'visible' }, 146)
    tl.fromTo('.tg-root', { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 4, ease: 'power2.out' }, 148)
    tl.to(scrollProxy, { temp: -70, duration: 58, ease: 'power1.inOut' }, 164)
    tl.to('.tg-root', { opacity: 0, x: 16, duration: 4, ease: 'power2.in' }, 224)

    // Everything after the chamber is one column that scrolls straight on from the statement,
    // at roughly the same speed as the page itself. The light change and the section reveals
    // are keyed to positions inside the column (see TrustSection and the section components).
    tl.set('.tr-root', { visibility: 'visible' }, 188)
    tl.fromTo('.tr-scroll',
      { y: () => window.innerHeight * 1.1 },
      { y: () => -((document.querySelector('.tr-scroll') as HTMLElement).offsetHeight - window.innerHeight), duration: 581, ease: 'none' },
      192
    )
    tl.to({}, { duration: 1 }, 772) // pins timeline end at 773
    // Phones: no spec pan, telemetry or fleet. The hero leads straight into the dive: 10..104 is cut, everything after moves up 94 units,
    // and the page gets shorter to match (same vh per unit, so the pace is unchanged).
    const phone = window.matchMedia('(max-width: 800px)').matches, CUT = 94
    let phoneDur = 581
    if (phone) {
      for (const c of tl.getChildren(false, true, true)) {
        const st = c.startTime(), en = st + c.totalDuration(), v = (c as any).vars ?? {}
        if ((st >= 0.5 && st < 104) || (st < 0.5 && en > 20) || 'cloneAx' in v || 'cloneFade' in v) tl.remove(c)
        else if (st >= 104) c.startTime(st - CUT)
      }
      // the column of sections follows the thumb 1:1 (a fixed-length tween moved it slower than the finger, so swipes felt stuck)
      const colTw = tl.getChildren(false, true, false).find((c: any) => c.targets?.().some?.((t: any) => t?.classList?.contains('tr-scroll'))) as any
      const col = document.querySelector('.tr-scroll') as HTMLElement
      const unitPx = 3.9007 * window.innerHeight / 100
      phoneDur = Math.max(120, (col.offsetHeight + window.innerHeight * 0.1) / unitPx)
      colTw?.duration(phoneDur)
      for (const c of tl.getChildren(false, true, false)) { const t0 = (c as any).targets?.()[0]; if (Math.abs(c.startTime() - (772 - CUT)) < 0.5 && t0 && t0.constructor === Object && Object.keys(t0).every(k => k === '_gsap')) tl.remove(c) } // the old end marker
      tl.to({}, { duration: 1 }, 192 - CUT + phoneDur)
      ;(document.querySelector('.layout__page') as HTMLElement).style.minHeight = `${100 + (192 - CUT + phoneDur + 1) * 3.9007}vh`
      ScrollTrigger.refresh()
    }
    ;(window as any).__envTl = phone ? { start: 192 - CUT, dur: phoneDur, end: 192 - CUT + phoneDur } : { start: 192, dur: 581, end: 773 } // read by utils/columnScroll
    ;(window as any).__envMainTl = tl // read by utils/scrollTop
    if (import.meta.env.DEV) (window as any).__tresCtx = tresCanvasRef.value?.context // dev: renderer stats for perf checks

  }, 600)
}


// The 3D loop stays stopped, and screen draws are dropped, until the shader warm-up below has run, so the preloader never freezes
// behind a wall of synchronous compiles. The preloader waits for 'scene:ready' before it lifts.
let warmRuns = 0
let holdTimer = 0, origRender: any = null, warming = false
const capFps = tier !== 'high'
let frameAt = 0, drawnAt = 0, drawFrame = true
let reflList: any[] | null = null, reflAge = 0 // meshes the mirror pass may hide (rebuilt every ~1.5 s)
if (location.pathname === '/' || !location.pathname.replace(/\/+$/, '')) (window as any).__sceneReady = false
function holdRender() {
  ;(window as any).__sceneReady = false
  let tries = 0
  const grab = () => {
    const ctx = tresCanvasRef.value?.context, r = ctx?.renderer?.instance
    if (!r) { if (++tries < 1200) requestAnimationFrame(grab); return }
    // Tres restarts its own loop once its renderer is ready, so keep it stopped until releaseRender()
    // three asks the driver for each program's link status right after compiling it, which waits for the compile on the page's
    // thread; without the check, drivers that compile in parallel (Mac, Android) do it in the background. Errors still show in dev.
    r.debug.checkShaderErrors = import.meta.env.DEV
    origRender = r.render
    r.render = function (this: any, sc: any, cam: any) {
      // once the sections cover the screen the landing scene is invisible: draw nothing, mirror pass included (it kept ~2000 calls/s going)
      if (document.documentElement.dataset.covered === '1') return
      // below the high tier the scene draws at most 60 times a second: a 120/144 Hz laptop screen drew it twice as often on a chip that
      // was already the bottleneck. Every call in one frame (mirror pass, then the screen) follows the frame's decision.
      if (capFps && !warming) {
        const now = performance.now()
        if (now - frameAt > 4) { frameAt = now; drawFrame = now - drawnAt >= 15.5; if (drawFrame) drawnAt = now }
        if (!drawFrame) return
      }
      const rt = this.getRenderTarget()
      if (!(window as any).__sceneReady && !warming) return // held: no draw at all, the mirror's render-target pass included
      // The mirror pass draws the scene into a render target, which would compile every material a second time (a different shader
      // variant). It is blurred and faint, so it draws with plain same-colour materials instead: same look, half the shader work.
      if (rt !== null && sc === ctx.scene.value && cam !== cameraRef.value && !location.search.includes("noovr")) {
        if (!reflList || ++reflAge > 90) { reflList = []; reflAge = 0; sc.traverse((o: any) => { if (o.isMesh && o.material?.isMeshStandardMaterial) reflList!.push(o) }) } // rebuilt every ~1.5 s
        // tunnel walls / ceiling are near-black, so leaving them out of the mirror changes nothing visible (and saves their shaders);
        // the chambers keep their real materials so the reflection stays smooth (flat stand-ins broke it into cells)
        const vis = reflList.map((o: any) => o.visible)
        reflList.forEach((o: any) => { if (!o.material.name) o.visible = false })
        try { return origRender.call(this, sc, cam) } finally { reflList.forEach((o: any, i: number) => { o.visible = vis[i] }) }
      }
      return origRender.call(this, sc, cam)
    }
    holdTimer = window.setInterval(() => { if (!(window as any).__sceneReady && !warming) ctx.loop?.stop() }, 30)
    ctx.loop?.stop()
  }
  grab()
  setTimeout(releaseRender, 25000) // never hold forever
}
function releaseRender() {
  if ((window as any).__sceneReady) return
  ;(window as any).__sceneReady = true
  clearInterval(holdTimer)
  const ctx = tresCanvasRef.value?.context
  ctx?.loop?.start()
  window.dispatchEvent(new Event('scene:ready'))
}

// ANGLE/D3D finishes compiling a shader at its first draw, so "async compile" does not help on Windows. Instead the scene is drawn
// once into a 1 px scissor: every program the hero needs (incl. the mirror pass) compiles behind the preloader, nothing visible is shown.
// Programs for later sections (side chambers, transition, headline) are compiled afterwards, one group at a time, while the hero is up.
async function warmShaders() {
  if (warmRuns > 0) return
  warmRuns++
  const ctx = tresCanvasRef.value?.context, r = ctx?.renderer?.instance, sc = ctx?.scene?.value, cam = cameraRef.value?.value ?? cameraRef.value
  if (!r || !sc || !cam) return releaseRender()
  const frame = () => new Promise<void>(res => requestAnimationFrame(() => res()))
  // one material per step, the page breathes in between (so the preloader animates and its bar moves). `warming` stays off meanwhile:
  // the render loop must not draw in those pauses (a full draw of the scene compiled everything in one 3-4 s task)
  // the mirrored floor draws into a render target, which needs its own variant of each shader: warm those too (any small target
  // gives the same variant), skipping the materials the mirror pass hides (no name: tunnel walls, ceiling)
  const rt = new THREE.WebGLRenderTarget(4, 4)
  await sliceWarm(r, sc, cam, (s2: any, c2: any) => origRender.call(r, s2, c2), (p: number) => window.dispatchEvent(new CustomEvent('scene:progress', { detail: p })), { rt, rtSkip: (m: any) => !m.name })
  // then a few real frames through the 1 px scissor: the mirror pass and the small programs (text, dust)
  warming = true
  r.setScissorTest(true); r.setScissor(0, 0, 1, 1)
  ctx.loop?.start()
  await frame(); await frame(); await frame()
  ctx.loop?.stop()
  warming = false
  r.setScissorTest(false)
  releaseRender()
  window.dispatchEvent(new Event('shaders:warm'))
  setTimeout(adaptQuality, 1500)
  // phase B: hidden groups, material by material (each shown only inside its own warm-up step)
  await new Promise(res => setTimeout(res, 1200))
  for (const g of [...sc.children]) {
    if (g.visible) continue
    await stillFor(400) // each compile freezes the page a few hundred ms: never in the middle of a scroll or a move
    await sliceWarm(r, sc, cam, (s2: any, c2: any) => origRender.call(r, s2, c2), undefined, { only: g, rt, rtSkip: (m: any) => !m.name, show: (on) => { g.visible = on } })
    await new Promise(res => setTimeout(res, 250))
  }
  rt.dispose()
  window.dispatchEvent(new Event('shaders:warm'))
}

// resolves once the visitor has not scrolled, moved, touched or typed for `ms` (checked every 100 ms; gives up waiting after 8 s, so
// the later sections still get their shaders before anyone could reach them)
let inputAt = 0
for (const e of ['wheel', 'pointermove', 'pointerdown', 'touchmove', 'keydown', 'scroll']) addEventListener(e, () => { inputAt = performance.now() }, { passive: true, capture: true })
function stillFor(ms: number) {
  const t0 = performance.now()
  return new Promise<void>((res) => { const check = () => (performance.now() - inputAt >= ms || performance.now() - t0 > 8000 ? res() : setTimeout(check, 100)); check() })
}

// Weak GPU (integrated graphics): keep the mirrored floor but render it smaller, then drop the pixel ratio if still slow.
function adaptQuality(level = 0) {
  let n = 0, t0 = 0
  const tick = (t: number) => {
    if (!t0) t0 = t
    if (++n < 90) return requestAnimationFrame(tick)
    if (90000 / (t - t0) >= 52 || level >= 2) return
    if (level === 0) { /* keep the mirror sharp: lower the pixel ratio instead */ }
    else { pixelRatio.value = 1 } // the mirror itself is never removed or shrunk
    setTimeout(() => adaptQuality(level + 1), 1500)
  }
  requestAnimationFrame(tick)
}

// --- ICOMAT INTEGRATION HANDLERS ---
function onPreloaderComplete() {
  document.body.style.overflow = ''
  if ((window as any).lenisInstance) (window as any).lenisInstance.start()
  window.dispatchEvent(new Event('preloader:done'))

  // 1. Animate Navbar & Topbar in
  navbarRef.value?.animIn?.()

  // 2. Laser-Cutting Reveal for ENVISYS Text (First the background ENVISYS arrives)
  scrollProxy.textOpacity = 1
  scrollProxy.textScale = 0.44

  const laserProgress = { x: -80 }
  if (bgTextRef.value) {
    bgTextRef.value.fillOpacity = 0.75
    bgTextRef.value.clipRect = [-80, -30, -80, 30]
    if (bgTextRef.value.sync) bgTextRef.value.sync()
  }
  if (bgTextVideoRefA.value) {
    bgTextVideoRefA.value.clipRect = [-80, -30, -80, 30]
    if (bgTextVideoRefA.value.sync) bgTextVideoRefA.value.sync()
  }
  if (bgTextVideoRefB.value) {
    bgTextVideoRefB.value.clipRect = [-80, -30, -80, 30]
    if (bgTextVideoRefB.value.sync) bgTextVideoRefB.value.sync()
  }

  gsap.to(laserProgress, {
    x: 80,
    duration: 1.15,
    ease: 'power3.inOut',
    delay: 0.15,
    onUpdate: () => {
      textClipRect.value = [-80, -30, laserProgress.x, 30]
      if (bgTextRef.value) {
        bgTextRef.value.clipRect = [-80, -30, laserProgress.x, 30]
        if (bgTextRef.value.sync) bgTextRef.value.sync()
      }
      if (bgTextVideoRefA.value) {
        bgTextVideoRefA.value.clipRect = [-80, -30, laserProgress.x, 30]
        if (bgTextVideoRefA.value.sync) bgTextVideoRefA.value.sync()
      }
      if (bgTextVideoRefB.value) {
        bgTextVideoRefB.value.clipRect = [-80, -30, laserProgress.x, 30]
        if (bgTextVideoRefB.value.sync) bgTextVideoRefB.value.sync()
      }
    },
    onComplete: () => {
      textClipRect.value = null
      if (bgTextRef.value) {
        bgTextRef.value.clipRect = null
        if (bgTextRef.value.sync) bgTextRef.value.sync()
      }
      if (bgTextVideoRefA.value) {
        bgTextVideoRefA.value.clipRect = null
        if (bgTextVideoRefA.value.sync) bgTextVideoRefA.value.sync()
      }
      if (bgTextVideoRefB.value) {
        bgTextVideoRefB.value.clipRect = null
        if (bgTextVideoRefB.value.sync) bgTextVideoRefB.value.sync()
      }
      // 3. Trigger bottom-left & mid-right typography STRICTLY AFTER ENVISYS has arrived!
      heroOverlayRef.value?.playEntrance?.()
    }
  })
}

function onScrollDown() {
  if ((window as any).lenisInstance) {
    (window as any).lenisInstance.scrollTo(window.innerHeight, { duration: 1.5, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  } else {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
  }
}

// "Build w/ Envisys" (navbar and page) opens the contact drawer
const contactOpen = ref(false)
function handleBuildClick() {
  contactOpen.value = true
}

onMounted(() => {
  ;(window as any).telemetryCalloutsRef = telemetryCalloutsRef
  // Pre-set navbar opacity to 0 until preloader completes
  gsap.set(['.Header_topBar__t3Nfy', '.Header_header__qBw1J'], { opacity: 0, y: -20 })
})
</script>


<style>
@import "./assets/style.css";

/* ── 6.5×100vh scroll space for deeper cinematic timing and resting plateau ── */
.layout__page { min-height: 3115vh; } /* 100vh + 3.9007vh per timeline unit; timeline ends at 773 */

body, #app { background: transparent !important; overflow-x: hidden; }
.preloader, .loader, .popup.faq { display: none !important; }
.start-screen-wrapper,.start-screen,.main-page,.layout,.layout__page { visibility:visible !important; opacity:1 !important; }
.start-header,.start-screen__footer,.nightmode-label { opacity:1 !important; visibility:visible !important; }
.start-screen__mode-switcher { visibility:visible !important; opacity:1 !important; z-index:50; cursor:pointer; }

/* Force ALL wrappers transparent — override scoped styles */
[data-v-34202237].start-screen,
[data-v-34202237].start-screen.night-mode,
[data-v-34202237].start-screen-wrapper,
[data-v-314f53c6].layout,
[data-v-314f53c6] .layout__page {
  background: transparent !important;
  background-color: transparent !important;
}

/* ── Fixed canvas — stays in background while page scrolls ── */
.canvas-fixed-wrap {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  z-index: 0;
  pointer-events: auto; /* MUST be auto for raycaster chamber clicks! */
}
/* touch screens: let swipes fall through to the native scroller (smooth on any phone); there is no hover to aim at the chamber anyway */
@media (hover: none) and (pointer: coarse) { .canvas-fixed-wrap, .canvas-fixed-wrap canvas { pointer-events: none !important; touch-action: pan-y !important; } }
html[data-covered="1"] .canvas-fixed-wrap {
  pointer-events: none;
  visibility: hidden;
}

/* Film grain - High-performance texture (zero SVG filter stalls, 120+ FPS) */
.film-grain {
  position: fixed;
  inset: -50px;
  pointer-events: none;
  z-index: 995;
  opacity: 0.07;
  mix-blend-mode: overlay;
  background-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(%23n)"/></svg>');
  background-size: 220px 220px;
  animation: film-grain-shift 0.6s steps(6) infinite;
}
@keyframes film-grain-shift {
  0% { transform: translate(0, 0); }
  17% { transform: translate(-31px, 18px); }
  33% { transform: translate(24px, -27px); }
  50% { transform: translate(-12px, -35px); }
  67% { transform: translate(33px, 21px); }
  83% { transform: translate(-26px, 29px); }
  100% { transform: translate(0, 0); }
}

/* ── Volumetric Atmospheric Haze (Kills pure digital black without compositor blend stalls) ── */
.volumetric-haze {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  pointer-events: none;
  z-index: 4;
  /* Grade: crush the edges, never lift the blacks. Cool-neutral, no tint. */
  background:
    radial-gradient(ellipse 78% 70% at 50% 46%, transparent 38%, rgba(2, 3, 6, 0.62) 100%),
    linear-gradient(180deg, rgba(3, 5, 9, 0.28) 0%, transparent 28%, transparent 72%, rgba(2, 3, 6, 0.4) 100%);
}

/* ── Smoky Frosted Blob & Info Block ── */
.smoke-blob {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  z-index: 990;
  pointer-events: none;
  
  /* the chamber stays readable on the left; a deep navy-black falls in from the right, behind the spec card */
  background: linear-gradient(90deg, rgba(4, 6, 10, 0) 16%, rgba(4, 6, 10, 0.88) 48%, rgba(4, 6, 10, 0.97) 100%);
  
  --cx: 50vw;
  --cy: 50vh;
  --radius: 0px;
  
  /* the shade opens from where the chamber was clicked */
  mask-image: radial-gradient(circle at var(--cx) var(--cy), black calc(var(--radius) * 0.6), transparent var(--radius));
  -webkit-mask-image: radial-gradient(circle at var(--cx) var(--cy), black calc(var(--radius) * 0.6), transparent var(--radius));
}

.smoke-blob::before {
  content: "";
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)"/></svg>');
  mix-blend-mode: overlay;
  opacity: 0.12; /* Grainy dither */
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .smoke-blob {
    --radius: 2000px !important;
    opacity: 0;
  }
}

@supports not (backdrop-filter: blur(12px)) {
  .smoke-blob {
    background: rgba(30, 30, 30, 0.85);
  }
}

/* ── Ensure wrappers are transparent so background shows through ── */
.layout, .layout__page, .main-page, .start-screen, .start-screen-wrapper, .start-screen__canvas-wrapper, #scroller {
  background: transparent !important;
  background-color: transparent !important;
}

/* ── Dynamic Page Background ── */
.page-background {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  z-index: -1;
  background: radial-gradient(ellipse 85% 75% at 50% 45%, #223a3d 0%, #122124 50%, #0a1315 100%);
  overflow: hidden;
  pointer-events: none;
}

.vignette {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  pointer-events: none;
  background: radial-gradient(circle at 50% 50%, transparent 50%, rgba(5, 10, 11, 0.48) 100%);
}

.bg-grain {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  pointer-events: none;
  background-image: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)"/></svg>');
  opacity: 0.045;
  mix-blend-mode: overlay;
  animation: grain-step 0.125s steps(1) infinite;
}
@media (max-width: 768px) {
  .bg-grain { opacity: 0.03; }
}

html.ci-open .Hero_text__cn7Li { opacity: 0 !important; transition: opacity 0.25s; } /* the hero copy must not show through the open spec card */
.info-block {
  position: fixed;
  top: 50%;
  right: 6vw;
  transform: translateY(-50%);
  width: min(30vw, 460px);
  color: #eef3fa;
  font-family: 'Geist', sans-serif;
  z-index: 1001;
  pointer-events: none;
  visibility: hidden;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding-left: 2.2vw;
  border-left: 1px solid rgba(238, 243, 250, 0.18);
}
.info-close-btn { position: absolute; top: -12px; right: -6px; z-index: 2; margin: 0; width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: rgba(238, 243, 250, 0.1); color: #eef3fa; cursor: pointer; transition: background 0.3s ease, color 0.3s ease; }
.info-close-btn svg { transition: transform 0.45s cubic-bezier(0.2, 0.9, 0.2, 1); }
.info-close-btn:hover { background: #eef3fa; color: #0a0a0c; }
.info-close-btn:hover svg { transform: rotate(90deg); }
.info-close-btn:focus-visible { outline: 2px solid #ff6a1a; outline-offset: 3px; }
.info-index { max-width: calc(100% - 56px); display: flex; align-items: center; gap: 10px; font-family: 'Geist Mono', monospace; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 2.4vh; }
.info-index i { width: 8px; height: 8px; border-radius: 50%; background: #ff6a1a; box-shadow: 0 0 0 5px rgba(255, 106, 26, 0.2); }
.info-index span { opacity: 0.6; }
.info-title { margin: 0 0 3vh; display: flex; flex-direction: column; gap: 6px; font-family: var(--font-display); font-weight: 400; line-height: 0.95; letter-spacing: -0.02em; }
.info-title small { font-family: 'Geist Mono', monospace; font-size: 13px; letter-spacing: 0.2em; opacity: 0.6; }
.info-title > span { font-size: clamp(40px, 4.6vw, 84px); }
.info-title .hy { font-family: 'Geist', sans-serif; font-style: normal; font-weight: 600; letter-spacing: 0; padding: 0 0.04em; }
.info-stat { display: flex; flex-direction: column; gap: 6px; margin-bottom: 3vh; }
.info-stat small { font-family: 'Geist Mono', monospace; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.6; }
.info-stat b { font-family: var(--font-display); font-weight: 400; font-size: clamp(22px, 2.2vw, 40px); letter-spacing: -0.02em; color: #ff8a4a; }
.info-desc { margin: 0 0 3vh; font-size: clamp(16px, 1.15vw, 19px); line-height: 1.55; opacity: 0.85; }
.info-specs { margin: 0 0 4vh; width: 100%; border-top: 1px solid rgba(238, 243, 250, 0.16); }
.info-specs div { display: flex; justify-content: space-between; gap: 16px; padding: 1.5vh 0; border-bottom: 1px solid rgba(238, 243, 250, 0.16); }
.info-specs dt { font-family: 'Geist Mono', monospace; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.6; align-self: center; }
.info-specs dd { margin: 0; font-size: 16px; text-align: right; }
.info-cta { display: inline-flex; align-items: center; gap: 12px; padding: 16px 24px; border-radius: 40px; background: #ff6a1a; color: #0a0a0c; font-family: 'Geist Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none; transition: background 0.4s, gap 0.4s; }
.info-cta:hover { background: #ff8a4a; gap: 18px; }
.info-cta svg { width: 10px; height: 10px; }
@media (max-width: 800px) {
  .info-block { top: auto; right: 5vw; left: 5vw; bottom: 5vh; transform: none; width: auto; padding: 22px; border: 1px solid rgba(238, 243, 250, 0.18); border-radius: 22px; background: rgba(4, 6, 10, 0.86); }
  .info-close-btn { top: 14px; right: 14px; }
  .info-title > span { font-size: 36px; }
  .info-desc { display: none; }
}
</style>
