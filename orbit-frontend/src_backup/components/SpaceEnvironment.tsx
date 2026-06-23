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
      
      // Experimental Spiral Cascade Layout (Tornado / Waterfall effect)
      const totalPosts = Math.max(1, sorted.length - 1);
      const index = i - 1;
      
      // Golden angle for even spacing in the spiral
      const goldenAngle = 2.39996;
      
      // Cascade downwards from top to bottom
      const yStart = 25;
      const yEnd = -15;
      const ySpacing = (yStart - yEnd) / totalPosts;
      const y = yStart - (index * ySpacing);
      
      // The radius pushes out wider the further down it cascades
      const radius = 15 + (index * 0.8);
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
          enablePan={true}
          minDistance={10}
          maxDistance={150}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          autoRotate={!focusedPostId}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
