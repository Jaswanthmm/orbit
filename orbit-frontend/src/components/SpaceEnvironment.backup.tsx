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
  // Map posts to fixed 3D coordinates based on their distance and a random angle
  const postPositions = useMemo(() => {
    return posts.map(post => {
      // Normalize distance (0 to radiusLimit) to a 3D radius (e.g. 10 to 60 units)
      const maxDistance = radiusLimit || 5000;
      const normalizedRadius = 15 + (post.distance / maxDistance) * 45;
      
      // Random angle in XZ plane
      const angle = Math.random() * Math.PI * 2;
      
      // Slight vertical variation
      const yOffset = (Math.random() - 0.5) * 20;
      
      const x = Math.cos(angle) * normalizedRadius;
      const z = Math.sin(angle) * normalizedRadius;
      
      return {
        ...post,
        angle,
        position: [x, yOffset, z] as [number, number, number]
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
