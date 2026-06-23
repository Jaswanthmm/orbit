import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowUp, MessageSquare, X, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface PostOrbProps {
  post: any;
  position: [number, number, number];
  angle: number;
  isFocused?: boolean;
  isCommentsOpen?: boolean;
  onClick: (id: string) => void;
  onCommentClick: (id: string) => void;
  closeComments: () => void;
}

export default function PostOrb({ post, position, angle, isFocused, isCommentsOpen, onClick, onCommentClick, closeComments }: PostOrbProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const originalPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  // Make the cards always face the camera, and handle focus animation
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (isFocused) {
      // Find a position 30 units directly in front of the camera
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(state.camera.quaternion);
      targetPos.copy(state.camera.position).add(dir.multiplyScalar(30));
      
      // Lerp position to center
      groupRef.current.position.lerp(targetPos, delta * 8);
      // Lerp scale up
      groupRef.current.scale.lerp(new THREE.Vector3(1.5, 1.5, 1.5), delta * 8);
    } else {
      // Lerp position back
      groupRef.current.position.lerp(originalPos, delta * 8);
      // Lerp scale normal
      const targetScale = hovered ? 1.05 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 8);
    }

    // Always face the camera
    groupRef.current.lookAt(state.camera.position);
  });

  return (
    <group ref={groupRef} position={position}>
      <Html 
        transform 
        center 
        zIndexRange={isFocused ? [1000, 0] : [100, 0]}
      >
        {isCommentsOpen ? (
          <div 
            className="w-[320px] bg-[#18181b]/95 backdrop-blur-xl border border-white/30 rounded-2xl flex flex-col shadow-[0_0_50px_rgba(255,255,255,0.1)] overflow-hidden animate-fade-in max-h-[400px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-white">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    closeComments();
                  }}
                  className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-base font-medium">Comments</h2>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  closeComments();
                }}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              <div className="text-white/80 text-sm">
                <p className="text-xs text-white/50 mb-1">Silver Falcon #102</p>
                <p>Yeah I saw them too! Looked like drones maybe?</p>
              </div>
              <div className="text-white/80 text-sm">
                <p className="text-xs text-white/50 mb-1">Cobalt Hawk #111</p>
                <p>Definitely not drones, they were moving way too fast.</p>
              </div>
              <div className="text-white/80 text-sm">
                <p className="text-xs text-white/50 mb-1">Neon Bear #332</p>
                <p>Probably just a spotlight from the new club downtown.</p>
              </div>
            </div>

            <div className="p-3 border-t border-white/10 bg-black/20">
              <input 
                type="text" 
                placeholder="Add a comment..." 
                className="w-full bg-[#18181b] border border-white/10 rounded-full px-4 py-2 text-sm text-white outline-none focus:border-white/30"
              />
            </div>
          </div>
        ) : (
          <div 
            onClick={(e) => {
              e.stopPropagation();
              onClick(post.id);
            }}
            onPointerEnter={() => {
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onPointerLeave={() => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }}
            className={`relative bg-[#18181b]/80 backdrop-blur-md border border-white/10 text-white rounded-2xl p-5 shadow-2xl w-[280px] transition-colors flex-shrink-0 ${
              isFocused ? 'bg-[#27272a]/95 border-white/30 shadow-[0_0_50px_rgba(255,255,255,0.1)]' : ''
            }`}
          >
            {/* Top Right Dot */}
            <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-white/80" />

            {/* Left Icon (Half outside) */}
            <div className="absolute -left-5 top-5 w-10 h-10 rounded-full bg-[#27272a] border border-white/10 flex items-center justify-center text-xl shadow-lg text-white">
              {post.categoryName === 'TECH' ? '💻' : post.categoryName === 'FOOD' ? '☕' : post.categoryName === 'LOCAL' ? '📍' : '👤'}
            </div>

            <div className="ml-4">
              <h3 className="text-lg font-medium leading-snug mb-2 text-white/95">
                {post.content}
              </h3>
              
              <div className="text-sm text-white/50 mb-4 flex items-center gap-1.5">
                <span>{Math.round(post.distance)} m away</span>
                <span>•</span>
                <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: false }).replace('about ', '')}</span>
              </div>

              <div className="flex items-center gap-4 text-white/60 font-medium">
                <button 
                  className="flex items-center gap-1 hover:text-white transition-colors"
                  onClick={(e) => e.stopPropagation()} // Stop upvote from clicking post
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>{post.upvotes - post.downvotes}</span>
                </button>
                <button 
                  className="flex items-center gap-1 hover:text-white transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCommentClick(post.id);
                  }}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.commentsCount}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </Html>
    </group>
  );
}
