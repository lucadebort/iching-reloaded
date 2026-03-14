import React, { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';

// Fibonacci sphere distribution for even point placement
function generateFibonacciSphere(count: number, radius: number): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.5 degrees

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2; // From 1 to -1
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    points.push(new THREE.Vector3(x * radius, y * radius, z * radius));
  }

  return points;
}

export interface MysticalGlobeProps {
  activeSouls?: number;
  mode?: 'idle' | 'syncing' | 'synced';
}

export const MysticalGlobe: React.FC<MysticalGlobeProps> = ({
  activeSouls = 10,
  mode = 'idle'
}) => {
  const requestIdRef = useRef<number | undefined>(undefined);
  const modeRef = useRef(mode);
  // Store Three.js resources for cleanup to prevent GPU memory leaks
  const rendererRef = useRef<Renderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const soulGeometryRef = useRef<THREE.SphereGeometry | null>(null);

  // Update mode ref when prop changes
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const onContextCreate = async (gl: ExpoWebGLRenderingContext) => {
    // Initialize renderer
    const renderer = new Renderer({ gl });
    renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
    // No background color - transparent for theme compliance
    (renderer as any).setClearColor(0x000000, 0);
    rendererRef.current = renderer;

    // Create scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Create camera - zoom in closer for larger appearance
    const camera = new THREE.PerspectiveCamera(
      35,
      gl.drawingBufferWidth / gl.drawingBufferHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 3.5); // Moved closer from 4.5 to 3.5
    camera.lookAt(0, 0, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xd4af37, 0.5);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Create globe group with Earth's axial tilt (23.5 degrees)
    const globeGroup = new THREE.Group();
    globeGroup.rotation.z = (23.5 * Math.PI) / 180;
    scene.add(globeGroup);

    const GLOBE_RADIUS = 0.7;
    const MERIDIANS = 16;
    const PARALLELS = 8;

    // Create meridians (longitude lines)
    for (let i = 0; i < MERIDIANS; i++) {
      const curve = new THREE.EllipseCurve(
        0, 0,
        GLOBE_RADIUS, GLOBE_RADIUS,
        0, 2 * Math.PI,
        false,
        0
      );

      const points = curve.getPoints(50);
      const geometry = new THREE.BufferGeometry().setFromPoints(
        points.map(p => new THREE.Vector3(p.x, p.y, 0))
      );

      const material = new THREE.LineBasicMaterial({
        color: 0x3a3a3a,
        opacity: 0.4,
        transparent: true
      });

      const meridian = new THREE.Line(geometry, material);
      meridian.rotation.y = (i / MERIDIANS) * Math.PI * 2;
      globeGroup.add(meridian);
    }

    // Create parallels (latitude lines)
    for (let i = 1; i < PARALLELS; i++) {
      const phi = (i / PARALLELS) * Math.PI;
      const y = Math.cos(phi) * GLOBE_RADIUS;
      const radius = Math.sin(phi) * GLOBE_RADIUS;

      const curve = new THREE.EllipseCurve(
        0, 0,
        radius, radius,
        0, 2 * Math.PI,
        false,
        0
      );

      const points = curve.getPoints(50);
      const geometry = new THREE.BufferGeometry().setFromPoints(
        points.map(p => new THREE.Vector3(p.x, y, p.y))
      );

      const material = new THREE.LineBasicMaterial({
        color: 0x3a3a3a,
        opacity: 0.4,
        transparent: true
      });

      const parallel = new THREE.Line(geometry, material);
      globeGroup.add(parallel);
    }

    // Create equator (highlighted)
    const equatorCurve = new THREE.EllipseCurve(
      0, 0,
      GLOBE_RADIUS, GLOBE_RADIUS,
      0, 2 * Math.PI,
      false,
      0
    );

    const equatorPoints = equatorCurve.getPoints(50);
    const equatorGeometry = new THREE.BufferGeometry().setFromPoints(
      equatorPoints.map(p => new THREE.Vector3(p.x, 0, p.y))
    );

    const equatorMaterial = new THREE.LineBasicMaterial({
      color: 0x3a3a3a,
      opacity: 0.5,
      transparent: true
    });

    const equator = new THREE.Line(equatorGeometry, equatorMaterial);
    globeGroup.add(equator);

    // Determine max soul count
    const maxSoulCount = 160;

    // Create initial soul positions (will be updated for idle mode)
    const allSoulPositions = generateFibonacciSphere(maxSoulCount, GLOBE_RADIUS);

    // Shared geometry for performance - varying sizes
    const soulGeometry = new THREE.SphereGeometry(0.012, 8, 8);
    soulGeometryRef.current = soulGeometry;
    const souls: Array<{
      mesh: THREE.Mesh;
      baseOpacity: number;
      fadeDelay: number;
      glowRadius: number;
      respawnTime: number;
      targetPosition: THREE.Vector3;
    }> = [];

    // Function to get random position on sphere
    const getRandomSpherePosition = () => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = Math.sin(phi) * Math.cos(theta) * GLOBE_RADIUS;
      const y = Math.sin(phi) * Math.sin(theta) * GLOBE_RADIUS;
      const z = Math.cos(phi) * GLOBE_RADIUS;
      return new THREE.Vector3(x, y, z);
    };

    // Create all possible souls (up to 100)
    for (let i = 0; i < maxSoulCount; i++) {
      // Random glow radius between 1px and 8px (scale accordingly)
      const glowRadius = 1 + Math.random() * 7; // 1-8
      const scale = glowRadius / 4; // Scale relative to base size

      const baseOpacity = 0.6 + Math.random() * 0.4;
      const soulMaterial = new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0
      });

      const soul = new THREE.Mesh(soulGeometry, soulMaterial);

      // Start with random position for idle mode
      const position = mode === 'idle' ? getRandomSpherePosition() : allSoulPositions[i];
      soul.position.copy(position);
      soul.scale.set(scale, scale, scale);
      globeGroup.add(soul);

      souls.push({
        mesh: soul,
        baseOpacity,
        fadeDelay: Math.random() * 3, // Random fade start time
        glowRadius: scale,
        respawnTime: 0,
        targetPosition: position.clone()
      });
    }

    // Animation variables
    const TARGET_FPS = 30;
    const FRAME_DURATION = 1000 / TARGET_FPS;
    let lastFrameTime = 0;
    let time = 0;
    let lastMode = modeRef.current;
    let modeStartTime = 0;

    // Render loop - optimized for 30fps
    const render = (currentTime: number) => {
      requestIdRef.current = requestAnimationFrame(render);

      // Only render if enough time has passed for 30fps
      if (currentTime - lastFrameTime < FRAME_DURATION) {
        return;
      }

      const deltaTime = currentTime - lastFrameTime;
      lastFrameTime = currentTime;

      // Use actual delta time for smooth animation
      time += deltaTime / 1000;

      // Slow rotation (no breathing/scaling)
      globeGroup.rotation.y = time * 0.08;

      // Soul animation based on mode (use ref for reactive updates)
      const currentMode = modeRef.current;

      // Reset time when mode changes
      if (currentMode !== lastMode) {
        lastMode = currentMode;
        modeStartTime = time;
      }

      // Time relative to when this mode started
      const modeTime = time - modeStartTime;

      if (currentMode === 'idle') {
        // Idle mode: only first 8 souls, glow and fade, then respawn in new random positions
        souls.forEach((soul, i) => {
          if (i >= 8) {
            // Hide souls beyond the first 8
            const material = soul.mesh.material as THREE.MeshBasicMaterial;
            material.opacity = 0;
            return;
          }

          const cycleTime = (time + soul.fadeDelay) % 4; // 4 second cycle
          const fadeIn = Math.min(cycleTime / 0.5, 1); // Fade in over 0.5s
          const fadeOut = cycleTime > 2 ? Math.max(1 - (cycleTime - 2) / 1, 0) : 1; // Fade out after 2s
          const opacity = soul.baseOpacity * fadeIn * fadeOut;

          const material = soul.mesh.material as THREE.MeshBasicMaterial;
          material.opacity = opacity;

          // Check if soul should respawn (completely faded out)
          if (fadeOut === 0 && time > soul.respawnTime) {
            // Respawn in new random position
            const newPosition = getRandomSpherePosition();
            soul.mesh.position.copy(newPosition);
            soul.respawnTime = time + 4; // Don't respawn again for at least one cycle
          }

          // Subtle pulse while visible
          const pulse = Math.sin(time * 0.5 + i * 0.1) * 0.1 + 1.0;
          soul.mesh.scale.set(
            soul.glowRadius * pulse,
            soul.glowRadius * pulse,
            soul.glowRadius * pulse
          );
        });
      } else if (currentMode === 'syncing') {
        // Syncing mode: souls appear gradually and become persistent (no fading)
        souls.forEach((soul, i) => {
          const appearDelay = i * 0.0225; // Stagger appearance (160 souls over ~3.6s)
          const appearProgress = Math.min(Math.max((modeTime - appearDelay) / 0.5, 0), 1);

          const material = soul.mesh.material as THREE.MeshBasicMaterial;
          // Once appeared, stay at full opacity
          material.opacity = soul.baseOpacity * appearProgress;

          const pulse = Math.sin(time * 0.8 + i * 0.15) * 0.2 + 1.0;
          soul.mesh.scale.set(
            soul.glowRadius * pulse,
            soul.glowRadius * pulse,
            soul.glowRadius * pulse
          );
        });
      } else {
        // Synced mode: all souls persistent with subtle pulsing
        souls.forEach((soul, i) => {
          const material = soul.mesh.material as THREE.MeshBasicMaterial;
          material.opacity = soul.baseOpacity;

          const pulse = Math.sin(time * 0.4 + i * 0.1) * 0.15 + 1.0;
          soul.mesh.scale.set(
            soul.glowRadius * pulse,
            soul.glowRadius * pulse,
            soul.glowRadius * pulse
          );
        });
      }

      (renderer as any).render(scene, camera);
      (gl as any).endFrameEXP();
    };

    render(0);
  };

  useEffect(() => {
    return () => {
      // Cancel animation frame
      if (requestIdRef.current) {
        cancelAnimationFrame(requestIdRef.current);
      }
      
      // Dispose all Three.js resources to prevent GPU memory leaks
      if (sceneRef.current) {
        sceneRef.current.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry?.dispose();
            if (object.material instanceof THREE.Material) {
              object.material.dispose();
            }
          } else if (object instanceof THREE.Line) {
            object.geometry?.dispose();
            if (object.material instanceof THREE.Material) {
              object.material.dispose();
            }
          }
        });
      }
      
      // Dispose shared soul geometry
      soulGeometryRef.current?.dispose();
      
      // Dispose renderer
      rendererRef.current?.dispose();
    };
  }, []);

  return (
    <GLView
      style={styles.container}
      onContextCreate={onContextCreate}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    aspectRatio: 1,
    alignSelf: 'center',
    width: '140%', // Larger globe - increased from 120%
  },
});