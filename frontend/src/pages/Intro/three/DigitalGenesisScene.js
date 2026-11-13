// frontend/src/pages/Intro/three/DigitalGenesisScene.js
import * as THREE from 'three';

const CAMPUS_BUILDINGS_META = [
  {
    id: 'admin-building',
    name: 'Administration Building',
    subtitle: 'Executive Governance & Campus Management',
    accent: '#00F0FF',
    center: [0, 2.4, 0]
  },
  {
    id: 'academic-block',
    name: 'Academic Block',
    subtitle: 'Lecture Theaters & Faculty Departments',
    accent: '#38BDF8',
    center: [-2.5, 1.5, -2.5]
  },
  {
    id: 'central-library',
    name: 'Central Library',
    subtitle: 'Research Archives & Digital Learning Rotunda',
    accent: '#8B5CF6',
    center: [2.5, 1.4, -2.5]
  },
  {
    id: 'examination-hall',
    name: 'Examination Hall',
    subtitle: 'Assessment Center & Academic Records',
    accent: '#6366F1',
    center: [-2.5, 1.2, 2.5]
  },
  {
    id: 'student-center',
    name: 'Student Center',
    subtitle: 'Activities, Dining & Student Services',
    accent: '#A855F7',
    center: [2.5, 1.2, 2.5]
  }
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export function initDigitalGenesisScene(container, onCompleteIntro, onHoverBuilding) {
  if (!container) return null;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050d26, 0.028);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
  camera.position.set(0, 16, 20);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x06112a, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const disposables = [];
  const trackGeo = (g) => { disposables.push(g); return g; };
  const trackMat = (m) => { disposables.push(m); return m; };

  // =========================================================================
  // LIGHTING
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0x1e3a8a, 2.0);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x06112a, 1.5);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const cyanDirLight = new THREE.DirectionalLight(0x00f0ff, 2.5);
  cyanDirLight.position.set(10, 20, 12);
  scene.add(cyanDirLight);

  const warmDirLight = new THREE.DirectionalLight(0xfbbF24, 1.8);
  warmDirLight.position.set(-10, 15, -10);
  scene.add(warmDirLight);

  // =========================================================================
  // PHASE 1: LASER BEAM & PLATFORM FORMATION
  // =========================================================================
  const laserGroup = new THREE.Group();
  scene.add(laserGroup);

  // Laser beam from above
  const laserGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.2, 35, 16));
  const laserMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0 }));
  const laserBeam = new THREE.Mesh(laserGeo, laserMat);
  laserBeam.position.set(0, 15, 0);
  laserGroup.add(laserBeam);

  // Expanding Circular Grid Ring
  const circleRingGeo = trackGeo(new THREE.RingGeometry(0.1, 0.2, 64));
  const circleRingMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0 }));
  const circleRing = new THREE.Mesh(circleRingGeo, circleRingMat);
  circleRing.rotation.x = -Math.PI / 2;
  circleRing.position.y = 0.02;
  scene.add(circleRing);

  // Floating Island / Platform
  const platformGeo = trackGeo(new THREE.BoxGeometry(10, 0.8, 10));
  const platformMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.4 }));
  const platformMesh = new THREE.Mesh(platformGeo, platformMat);
  platformMesh.position.y = -0.4;
  platformMesh.scale.set(0.001, 1, 0.001);
  scene.add(platformMesh);

  // Platform Top Grid & Central Plaza
  const pGrid = trackGeo(new THREE.GridHelper(9.5, 19, 0x00f0ff, 0x1e293b));
  pGrid.position.y = 0.01;
  pGrid.material.transparent = true;
  pGrid.material.opacity = 0;
  scene.add(pGrid);

  const plazaGeo = trackGeo(new THREE.CylinderGeometry(1.4, 1.4, 0.04, 32));
  const plazaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 }));
  const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
  plazaMesh.position.y = 0.03;
  plazaMesh.scale.set(0.001, 1, 0.001);
  scene.add(plazaMesh);

  // =========================================================================
  // PHASE 2 & 3: CAMPUS BUILDINGS, ROOF CAGES & CIRCUIT OVERLAYS
  // =========================================================================
  const campusRoot = new THREE.Group();
  scene.add(campusRoot);

  const solidMaterialsList = [];
  const cageMaterialsList = [];
  const interactiveMeshes = [];
  const buildingGroupsMap = {};

  // Window texture generator
  const canvasTex = document.createElement('canvas');
  canvasTex.width = 128; canvasTex.height = 128;
  const ctx = canvasTex.getContext('2d');
  ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 128, 128);
  for (let x = 12; x < 116; x += 16) {
    for (let y = 12; y < 116; y += 20) {
      ctx.fillStyle = Math.random() > 0.2 ? '#fef3c7' : '#00f0ff';
      ctx.fillRect(x, y, 8, 14);
    }
  }
  const buildingTex = trackMat(new THREE.CanvasTexture(canvasTex));

  function createBuilding(width, height, depth, x, z, meta) {
    const group = new THREE.Group();

    // Brick Building Body
    const bGeo = trackGeo(new THREE.BoxGeometry(width, height, depth));
    const bMat = trackMat(new THREE.MeshStandardMaterial({ map: buildingTex, roughness: 0.3, metalness: 0.4, transparent: true, opacity: 0 }));
    solidMaterialsList.push(bMat);
    const bMesh = new THREE.Mesh(bGeo, bMat);
    bMesh.position.y = height / 2;
    if (meta) {
      bMesh.userData = { buildingId: meta.id, meta };
      interactiveMeshes.push(bMesh);
    }
    group.add(bMesh);

    // Blue Roof Tier
    const roofGeo = trackGeo(new THREE.BoxGeometry(width + 0.15, 0.3, depth + 0.15));
    const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x2563eb, emissiveIntensity: 0.4, transparent: true, opacity: 0 }));
    solidMaterialsList.push(roofMat);
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.position.y = height + 0.15;
    group.add(roofMesh);

    // Glowing Gold/Yellow Wireframe Cage on Top Floors
    const cageGeo = trackGeo(new THREE.BoxGeometry(width * 0.9, height * 0.45, depth * 0.9));
    const cageMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24, wireframe: true, transparent: true, opacity: 0 }));
    cageMaterialsList.push(cageMat);
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    cageMesh.position.y = height * 0.75;
    group.add(cageMesh);

    group.position.set(x, 0, z);
    group.scale.set(1, 0.001, 1); // Start collapsed

    if (meta) {
      buildingGroupsMap[meta.id] = { group, meta };
    }

    campusRoot.add(group);
    return group;
  }

  // 8 buildings arranged around the central plaza
  createBuilding(2.0, 2.6, 2.0, -2.5, -2.5, CAMPUS_BUILDINGS_META[1]);
  createBuilding(2.0, 2.8, 2.0, 2.5, -2.5, CAMPUS_BUILDINGS_META[2]);
  createBuilding(1.8, 2.2, 1.8, -2.5, 2.5, CAMPUS_BUILDINGS_META[3]);
  createBuilding(1.8, 2.4, 1.8, 2.5, 2.5, CAMPUS_BUILDINGS_META[4]);
  createBuilding(1.6, 2.0, 1.6, 0, -3.5);
  createBuilding(1.6, 2.0, 1.6, 0, 3.5);
  createBuilding(1.6, 2.0, 1.6, -3.5, 0);
  createBuilding(1.6, 2.0, 1.6, 3.5, 0);

  // Background Circuit Lines & Falling Data Particles
  const PARTICLE_COUNT = 200;
  const pGeo = trackGeo(new THREE.BufferGeometry());
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  const pCol = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 18;
    pPos[i * 3 + 1] = Math.random() * 12;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    pCol[i * 3] = 0; pCol[i * 3 + 1] = 0.94; pCol[i * 3 + 2] = 1;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const pMat = trackMat(new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  const dataParticles = new THREE.Points(pGeo, pMat);
  scene.add(dataParticles);

  // =========================================================================
  // INTERACTION (Mouse Orbit & Building Hover)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-999, -999);
  let isDragging = false;
  let prevMouseX = 0;
  let userYawOffset = 0;
  let targetYawOffset = 0;
  let activeHoveredId = null;
  let isInteractiveActive = false;

  const onPointerMove = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointerNdc.set(x, y);

    if (isDragging && isInteractiveActive) {
      const deltaX = e.clientX - prevMouseX;
      prevMouseX = e.clientX;
      targetYawOffset += deltaX * 0.007;
    }
  };

  const onPointerDown = (e) => {
    if (!isInteractiveActive) return;
    isDragging = true;
    prevMouseX = e.clientX;
  };

  const onPointerUp = () => { isDragging = false; };

  const domElem = renderer.domElement;
  domElem.addEventListener('pointermove', onPointerMove);
  domElem.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  const onResize = () => {
    if (!container) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  // =========================================================================
  // ANIMATION TIMELINE LOOP
  // =========================================================================
  const clock = new THREE.Clock();
  let animationFrameId;

  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // 0.0s - 1.5s: Laser beam drops down & platform forms
    if (elapsed < 1.5) {
      const t = easeOutCubic(elapsed / 1.5);
      laserMat.opacity = Math.min(0.9, t * 1.5);
      platformMesh.scale.x = t;
      platformMesh.scale.z = t;
      pGrid.material.opacity = t * 0.6;
    }
    // 1.5s - 3.0s: Expanding circular grid & central plaza materialize
    else if (elapsed >= 1.5 && elapsed < 3.0) {
      laserMat.opacity = Math.max(0, 1 - (elapsed - 1.5) / 1.5);
      const ringScale = 1 + (elapsed - 1.5) * 8;
      circleRing.scale.set(ringScale, ringScale, 1);
      circleRingMat.opacity = Math.max(0, 1 - (elapsed - 1.5) / 1.5);

      const plazaScale = easeOutCubic((elapsed - 1.5) / 1.5);
      plazaMesh.scale.set(plazaScale, 1, plazaScale);
    }
    // 3.0s - 7.5s: Buildings pop up and golden wireframe cages appear
    else if (elapsed >= 3.0 && elapsed < 7.5) {
      const buildElapsed = elapsed - 3.0;
      const buildT = easeOutCubic(buildElapsed / 3.0);

      Object.values(buildingGroupsMap).forEach((bObj, idx) => {
        const staggered = easeOutCubic(Math.max(0, (buildElapsed - idx * 0.15) / 2.5));
        bObj.group.scale.y = Math.max(0.001, staggered);
      });

      solidMaterialsList.forEach((m) => { m.opacity = buildT * 0.95; });
      cageMaterialsList.forEach((m) => { m.opacity = buildT * 0.85; });
      pMat.opacity = buildT * 0.8;

      if (buildElapsed >= 3.5) {
        isInteractiveActive = true;
        if (onCompleteIntro) onCompleteIntro();
      }
    }
    // 7.5s+: Interactive mode & continuous orbital drift
    else {
      userYawOffset += (targetYawOffset - userYawOffset) * 0.08;
      const autoYaw = (elapsed - 7.5) * 0.05;
      const totalYaw = autoYaw + userYawOffset;
      const camDist = 18;

      camera.position.x = Math.sin(totalYaw) * camDist;
      camera.position.y = 12;
      camera.position.z = Math.cos(totalYaw) * camDist;
      camera.lookAt(0, 0.5, 0);

      // Building Hover Raycasting
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const hitId = hits.length > 0 ? hits[0].object.userData?.buildingId : null;

      if (hitId !== activeHoveredId) {
        activeHoveredId = hitId;
        domElem.style.cursor = activeHoveredId ? 'pointer' : isDragging ? 'grabbing' : 'grab';
      }

      Object.values(buildingGroupsMap).forEach((bObj) => {
        const isHovered = bObj.meta.id === activeHoveredId;
        const targetLift = isHovered ? 0.12 : 0;
        bObj.group.position.y += (targetLift - bObj.group.position.y) * 0.12;
      });

      if (activeHoveredId && buildingGroupsMap[activeHoveredId]) {
        const meta = buildingGroupsMap[activeHoveredId].meta;
        const worldVec = new THREE.Vector3(...meta.center);
        worldVec.project(camera);
        const screenX = ((worldVec.x + 1) / 2) * (container.clientWidth || window.innerWidth);
        const screenY = ((-worldVec.y + 1) / 2) * (container.clientHeight || window.innerHeight);
        if (onHoverBuilding) onHoverBuilding({ ...meta, screenX, screenY });
      } else {
        if (onHoverBuilding) onHoverBuilding(null);
      }
    }

    // Animate falling data particles
    const pArr = pGeo.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pArr[i * 3 + 1] -= delta * 1.5;
      if (pArr[i * 3 + 1] < 0) pArr[i * 3 + 1] = 12;
    }
    pGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  };

  animate();

  return {
    destroy: () => {
      cancelAnimationFrame(animationFrameId);
      domElem.removeEventListener('pointermove', onPointerMove);
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      disposables.forEach((obj) => obj.dispose());
      renderer.dispose();
      if (container) container.innerHTML = '';
    }
  };
}