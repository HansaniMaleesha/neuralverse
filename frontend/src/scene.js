import * as THREE from 'three';

export function initScene() {
    const canvas = document.querySelector('#magic-bg');
    if (!canvas) return;

    const scene = new THREE.Scene();
    // Dark fog to blend elements in the distance
    scene.fog = new THREE.FogExp2(0x050505, 0.015);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // ── Floating Candles ──────────────────────────────────────────────────
    const candles = [];
    const candleGeometry = new THREE.CylinderGeometry(0.4, 0.4, 3.5, 16);
    const candleMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xfff5e6, 
        roughness: 0.9,
        emissive: 0x221100 
    });

    for (let i = 0; i < 20; i++) {
        const candleGroup = new THREE.Group();
        
        const candleMesh = new THREE.Mesh(candleGeometry, candleMaterial);
        candleGroup.add(candleMesh);

        // Candle flame
        const flameGeometry = new THREE.ConeGeometry(0.3, 1.2, 8);
        const flameMaterial = new THREE.MeshBasicMaterial({ color: 0xffbb33 });
        const flame = new THREE.Mesh(flameGeometry, flameMaterial);
        flame.position.y = 2.2;
        candleGroup.add(flame);

        // Candle light
        const light = new THREE.PointLight(0xffaa00, 2.5, 25);
        light.position.y = 2.5;
        candleGroup.add(light);

        // Random position
        candleGroup.position.x = (Math.random() - 0.5) * 90;
        candleGroup.position.y = (Math.random() - 0.5) * 60;
        candleGroup.position.z = (Math.random() - 0.5) * 60 - 15;
        
        // Random drift factors
        candleGroup.userData = {
            speed: Math.random() * 0.02 + 0.01,
            offset: Math.random() * Math.PI * 2,
            baseY: candleGroup.position.y
        };

        scene.add(candleGroup);
        candles.push(candleGroup);
    }

    // ── Magical Sparks (Upward) ──────────────────────────────────────────
    const sparksGeometry = new THREE.BufferGeometry();
    const sparksCount = 400;
    const sparksPositions = new Float32Array(sparksCount * 3);
    const sparksVelocities = [];

    for (let i = 0; i < sparksCount * 3; i += 3) {
        sparksPositions[i] = (Math.random() - 0.5) * 120;
        sparksPositions[i+1] = (Math.random() - 0.5) * 100;
        sparksPositions[i+2] = (Math.random() - 0.5) * 80;
        sparksVelocities.push({
            y: Math.random() * 0.06 + 0.02,
            x: (Math.random() - 0.5) * 0.03
        });
    }
    sparksGeometry.setAttribute('position', new THREE.BufferAttribute(sparksPositions, 3));
    
    // Create circular particle texture for sparks
    const canvas2D = document.createElement('canvas');
    canvas2D.width = 16;
    canvas2D.height = 16;
    const ctx = canvas2D.getContext('2d');
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(110, 231, 183, 1)'); // Slytherin green sparks
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 16, 16);
    const sparkTexture = new THREE.CanvasTexture(canvas2D);

    const sparksMaterial = new THREE.PointsMaterial({
        size: 0.8,
        map: sparkTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const sparks = new THREE.Points(sparksGeometry, sparksMaterial);
    scene.add(sparks);

    // ── Floating Petals / Feathers (Downward) ────────────────────────────
    const petalsGeometry = new THREE.BufferGeometry();
    const petalsCount = 150;
    const petalsPositions = new Float32Array(petalsCount * 3);
    const petalsVelocities = [];

    for (let i = 0; i < petalsCount * 3; i += 3) {
        petalsPositions[i] = (Math.random() - 0.5) * 120;
        petalsPositions[i+1] = (Math.random() - 0.5) * 100 + 50; // Start higher
        petalsPositions[i+2] = (Math.random() - 0.5) * 60;
        petalsVelocities.push({
            y: -(Math.random() * 0.03 + 0.01),
            x: (Math.random() - 0.5) * 0.05
        });
    }
    petalsGeometry.setAttribute('position', new THREE.BufferAttribute(petalsPositions, 3));
    
    // Create petal texture
    const petalCanvas = document.createElement('canvas');
    petalCanvas.width = 32;
    petalCanvas.height = 32;
    const pctx = petalCanvas.getContext('2d');
    pctx.fillStyle = 'rgba(220, 220, 220, 0.7)'; // White/grey feather-like
    pctx.beginPath();
    pctx.ellipse(16, 16, 4, 14, Math.PI / 4, 0, 2 * Math.PI);
    pctx.fill();
    const petalTexture = new THREE.CanvasTexture(petalCanvas);

    const petalsMaterial = new THREE.PointsMaterial({
        size: 2.5,
        map: petalTexture,
        transparent: true,
        opacity: 0.6,
        depthWrite: false
    });
    const petals = new THREE.Points(petalsGeometry, petalsMaterial);
    scene.add(petals);

    // ── Mouse Magic Dust (Tinkerbell) ────────────────────────────────────
    const mouseDustCount = 500;
    const mouseDustGeometry = new THREE.BufferGeometry();
    const mouseDustPositions = new Float32Array(mouseDustCount * 3);
    const mouseDustLifetimes = new Float32Array(mouseDustCount);
    const mouseDustVelocities = [];

    for (let i = 0; i < mouseDustCount; i++) {
        mouseDustPositions[i * 3] = 9999; // Hide initially
        mouseDustLifetimes[i] = 0;
        mouseDustVelocities.push({ x: 0, y: 0 });
    }
    mouseDustGeometry.setAttribute('position', new THREE.BufferAttribute(mouseDustPositions, 3));
    mouseDustGeometry.setAttribute('lifetime', new THREE.BufferAttribute(mouseDustLifetimes, 1));

    // Custom shader material for fading dust
    const mouseDustMaterial = new THREE.ShaderMaterial({
        uniforms: {
            color: { value: new THREE.Color(0xffea00) }, // Bright glowing gold Tinkerbell color
            pointTexture: { value: sparkTexture } // Reusing spark texture
        },
        vertexShader: `
            attribute float lifetime;
            varying float vLifetime;
            void main() {
                vLifetime = lifetime;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = (40.0 * lifetime) * (30.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform vec3 color;
            uniform sampler2D pointTexture;
            varying float vLifetime;
            void main() {
                if (vLifetime <= 0.0) discard;
                vec4 texColor = texture2D(pointTexture, gl_PointCoord);
                gl_FragColor = vec4(color, texColor.a * vLifetime);
            }
        `,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true
    });

    const mouseDust = new THREE.Points(mouseDustGeometry, mouseDustMaterial);
    scene.add(mouseDust);

    let dustIndex = 0;
    window.addEventListener('mousemove', (e) => {
        // Convert screen coordinates to world coordinates on z=10 plane (closer to camera)
        const vFOV = THREE.MathUtils.degToRad(camera.fov);
        const distance = camera.position.z - 10;
        const heightAtZ10 = 2 * Math.tan(vFOV / 2) * distance;
        const widthAtZ10 = heightAtZ10 * camera.aspect;

        const normalizedX = (e.clientX / window.innerWidth) * 2 - 1;
        const normalizedY = -(e.clientY / window.innerHeight) * 2 + 1;

        const mouseX = (normalizedX * widthAtZ10) / 2;
        const mouseY = (normalizedY * heightAtZ10) / 2;

        // Emit a few dust particles per movement
        for(let j = 0; j < 3; j++) {
            dustIndex = (dustIndex + 1) % mouseDustCount;
            mouseDustPositions[dustIndex * 3] = mouseX + (Math.random() - 0.5) * 1.5;
            mouseDustPositions[dustIndex * 3 + 1] = mouseY + (Math.random() - 0.5) * 1.5;
            mouseDustPositions[dustIndex * 3 + 2] = 10; // Slightly in front of other elements
            mouseDustLifetimes[dustIndex] = 1.0; // Full life
            
            // Random scatter velocity
            mouseDustVelocities[dustIndex].x = (Math.random() - 0.5) * 0.15;
            mouseDustVelocities[dustIndex].y = (Math.random() - 0.5) * 0.15 - 0.05; // Slight gravity pulling down
        }
    });

    // Ambient light
    scene.add(new THREE.AmbientLight(0x111122));

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Animate candles
        candles.forEach((candle, i) => {
            candle.position.y = candle.userData.baseY + Math.sin(time + candle.userData.offset) * 1.5;
            candle.rotation.y = Math.sin(time * 0.5 + i) * 0.1;
            candle.rotation.x = Math.cos(time * 0.3 + i) * 0.05;
            
            // Flicker light
            const light = candle.children[2];
            light.intensity = 2.5 + Math.sin(time * 15 + i) * 0.3;
        });

        // Animate sparks
        const sparkPos = sparksGeometry.attributes.position.array;
        for (let i = 0; i < sparksCount; i++) {
            sparkPos[i * 3 + 1] += sparksVelocities[i].y; // Move up
            sparkPos[i * 3] += sparksVelocities[i].x;     // Drift sideways
            
            // Reset to bottom if too high
            if (sparkPos[i * 3 + 1] > 60) {
                sparkPos[i * 3 + 1] = -60;
                sparkPos[i * 3] = (Math.random() - 0.5) * 120;
            }
        }
        sparksGeometry.attributes.position.needsUpdate = true;

        // Animate petals/feathers
        const petalPos = petalsGeometry.attributes.position.array;
        for (let i = 0; i < petalsCount; i++) {
            petalPos[i * 3 + 1] += petalsVelocities[i].y; // Move down
            petalPos[i * 3] += petalsVelocities[i].x + Math.sin(time + i) * 0.01; // Flutter
            
            // Reset to top if too low
            if (petalPos[i * 3 + 1] < -60) {
                petalPos[i * 3 + 1] = 60;
                petalPos[i * 3] = (Math.random() - 0.5) * 120;
            }
        }
        petalsGeometry.attributes.position.needsUpdate = true;

        // Animate mouse dust
        const mPos = mouseDustGeometry.attributes.position.array;
        const mLife = mouseDustGeometry.attributes.lifetime.array;
        for (let i = 0; i < mouseDustCount; i++) {
            if (mLife[i] > 0) {
                mLife[i] -= 0.015; // Slowly fade out
                mPos[i * 3] += mouseDustVelocities[i].x;
                mPos[i * 3 + 1] += mouseDustVelocities[i].y;
            } else if (mPos[i*3] !== 9999) {
                mPos[i*3] = 9999; // Move out of view once dead
            }
        }
        mouseDustGeometry.attributes.position.needsUpdate = true;
        mouseDustGeometry.attributes.lifetime.needsUpdate = true;

        renderer.render(scene, camera);
    }

    animate();
}
