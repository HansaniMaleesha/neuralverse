/**
 * NeuralVerse — Three.js 3D Scene Engine
 * Creates and manages the particle universe visualization.
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ── Constants ────────────────────────────────────────────────────────────────
const AMBIENT_PARTICLE_COUNT = 3000;
const NLP_PARTICLE_COUNT = 2000;
const ENTITY_PARTICLE_COUNT = 200;
const FIELD_SIZE = 50;

// ── Emotion → Color mapping ─────────────────────────────────────────────────
const EMOTION_COLORS = {
  joy: new THREE.Color("#FFD700"),
  sadness: new THREE.Color("#4A90D9"),
  anger: new THREE.Color("#FF4444"),
  fear: new THREE.Color("#9B59B6"),
  surprise: new THREE.Color("#FF69B4"),
  trust: new THREE.Color("#2ECC71"),
  anticipation: new THREE.Color("#F39C12"),
  disgust: new THREE.Color("#795548"),
};

const SENTIMENT_COLORS = {
  positive: new THREE.Color("#34D399"),
  neutral: new THREE.Color("#94A3B8"),
  negative: new THREE.Color("#F43F5E"),
};

export class NeuralScene {
  constructor(container) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.mouse = new THREE.Vector2(0, 0);
    this.analysisData = null;
    this.targetPositions = null;
    this.targetColors = null;
    this.isTransitioning = false;
    this.transitionProgress = 0;

    this._init();
    this._createAmbientParticles();
    this._createNLPParticles();
    this._createConnectionLines();
    this._addEventListeners();
    this._animate();
  }

  _init() {
    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0a0f, 1);
    this.container.appendChild(this.renderer.domElement);

    // Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.008);

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.camera.position.set(0, 5, 35);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 80;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.3;

    // Lights
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x7c3aed, 2, 100);
    pointLight1.position.set(20, 20, 20);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 1.5, 100);
    pointLight2.position.set(-20, -10, -20);
    this.scene.add(pointLight2);
  }

  // ── Ambient Background Particles ────────────────────────────────────────
  _createAmbientParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(AMBIENT_PARTICLE_COUNT * 3);
    const colors = new Float32Array(AMBIENT_PARTICLE_COUNT * 3);
    const sizes = new Float32Array(AMBIENT_PARTICLE_COUNT);

    const baseColors = [
      new THREE.Color("#7c3aed"),
      new THREE.Color("#06b6d4"),
      new THREE.Color("#f43f5e"),
      new THREE.Color("#34d399"),
      new THREE.Color("#fbbf24"),
    ];

    for (let i = 0; i < AMBIENT_PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // Distribute in a sphere
      const radius = FIELD_SIZE * (0.5 + Math.random() * 0.5);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      // Random color from palette
      const color = baseColors[Math.floor(Math.random() * baseColors.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] = Math.random() * 2 + 0.5;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.ambientParticles = new THREE.Points(geometry, material);
    this.scene.add(this.ambientParticles);
  }

  // ── NLP Analysis Particles (main visualization) ─────────────────────────
  _createNLPParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(NLP_PARTICLE_COUNT * 3);
    const colors = new Float32Array(NLP_PARTICLE_COUNT * 3);
    const sizes = new Float32Array(NLP_PARTICLE_COUNT);
    const originalPositions = new Float32Array(NLP_PARTICLE_COUNT * 3);

    // Initial state: clustered in center with slight dispersion
    const defaultColor = new THREE.Color("#7c3aed");
    for (let i = 0; i < NLP_PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const r = 8 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);

      originalPositions[i3] = positions[i3];
      originalPositions[i3 + 1] = positions[i3 + 1];
      originalPositions[i3 + 2] = positions[i3 + 2];

      colors[i3] = defaultColor.r;
      colors[i3 + 1] = defaultColor.g;
      colors[i3 + 2] = defaultColor.b;

      sizes[i] = Math.random() * 3 + 1;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    this.nlpOriginalPositions = originalPositions;

    const material = new THREE.PointsMaterial({
      size: 0.25,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.nlpParticles = new THREE.Points(geometry, material);
    this.scene.add(this.nlpParticles);
  }

  // ── Connection Lines ────────────────────────────────────────────────────
  _createConnectionLines() {
    const geometry = new THREE.BufferGeometry();
    const maxLines = 100;
    const positions = new Float32Array(maxLines * 6); // 2 vertices per line * 3 components
    const colors = new Float32Array(maxLines * 6);

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setDrawRange(0, 0);

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.connectionLines = new THREE.LineSegments(geometry, material);
    this.scene.add(this.connectionLines);
  }

  // ── Update visualization from NLP data ──────────────────────────────────
  updateFromAnalysis(data) {
    this.analysisData = data;
    this._computeTargetState(data);
    this.isTransitioning = true;
    this.transitionProgress = 0;
    this._updateConnectionLines(data);
  }

  _computeTargetState(data) {
    const positions = new Float32Array(NLP_PARTICLE_COUNT * 3);
    const colors = new Float32Array(NLP_PARTICLE_COUNT * 3);

    const { sentiment, emotions, entities } = data;

    // Get dominant emotions (top 3)
    const topEmotions = emotions
      .filter((e) => e.score > 0.1)
      .slice(0, 4);

    // Split particles into groups
    const emotionGroupSize = Math.floor(NLP_PARTICLE_COUNT * 0.6);
    const sentimentGroupSize = Math.floor(NLP_PARTICLE_COUNT * 0.25);
    const entityGroupSize = NLP_PARTICLE_COUNT - emotionGroupSize - sentimentGroupSize;

    let idx = 0;

    // ── Emotion clusters ──
    if (topEmotions.length > 0) {
      const perEmotion = Math.floor(emotionGroupSize / topEmotions.length);
      topEmotions.forEach((emotion, eIdx) => {
        const emotionColor =
          EMOTION_COLORS[emotion.name] || new THREE.Color("#7c3aed");
        const clusterAngle = (eIdx / topEmotions.length) * Math.PI * 2;
        const clusterDist = 8 + emotion.score * 6;
        const cx = Math.cos(clusterAngle) * clusterDist;
        const cz = Math.sin(clusterAngle) * clusterDist;
        const clusterRadius = 3 + emotion.score * 4;

        for (let i = 0; i < perEmotion && idx < emotionGroupSize; i++, idx++) {
          const i3 = idx * 3;
          const r = clusterRadius * Math.cbrt(Math.random());
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);

          positions[i3] = cx + r * Math.sin(phi) * Math.cos(theta);
          positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i3 + 2] = cz + r * Math.cos(phi);

          // Vary the color slightly
          const variation = 0.9 + Math.random() * 0.2;
          colors[i3] = emotionColor.r * variation;
          colors[i3 + 1] = emotionColor.g * variation;
          colors[i3 + 2] = emotionColor.b * variation;
        }
      });
    }

    // Fill remaining emotion slots
    while (idx < emotionGroupSize) {
      const i3 = idx * 3;
      const defaultColor = EMOTION_COLORS.trust;
      const r = 6 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);
      colors[i3] = defaultColor.r;
      colors[i3 + 1] = defaultColor.g;
      colors[i3 + 2] = defaultColor.b;
      idx++;
    }

    // ── Sentiment ring ──
    const sentimentColor = SENTIMENT_COLORS[sentiment.label] || SENTIMENT_COLORS.neutral;
    const ringRadius = 16 + Math.abs(sentiment.compound) * 5;
    for (let i = 0; i < sentimentGroupSize; i++, idx++) {
      const i3 = idx * 3;
      const angle = (i / sentimentGroupSize) * Math.PI * 2;
      const ringVariation = (Math.random() - 0.5) * 2;

      positions[i3] = Math.cos(angle) * (ringRadius + ringVariation);
      positions[i3 + 1] = (Math.random() - 0.5) * 3;
      positions[i3 + 2] = Math.sin(angle) * (ringRadius + ringVariation);

      const variation = 0.85 + Math.random() * 0.3;
      colors[i3] = sentimentColor.r * variation;
      colors[i3 + 1] = sentimentColor.g * variation;
      colors[i3 + 2] = sentimentColor.b * variation;
    }

    // ── Entity nodes ──
    const entityCount = Math.min(entities.length, 8);
    const perEntity = entityCount > 0 ? Math.floor(entityGroupSize / entityCount) : 0;

    for (let e = 0; e < entityCount; e++) {
      const entity = entities[e];
      const entityColor = new THREE.Color(entity.color);
      const angle =
        (e / entityCount) * Math.PI * 2 + Math.PI / 4;
      const dist = 12;
      const ecx = Math.cos(angle) * dist;
      const ecy = 4 + (e % 3) * 3;
      const ecz = Math.sin(angle) * dist;

      for (let i = 0; i < perEntity && idx < NLP_PARTICLE_COUNT; i++, idx++) {
        const i3 = idx * 3;
        const r = 2 * Math.cbrt(Math.random());
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i3] = ecx + r * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = ecy + r * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = ecz + r * Math.cos(phi);

        colors[i3] = entityColor.r;
        colors[i3 + 1] = entityColor.g;
        colors[i3 + 2] = entityColor.b;
      }
    }

    // Fill remaining
    while (idx < NLP_PARTICLE_COUNT) {
      const i3 = idx * 3;
      const r = 10 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);
      colors[i3] = 0.49;
      colors[i3 + 1] = 0.23;
      colors[i3 + 2] = 0.93;
      idx++;
    }

    this.targetPositions = positions;
    this.targetColors = colors;
  }

  _updateConnectionLines(data) {
    const { entities } = data;
    if (entities.length < 2) {
      this.connectionLines.geometry.setDrawRange(0, 0);
      return;
    }

    const positions = this.connectionLines.geometry.attributes.position.array;
    const colors = this.connectionLines.geometry.attributes.color.array;
    let lineIdx = 0;

    const entityCount = Math.min(entities.length, 8);

    // Connect each entity to its neighbors
    for (let i = 0; i < entityCount && lineIdx < 100; i++) {
      for (let j = i + 1; j < entityCount && lineIdx < 100; j++) {
        const angle1 = (i / entityCount) * Math.PI * 2 + Math.PI / 4;
        const angle2 = (j / entityCount) * Math.PI * 2 + Math.PI / 4;
        const dist = 12;

        const p = lineIdx * 6;
        positions[p] = Math.cos(angle1) * dist;
        positions[p + 1] = 4 + (i % 3) * 3;
        positions[p + 2] = Math.sin(angle1) * dist;
        positions[p + 3] = Math.cos(angle2) * dist;
        positions[p + 4] = 4 + (j % 3) * 3;
        positions[p + 5] = Math.sin(angle2) * dist;

        const c1 = new THREE.Color(entities[i].color);
        const c2 = new THREE.Color(entities[j].color);
        colors[p] = c1.r;
        colors[p + 1] = c1.g;
        colors[p + 2] = c1.b;
        colors[p + 3] = c2.r;
        colors[p + 4] = c2.g;
        colors[p + 5] = c2.b;

        lineIdx++;
      }
    }

    this.connectionLines.geometry.attributes.position.needsUpdate = true;
    this.connectionLines.geometry.attributes.color.needsUpdate = true;
    this.connectionLines.geometry.setDrawRange(0, lineIdx * 2);
  }

  // ── Animation Loop ──────────────────────────────────────────────────────
  _animate() {
    requestAnimationFrame(() => this._animate());

    const elapsed = this.clock.getElapsedTime();
    const delta = this.clock.getDelta();

    // Ambient particle drift
    this._animateAmbient(elapsed);

    // NLP particle transition + organic motion
    this._animateNLP(elapsed, delta);

    // Controls
    this.controls.update();

    // Render
    this.renderer.render(this.scene, this.camera);
  }

  _animateAmbient(time) {
    const positions = this.ambientParticles.geometry.attributes.position.array;
    for (let i = 0; i < AMBIENT_PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      // Slow organic drift
      positions[i3] += Math.sin(time * 0.1 + i * 0.01) * 0.003;
      positions[i3 + 1] += Math.cos(time * 0.08 + i * 0.02) * 0.003;
      positions[i3 + 2] += Math.sin(time * 0.12 + i * 0.015) * 0.002;
    }
    this.ambientParticles.geometry.attributes.position.needsUpdate = true;
    this.ambientParticles.rotation.y = time * 0.01;
  }

  _animateNLP(time, delta) {
    const positions = this.nlpParticles.geometry.attributes.position.array;
    const colors = this.nlpParticles.geometry.attributes.color.array;

    if (this.isTransitioning && this.targetPositions && this.targetColors) {
      // Smooth transition to target state
      this.transitionProgress = Math.min(1, this.transitionProgress + delta * 1.2);
      const t = this._easeOutExpo(this.transitionProgress);

      for (let i = 0; i < NLP_PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        // Position interpolation
        positions[i3] += (this.targetPositions[i3] - positions[i3]) * t * 0.05;
        positions[i3 + 1] += (this.targetPositions[i3 + 1] - positions[i3 + 1]) * t * 0.05;
        positions[i3 + 2] += (this.targetPositions[i3 + 2] - positions[i3 + 2]) * t * 0.05;

        // Color interpolation
        colors[i3] += (this.targetColors[i3] - colors[i3]) * t * 0.08;
        colors[i3 + 1] += (this.targetColors[i3 + 1] - colors[i3 + 1]) * t * 0.08;
        colors[i3 + 2] += (this.targetColors[i3 + 2] - colors[i3 + 2]) * t * 0.08;
      }

      if (this.transitionProgress >= 1) {
        this.isTransitioning = false;
      }
    }

    // Organic breathing motion (always)
    for (let i = 0; i < NLP_PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const offset = i * 0.3;
      positions[i3] += Math.sin(time * 0.5 + offset) * 0.008;
      positions[i3 + 1] += Math.cos(time * 0.4 + offset) * 0.008;
      positions[i3 + 2] += Math.sin(time * 0.6 + offset) * 0.006;
    }

    this.nlpParticles.geometry.attributes.position.needsUpdate = true;
    this.nlpParticles.geometry.attributes.color.needsUpdate = true;

    // Gentle overall rotation
    this.nlpParticles.rotation.y = time * 0.02;
  }

  _easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  // ── Reset ──────────────────────────────────────────────────────────────
  reset() {
    this.analysisData = null;
    const defaultColor = new THREE.Color("#7c3aed");

    // Create reset targets
    const positions = new Float32Array(NLP_PARTICLE_COUNT * 3);
    const colors = new Float32Array(NLP_PARTICLE_COUNT * 3);

    for (let i = 0; i < NLP_PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const r = 8 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);

      colors[i3] = defaultColor.r;
      colors[i3 + 1] = defaultColor.g;
      colors[i3 + 2] = defaultColor.b;
    }

    this.targetPositions = positions;
    this.targetColors = colors;
    this.isTransitioning = true;
    this.transitionProgress = 0;

    this.connectionLines.geometry.setDrawRange(0, 0);
  }

  // ── Event Listeners ─────────────────────────────────────────────────────
  _addEventListeners() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener("mousemove", (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
  }

  dispose() {
    this.renderer.dispose();
    this.controls.dispose();
  }
}
