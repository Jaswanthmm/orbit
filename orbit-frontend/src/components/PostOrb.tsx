import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowUp, ArrowDown, MessageSquare, MessageCircle, Flag, X, ArrowLeft } from 'lucide-react';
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
  
  // Cinematic Depth of Field: compute blur based on distance (up to 50km)
  const blurAmount = Math.min(3, (post.distance / 50000) * 4);
  const opacityAmount = Math.max(0.4, 1 - (post.distance / 50000) * 0.5);

  const [voteStatus, setVoteStatus] = useState<'none' | 'up' | 'down'>('none');
  const [localUpvotes, setLocalUpvotes] = useState(post.upvotes);
  const [localDownvotes, setLocalDownvotes] = useState(post.downvotes);
  const [timeLeftStr, setTimeLeftStr] = useState("");
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);

  useEffect(() => {
    const updateTimeLeft = () => {
      const now = Date.now();
      const postTime = new Date(post.createdAt).getTime();
      const lifespanMs = (post.lifespanHours || 5) * 60 * 60 * 1000;
      const expireTime = postTime + lifespanMs;
      
      const diffMs = expireTime - now;
      if (diffMs <= 0) {
        setTimeLeftStr("Expired");
        return;
      }
      
      const diffMins = Math.floor(diffMs / 60000);
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      
      if (hours > 0) {
        setTimeLeftStr(`${hours}h ${mins}m left`);
      } else {
        setTimeLeftStr(`${mins}m left`);
      }
    };
    
    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 60000); // 1 minute
    return () => clearInterval(interval);
  }, [post.createdAt, post.lifespanHours]);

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
  const originalPos = useMemo(() => new THREE.Vector3(position[0], position[1], position[2]), [position[0], position[1], position[2]]);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  


  // Make the cards animate smoothly between idle 3D arrangement and focused camera view
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (isFocused) {
      // Find direction directly in front of the camera
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(state.camera.quaternion);
      
      // Keep it proportional to its original distance so it doesn't fly in aggressively from the deep background
      const originalDist = state.camera.position.distanceTo(originalPos);
      const targetDist = originalDist * 0.5; // Bring it 50% closer to the camera
      
      targetPos.copy(state.camera.position).add(dir.multiplyScalar(targetDist));
      
      // Lerp position to center slowly
      groupRef.current.position.lerp(targetPos, delta * 4);
      // Scale up when focused (zoom it more)
      groupRef.current.scale.lerp(new THREE.Vector3(1.6, 1.6, 1.6), delta * 4);
      
      // Perfectly face camera (camera's quaternion makes +Z point at camera)
      const targetRot = state.camera.quaternion.clone();
      groupRef.current.quaternion.slerp(targetRot, delta * 4);
    } else {
      // Lerp position back slowly
      groupRef.current.position.lerp(originalPos, delta * 4);
      // Lerp scale normal
      const targetScale = hovered ? 1.05 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), delta * 4);
      
      // ALWAYS billboard to perfectly face the camera
      groupRef.current.quaternion.slerp(state.camera.quaternion, delta * 4);
    }

    // Handle premium dynamic backface culling
    if (contentRef.current) {
      if (isFocused) {
        contentRef.current.style.opacity = '1';
        contentRef.current.style.pointerEvents = 'auto';
      } else {
        const distFromCenter = state.camera.position.length();
        const isInside = distFromCenter < 50; // We are inside the main sphere volume
        
        if (isInside) {
          // If we are inside the sphere, show everything around us
          contentRef.current.style.opacity = '1';
          contentRef.current.style.pointerEvents = 'auto';
        } else {
          // If we are outside the sphere looking AT it, cull the far side
          const sphereNormal = originalPos.clone().normalize();
          const cameraToCard = new THREE.Vector3().subVectors(groupRef.current.position, state.camera.position).normalize();
          const dot = sphereNormal.dot(cameraToCard);
          
          if (dot > -0.05) {
            contentRef.current.style.opacity = '0';
            contentRef.current.style.pointerEvents = 'none';
          } else {
            const fade = Math.min(1, Math.abs(dot + 0.05) * 3);
            contentRef.current.style.opacity = fade.toString();
            contentRef.current.style.pointerEvents = 'auto';
          }
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <Html 
        transform 
        center 
        zIndexRange={[100, 0]}
      >
        <div 
          ref={contentRef} 
          className="relative flex items-center justify-center"
          style={{ 
            transition: 'opacity 0.1s ease-out, filter 0.4s ease-out',
            filter: `blur(${hovered || isFocused ? 0 : blurAmount}px)`, 
            opacity: hovered || isFocused ? 1 : opacityAmount
          }}
        >
          {/* Comments View */}
          <div 
            className={`absolute z-10 w-[320px] h-[450px] bg-[#18181b]/95 backdrop-blur-xl border border-white/30 rounded-2xl flex flex-col shadow-[0_0_50px_rgba(255,255,255,0.1)] overflow-hidden transition-all duration-400 ease-out ${isCommentsOpen ? 'opacity-100 scale-100 pointer-events-auto translate-y-0' : 'opacity-0 scale-95 pointer-events-none translate-y-4'}`}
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

          {/* Post View */}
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
              className={`relative bg-[#18181b]/80 backdrop-blur-md border text-white rounded-2xl p-5 w-[280px] transition-all duration-400 ease-out flex-shrink-0 ${
                post.isPromoted 
                  ? (isFocused ? 'border-purple-300 shadow-[0_0_100px_rgba(168,85,247,0.7)] bg-[#27272a]/95' : 'border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.2)]')
                  : ['DATE', 'PARTY', 'TRAFFIC', 'LOST', 'TRAVEL', 'JOBS'].includes(post.categoryName) 
                  ? (isFocused ? 'border-amber-300 shadow-[0_0_100px_rgba(251,191,36,0.6)] bg-[#27272a]/95' : 'border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.15)]')
                  : (isFocused ? 'border-white/80 shadow-[0_0_100px_rgba(255,255,255,0.4)] bg-[#27272a]/95' : 'border-white/40 shadow-2xl')
              } ${!isCommentsOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'}`}
            >
            {/* Promoted Badge */}
            {post.isPromoted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)] border border-white/20 whitespace-nowrap z-10">
                🚀 PROMOTED
              </div>
            )}

            {/* Left Icon (Half outside) */}
            <div className={`absolute -left-5 top-5 w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-lg ${
                ['DATE', 'PARTY', 'TRAFFIC', 'LOST', 'TRAVEL', 'JOBS'].includes(post.categoryName) ? 'bg-amber-500/20 border border-amber-500/50 text-amber-500' : 'bg-[#27272a] border border-white/10 text-white'
            }`}>
              {post.categoryName === 'TECH' ? '💻' : post.categoryName === 'FOOD' ? '☕' : post.categoryName === 'LOCAL' ? '📍' : post.categoryName === 'SOCIAL' ? '👥' : post.categoryName === 'DATE' ? '🥂' : post.categoryName === 'PARTY' ? '🎉' : post.categoryName === 'TRAFFIC' ? '🚗' : post.categoryName === 'LOST' ? '🔍' : post.categoryName === 'HELP' ? '🆘' : post.categoryName === 'JOBS' ? '💼' : post.categoryName === 'OTHERS' ? '📌' : post.categoryName === 'TRAVEL' ? '✈️' : '👤'}
            </div>

            <div className="ml-4">
              <h3 className="text-lg font-medium leading-snug mb-2 text-white/95">
                {post.content}
              </h3>
              
              <div className="text-white/40 text-[11px] mt-3 mb-4 flex justify-between items-center font-mono">
                <div className="flex items-center gap-2">
                  <span>{new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="text-red-400/90 bg-red-500/10 px-2 py-0.5 rounded-md font-sans text-[10px] tracking-wider uppercase font-bold">
                    ⏳ {timeLeftStr}
                  </span>
                </div>
                <span className="text-amber-500/70 ml-2">{post.distance < 1000 ? `${Math.round(post.distance)}m away` : `${(post.distance / 1000).toFixed(1)}km away`}</span>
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
                  <MessageCircle className="w-4 h-4" />
                  <span>{Math.max(post.commentsCount, 3) + (comments.length - 3)}</span>
                </button>
                
                <button 
                  className="flex items-center ml-auto hover:text-red-400 transition-colors opacity-60 hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    alert("Post reported for review.");
                  }}
                  title="Report Post"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            </div>
        </div>
      </Html>
    </group>
  );
}
