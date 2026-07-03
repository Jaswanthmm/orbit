import React, { useMemo, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text, Html, Line, Sparkles } from '@react-three/drei';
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
  appMode: string;
}

// CameraController removed

export default function SpaceEnvironment({
  posts, onPostClick, onCommentClick, closeComments, radiusLimit, focusedPostId, openedCommentsPostId, appMode
}: SpaceEnvironmentProps) {

  // Mode Dynamic Background
  const getEnvironmentColor = () => {
    if (appMode === 'CAMPUS') return '#0f172a'; // Campus: Slate Blue
    if (appMode === 'APARTMENT') return '#1e1b4b'; // Apartment: Deep Indigo
    // City mode: Use Orbit theme dark
    return '#050505';
  };
  const envColor = getEnvironmentColor();

  // Map posts to fixed 3D coordinates using a true Fibonacci sphere arrangement
  const postPositions = useMemo(() => {
    const sorted = [...posts].sort((a, b) => a.distance - b.distance);
    return sorted.map((post, i) => {
      if (appMode === 'APARTMENT') {
        const index = i;
        const nodesPerFloor = 4;
        const maxFloorsPerBuilding = 5;
        const postsPerBuilding = nodesPerFloor * maxFloorsPerBuilding;

        const buildingIndex = Math.floor(index / postsPerBuilding);
        const indexInBuilding = index % postsPerBuilding;
        const localFloorIndex = Math.floor(indexInBuilding / nodesPerFloor);
        const roomIndex = indexInBuilding % nodesPerFloor;

        // Make global floor index so horizontal connections don't cross buildings
        const globalFloorIndex = (buildingIndex * maxFloorsPerBuilding) + localFloorIndex;

        // Stack floors vertically within the building
        const floorSpacing = 20;
        // Start all buildings from a common ground plane
        const yStart = -40;
        const y = yStart + (localFloorIndex * floorSpacing);

        // Determine the building's base center (x, z)
        // Arrange buildings in a spreading neighborhood pattern
        const goldenAngle = 137.5 * (Math.PI / 180);
        // Distance needs to be at least 60 to prevent overlap (radius is 20)
        const buildingDistance = buildingIndex === 0 ? 0 : 70 * Math.sqrt(buildingIndex);
        const buildingAngle = buildingIndex * goldenAngle;
        const buildingBaseX = Math.cos(buildingAngle) * buildingDistance;
        const buildingBaseZ = Math.sin(buildingAngle) * buildingDistance;

        const radius = 20; // Constant radius for the building "walls"
        const angle = roomIndex * (Math.PI * 2 / nodesPerFloor);

        const x = buildingBaseX + Math.cos(angle) * radius;
        const z = buildingBaseZ + Math.sin(angle) * radius;

        return {
          ...post,
          position: [x, y, z] as [number, number, number],
          floor: globalFloorIndex,
          roomIndex: roomIndex,
          buildingIndex: buildingIndex
        };
      }

      if (appMode === 'CAMPUS') {
        const index = i;
        const goldenAngle = 137.5 * (Math.PI / 180);
        // Sprawling map on X-Z plane
        const radius = 15 * Math.sqrt(index + 1);
        const angle = index * goldenAngle;

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        // Keep Y very flat, but slight variation for terrain feel
        const y = Math.sin(index * 45) * 4 - 10; // slightly below camera

        return {
          ...post,
          position: [x, y, z] as [number, number, number],
          floor: -1,
          roomIndex: -1,
          isCampusNode: true
        };
      }

      // Experimental Spiral Spindle Layout (Bulges in middle, narrows at ends)
      const totalPosts = Math.max(1, sorted.length);
      const index = i;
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
        position: [x, y, z] as [number, number, number],
        floor: -1,
        roomIndex: -1
      };
    });
  }, [posts, radiusLimit, appMode]);

  // Generate connection lines for apartment and campus mode
  const connections = useMemo(() => {
    const lines: { start: [number, number, number], end: [number, number, number] }[] = [];

    if (appMode === 'APARTMENT') {
      const nodes = postPositions.filter(p => p.floor !== -1);


      // Group by floor
      const floors = new Map<number, typeof nodes>();
      nodes.forEach(n => {
        if (!floors.has(n.floor)) floors.set(n.floor, []);
        floors.get(n.floor)!.push(n);
      });

      // Draw horizontal lines between rooms on the same floor
      floors.forEach((rooms) => {
        for (let i = 0; i < rooms.length; i++) {
          const startNode = rooms[i];
          const endNode = rooms[(i + 1) % rooms.length]; // Connect in a circle
          // Avoid connecting a floor with less than 3 nodes in a full loop if it looks weird, but let's just do it
          lines.push({ start: startNode.position, end: endNode.position });
        }
      });

      // Draw vertical lines between same room index on adjacent floors
      nodes.forEach(node => {
        const floorBelow = floors.get(node.floor + 1);
        if (floorBelow) {
          // Ensure we only connect to the same room within the exact same building
          const nodeBelow = floorBelow.find(n => n.roomIndex === node.roomIndex && (n as any).buildingIndex === (node as any).buildingIndex);
          if (nodeBelow) {
            lines.push({ start: node.position, end: nodeBelow.position });
          }
        }
      });

    } else if (appMode === 'CAMPUS') {
      const nodes = postPositions.filter(p => (p as any).isCampusNode);
      for (let i = 0; i < nodes.length - 1; i++) {
        // Connect to next node (forms a spiraling pathway)
        lines.push({ start: nodes[i].position, end: nodes[i + 1].position });
        // Connect to a node slightly further away for cross-paths
        if (i + 4 < nodes.length) {
          lines.push({ start: nodes[i].position, end: nodes[i + 4].position });
        }
      }
    }

    return lines;
  }, [postPositions, appMode]);

  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: envColor, transition: 'background-color 2s ease' }}>
      <Canvas camera={{ position: [110, 30, 110], fov: 45 }}>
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

        {/* Environment Background Elements */}
        {appMode === 'CAMPUS' ? (
          <Sparkles count={2000} scale={150} size={3} speed={0.4} opacity={0.6} color="#34d399" />
        ) : (
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        )}

        {/* Network Flow Lines */}
        {connections.map((conn, idx) => (
          <Line
            key={`conn-${idx}`}
            points={[conn.start, conn.end]}
            color={appMode === 'CAMPUS' ? "#10b981" : "#0ea5e9"}
            lineWidth={appMode === 'CAMPUS' ? 1.5 : 3}
            transparent
            opacity={appMode === 'CAMPUS' ? 0.3 : 0.4}
          />
        ))}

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
          maxDistance={180}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          autoRotate={!focusedPostId}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
