import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import PostOrb from './PostOrb';

interface SpaceEnvironmentProps {
  posts: any[];
  onPostClick: (id: string) => void;
  onCommentClick: (id: string) => void;
  closeComments: () => void;
  radiusLimit: number;
  focusedPostId: string | null;
  openedCommentsPostId: string | null;
}

export default function SpaceEnvironment({ 
  posts, onPostClick, onCommentClick, closeComments, radiusLimit, focusedPostId, openedCommentsPostId 
}: SpaceEnvironmentProps) {
  // Map posts to fixed 3D coordinates using a true Fibonacci sphere arrangement
  const postPositions = useMemo(() => {
    const sorted = [...posts].sort((a, b) => a.distance - b.distance);
    return sorted.map((post, i) => {
      if (i === 0) {
        return { ...post, position: [0.1, 0.1, 0.1] as [number, number, number] };
      }
      
      // Fibonacci sphere algorithm for perfectly even 3D distribution
      const totalPosts = sorted.length - 1; // Exclude center
      const index = i - 1;
      
      // Calculate latitude/longitude based on golden ratio
      const phi = Math.acos(1 - 2 * (index + 0.5) / totalPosts);
      const theta = Math.PI * (1 + Math.sqrt(5)) * index;
      
      // Radius increases slightly as it fills out to create depth
      const radius = 25 + (index * 0.5);
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);
      
      return {
        ...post,
        position: [x, y, z] as [number, number, number]
      };
    });
  }, [posts, radiusLimit]);

  return (
    <div className="absolute inset-0 w-full h-full bg-orbit-dark">
      <Canvas camera={{ position: [0, 10, 60], fov: 45 }}>
        <color attach="background" args={['#09090b']} />
        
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
          enablePan={false}
          minDistance={10}
          maxDistance={120}
          maxPolarAngle={Math.PI / 1.5}
          autoRotate={!focusedPostId}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
