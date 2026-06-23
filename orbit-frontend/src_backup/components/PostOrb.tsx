import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowUp, ArrowDown, MessageSquare, X, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface PostOrbProps {
  post: any;
  position: [number, number, number];
  distance: number;
  createdAt: string;
  isPromoted?: boolean;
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
  
  const [voteStatus, setVoteStatus] = useState<'none' | 'up' | 'down'>('none');
  const [localUpvotes, setLocalUpvotes] = useState(post.upvotes);
  const [localDownvotes, setLocalDownvotes] = useState(post.downvotes);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState([
    { author: 'Silver Falcon #102', text: 'Yeah I saw them too! Looked like drones maybe?' },
    { author: 'Cobalt Hawk #111', text: 'Definitely not drones, they were moving way too fast.' },
    { author: 'Neon Bear #332', text: 'Probably just a spotlight from the new club downtown.' }
  ]);

  const handleUpvote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (voteStatus === 'up') {
      setLocalUpvotes(prev => prev - 1);
      setVoteStatus('none');
    } else {
      if (voteStatus === 'down') setLocalDownvotes(prev => prev - 1);
      setLocalUpvotes(prev => prev + 1);
      setVoteStatus('up');
    }
  };

  const handleDownvote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (voteStatus === 'down') {
      setLocalDownvotes(prev => prev - 1);
      setVoteStatus('none');
    } else {
      if (voteStatus === 'up') setLocalUpvotes(prev => prev - 1);
      setLocalDownvotes(prev => prev + 1);
      setVoteStatus('down');
    }
  };

  const handleCommentSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newComment.trim()) {
      setComments([...comments, { author: 'You', text: newComment.trim() }]);
      setNewComment('');
    }
  };

  const contentRef = useRef<HTMLDivElement>(null);
  const originalPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  
  // Calculate the idle orientation: face INWARDS towards the center of the sphere in all directions
  const originalRot = useMemo(() => {
    const dummy = new THREE.Object3D();
    dummy.position.copy(originalPos);
    
    // Look at the true center point (0, 0, 0) to tilt spherically
    dummy.lookAt(0, 0, 0); 
    
    // Rotate 180 degrees so the FRONT (+Z) of the card points INWARDS
    dummy.rotateY(Math.PI);
    return dummy.quaternion.clone();
  }, [originalPos]);

  // Make the cards animate smoothly between idle 3D arrangement and focused camera view
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (isFocused) {
      // Find a position 25 units directly in front of the camera
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(state.camera.quaternion);
      targetPos.copy(state.camera.position).add(dir.multiplyScalar(25));
      
      // Lerp position to center
      groupRef.current.position.lerp(targetPos, delta * 8);
      // Lerp scale up
      groupRef.current.scale.lerp(new THREE.Vector3(1.2, 1.2, 1.2), delta * 8);
      
      // Perfectly face camera (camera's quaternion makes +Z point at camera)
      const targetRot = state.camera.quaternion.clone();
      groupRef.current.quaternion.slerp(targetRot, delta * 8);
    } else {
      // Lerp position back
      groupRef.current.position.lerp(originalPos, delta * 8);
      // Lerp scale normal
      const targetScale = hovered ? 1.05 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 8);
      
      // Lerp rotation back to idle curved perspective
      groupRef.current.quaternion.slerp(originalRot, delta * 8);
    }

    // Handle premium dynamic backface culling to prevent mirrored text
    if (contentRef.current) {
      if (isFocused) {
        contentRef.current.style.opacity = '1';
        contentRef.current.style.pointerEvents = 'auto';
      } else {
        const cardNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(groupRef.current.quaternion);
        const cameraToCard = new THREE.Vector3().subVectors(groupRef.current.position, state.camera.position).normalize();
        const dot = cardNormal.dot(cameraToCard);
        
        // dot is negative when facing camera, positive when facing away
        if (dot > -0.05) {
          contentRef.current.style.opacity = '0';
          contentRef.current.style.pointerEvents = 'none';
        } else {
          // Fade in gracefully
          const fade = Math.min(1, Math.abs(dot + 0.05) * 3);
          contentRef.current.style.opacity = fade.toString();
          contentRef.current.style.pointerEvents = 'auto';
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <Html 
        transform 
        center 
        zIndexRange={isFocused ? [1000, 0] : [100, 0]}
      >
        <div ref={contentRef} style={{ transition: 'opacity 0.1s ease-out' }}>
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
                {comments.map((comment, idx) => (
                  <div key={idx} className="text-white/80 text-sm">
                    <p className={`text-xs mb-1 ${comment.author === 'You' ? 'text-[#3b82f6]' : 'text-white/50'}`}>{comment.author}</p>
                    <p>{comment.text}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 border-t border-white/10 bg-black/20">
                <input 
                  type="text" 
                  placeholder="Add a comment... (Press Enter)" 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={handleCommentSubmit}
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
              className={`relative bg-[#18181b]/80 backdrop-blur-md border text-white rounded-2xl p-5 shadow-2xl w-[280px] transition-all flex-shrink-0 ${
                post.isPromoted 
                  ? (isFocused ? 'border-purple-400 shadow-[0_0_50px_rgba(168,85,247,0.4)] bg-[#27272a]/95' : 'border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.2)]')
                  : ['DATE', 'PARTY', 'VIP', 'TRAFFIC', 'LOST', 'HELP', 'TRAVEL'].includes(post.categoryName) 
                  ? (isFocused ? 'border-amber-400 shadow-[0_0_50px_rgba(251,191,36,0.3)] bg-[#27272a]/95' : 'border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.15)]')
                  : (isFocused ? 'border-white/30 shadow-[0_0_50px_rgba(255,255,255,0.1)] bg-[#27272a]/95' : 'border-white/10')
              }`}
            >
            {/* Promoted Badge */}
            {post.isPromoted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)] border border-white/20 whitespace-nowrap z-10">
                🚀 PROMOTED
              </div>
            )}
            
            {/* Top Right Dot */}
            <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-white/80" />

            {/* Left Icon (Half outside) */}
            <div className={`absolute -left-5 top-5 w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-lg ${
                ['DATE', 'PARTY', 'VIP', 'TRAFFIC', 'LOST', 'HELP', 'TRAVEL'].includes(post.categoryName) ? 'bg-amber-500/20 border border-amber-500/50 text-amber-500' : 'bg-[#27272a] border border-white/10 text-white'
            }`}>
              {post.categoryName === 'TECH' ? '💻' : post.categoryName === 'FOOD' ? '☕' : post.categoryName === 'LOCAL' ? '📍' : post.categoryName === 'SOCIAL' ? '👥' : post.categoryName === 'DATE' ? '🥂' : post.categoryName === 'PARTY' ? '🎉' : post.categoryName === 'VIP' ? '💎' : post.categoryName === 'TRAFFIC' ? '🚗' : post.categoryName === 'LOST' ? '🔍' : post.categoryName === 'HELP' ? '🆘' : post.categoryName === 'TRAVEL' ? '✈️' : '👤'}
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
                <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-full border border-white/10">
                  <button 
                    className={`flex items-center gap-1 hover:text-white transition-colors ${voteStatus === 'up' ? 'text-[#3b82f6]' : ''}`}
                    onClick={handleUpvote}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <span className="min-w-[1rem] text-center text-sm">{localUpvotes - localDownvotes}</span>
                  <button 
                    className={`flex items-center gap-1 hover:text-white transition-colors ${voteStatus === 'down' ? 'text-red-400' : ''}`}
                    onClick={handleDownvote}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  className="flex items-center gap-1 hover:text-white transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCommentClick(post.id);
                  }}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{Math.max(post.commentsCount, 3) + (comments.length - 3)}</span>
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </Html>
    </group>
  );
}
