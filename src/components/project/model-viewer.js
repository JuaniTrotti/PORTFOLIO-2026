/**
 * Three.js viewer for a `.glb`: the model can only be rotated (no zoom, no pan).
 *
 * It is loaded on demand by `ModelViewer`, so three.js stays out of the main
 * bundle until a project with a 3D model is opened.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const FOV = 30;
// Initial point of view: from the front (+Z), looking down at the model.
const VIEW = new THREE.Vector3(0, 0.75, 0.66).normalize();

/**
 * Creates the viewer inside `container`.
 *
 * @returns `dispose()`, which releases the WebGL context.
 * Throws if WebGL is not available.
 */
export function createModelViewer(container, url, { onLoad, onError }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(-1, 2, 1.5);
  scene.add(sun);
  // Fill from below, so the underside (the wiring) is not left in the dark.
  const fill = new THREE.DirectionalLight(0xffffff, 0.8);
  fill.position.set(1, -2, 0.5);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 10);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; // the wheel keeps scrolling the page
  controls.enablePan = false;
  controls.enableDamping = true;

  let radius = 0; // bounding sphere of the model: it fits at any rotation
  let disposed = false;
  let dirty = true;

  // Keeps the current rotation and moves the camera so the model fits.
  const fit = () => {
    if (!radius) return;
    const half = THREE.MathUtils.degToRad(FOV / 2);
    const halfMin = Math.min(half, Math.atan(Math.tan(half) * camera.aspect));
    const distance = (radius * 0.95) / Math.sin(halfMin);
    camera.position.setLength(distance);
    controls.update();
    dirty = true;
  };

  // `contentRect` ignores CSS transforms (the canvas zooms its frames).
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    fit();
    dirty = true;
  });
  observer.observe(container);

  // Renders only while something changes.
  renderer.setAnimationLoop(() => {
    if (controls.update() || dirty) {
      dirty = false;
      renderer.render(scene, camera);
    }
  });

  new GLTFLoader().load(
    url,
    (gltf) => {
      if (disposed) return release(gltf.scene);
      const model = instanced(gltf.scene);
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      radius = box.getSize(new THREE.Vector3()).length() / 2;
      scene.add(model);
      camera.position.copy(VIEW);
      fit();
      onLoad?.();
    },
    undefined,
    (error) => !disposed && onError?.(error),
  );

  return function dispose() {
    disposed = true;
    observer.disconnect();
    renderer.setAnimationLoop(null);
    controls.dispose();
    release(scene);
    environment.dispose();
    room.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}

/**
 * The model repeats a few parts hundreds of times (switches, keycaps, diodes):
 * draw each geometry + material pair once, instanced.
 */
function instanced(source) {
  source.updateMatrixWorld(true);
  const groups = new Map();
  source.traverse((object) => {
    if (!object.isMesh) return;
    const key = `${object.geometry.uuid}:${object.material.uuid}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(object);
  });

  const result = new THREE.Group();
  for (const meshes of groups.values()) {
    const [{ geometry, material }] = meshes;
    const mesh = new THREE.InstancedMesh(geometry, material, meshes.length);
    meshes.forEach((item, i) => mesh.setMatrixAt(i, item.matrixWorld));
    result.add(mesh);
  }
  return result;
}

function release(root) {
  root.traverse((object) => {
    if (!object.isMesh) return;
    object.geometry.dispose();
    object.material.dispose();
    if (object.isInstancedMesh) object.dispose();
  });
}
