import React, { useMemo, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import PostOrb from './PostOrb';

interface SpaceEnvironmentProps {
  posts: any[];
  onPostClick: (id: string) => void;
  onCommentClick: (id: string) => void;
  closeComments: () => void;
  radiusLimit: number;
  focusedPostId: string | null;
  openedCommentsPostId: string | null;
  zoomLevel: number;
}

function CameraController({ zoomLevel }: { zoomLevel: number }) {
  const { camera, controls } = useThree();
  const lastZoomRef = useRef(zoomLevel);
  const isProgrammaticZoom = useRef(false);
  
  // 1. Sync from Slider -> Camera
  useEffect(() => {
    if (Math.abs(zoomLevel - lastZoomRef.current) > 1) {
      isProgrammaticZoom.current = true;
      const targetDist = 300 - (zoomLevel / 100) * 290;
      camera.position.setLength(targetDist);
      if (controls) {
        (controls as any).update();
      }
      lastZoomRef.current = zoomLevel;
      setTimeout(() => isProgrammaticZoom.current = false, 50);
    }
  }, [zoomLevel, camera, controls]);

  // 2. Sync from Camera -> Slider DOM (bypassing React state for smooth 60fps)
  useFrame(() => {
    if (isProgrammaticZoom.current) return;
    const currentDist = camera.position.length();
    const currentZoom = ((300 - currentDist) / 290) * 100;
    if (Math.abs(currentZoom - lastZoomRef.current) > 1) {
      lastZoomRef.current = currentZoom;
      const slider = document.getElementById('camera-zoom-slider') as HTMLInputElement;
      if (slider) {
        slider.value = currentZoom.toString();
      }
    }
  });

  return null;
}

export default function SpaceEnvironment({
  posts, onPostClick, onCommentClick, closeComments, radiusLimit, focusedPostId, openedCommentsPostId, zoomLevel
}: SpaceEnvironmentProps) {

  // Time of Day Dynamic Background
  const hour = new Date().getHours();
  const getEnvironmentColor = () => {
    if (hour >= 5 && hour < 8) return '#1e1b4b'; // Dawn: Deep Indigo
    if (hour >= 8 && hour < 17) return '#0f172a'; // Day: Slate Blue
    if (hour >= 17 && hour < 20) return '#311024'; // Sunset: Dark Crimson
    return '#09090b'; // Night: Pitch Black
  };
  const envColor = getEnvironmentColor();

  // Map posts to fixed 3D coordinates using a true Fibonacci sphere arrangement
  const postPositions = useMemo(() => {
    const sorted = [...posts].sort((a, b) => a.distance - b.distance);
    return sorted.map((post, i) => {
      if (i === 0) {
        return { ...post, position: [0.1, 0.1, 0.1] as [number, number, number] };
      }

      // Experimental Spiral Spindle Layout (Bulges in middle, narrows at ends)
      const totalPosts = Math.max(1, sorted.length - 1);
      const index = i - 1;
      const normalizedProgress = index / totalPosts;

      // Golden angle for even spacing in the spiral
      const goldenAngle = 2.39996;

      // Cascade downwards from top to bottom
      const yStart = 50;
      const yEnd = -50;
      const ySpacing = (yStart - yEnd) / totalPosts;
      const y = yStart - (index * ySpacing);

      // The radius pushes out in the middle and narrows at both top and bottom
      const radius = 15 + Math.sin(normalizedProgress * Math.PI) * 60;
      const angle = index * goldenAngle;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      return {
        ...post,
        position: [x, y, z] as [number, number, number]
      };
    });
  }, [posts, radiusLimit]);

  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: envColor, transition: 'background-color 2s ease' }}>
      <Canvas camera={{ position: [70, 0, 70], fov: 45 }}>
        <CameraController zoomLevel={zoomLevel} />
        <color attach="background" args={[envColor]} />


        {/* User Location Core */}
        <group position={[0, 0, 0]}>
          <mesh>
            <sphereGeometry args={[1.5, 32, 32]} />
            <meshBasicMaterial color="#3b82f6" />
          </mesh>
          <mesh>
            <sphereGeometry args={[2.5, 32, 32]} />
            <meshBasicMaterial color="#60a5fa" transparent opacity={0.3} />
          </mesh>
          <Html position={[0, 4, 0]} center transform zIndexRange={[100, 0]}>
            <div className="bg-blue-500/20 border border-blue-400/50 text-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md whitespace-nowrap">
              YOU ARE HERE
            </div>
          </Html>
        </group>

        {/* Space Background */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        {/* Posts as orbiting cards */}
        {postPositions.map((post) => (
          <PostOrb
            key={post.id}
            post={post}
            position={post.position}
            angle={post.angle}
            onClick={onPostClick}
            onCommentClick={onCommentClick}
            closeComments={closeComments}
            isFocused={focusedPostId === post.id}
            isCommentsOpen={openedCommentsPostId === post.id}
          />
        ))}

        <OrbitControls
          enablePan={true}
          minDistance={10}
          maxDistance={300}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          autoRotate={!focusedPostId}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
