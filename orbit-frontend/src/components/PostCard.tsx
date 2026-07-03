import React from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

interface PostCardProps {
  post: {
    id: string;
    content: string;
    userAlias: string;
    categoryName: string;
    upvotes: number;
    commentsCount: number;
    distance: number;
    createdAt: string;
  };
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#111111] border-y border-white/5 p-4 mb-2 shadow-lg"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white/20 to-white/5 border border-white/10 flex items-center justify-center font-bold text-white shadow-inner">
            {post.userAlias.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white tracking-wide">{post.userAlias}</span>
              <span className="px-2 py-0.5 rounded-md bg-white/10 text-[9px] font-bold tracking-widest text-white/70 uppercase">
                {post.categoryName}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase">
                {post.distance < 1000 ? `${Math.round(post.distance)}M AWAY` : `${(post.distance / 1000).toFixed(1)}KM AWAY`}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/20"></span>
              <span className="text-[10px] text-white/40 font-medium">2H AGO</span>
            </div>
          </div>
        </div>
        <button className="text-white/40 hover:text-white p-2 -mr-2">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="text-white/90 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
        {post.content}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6 mt-4 border-t border-white/5 pt-3">
        <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors group">
          <Heart className="w-5 h-5 group-active:scale-90 transition-transform" />
          <span className="text-xs font-bold">{post.upvotes || 0}</span>
        </button>
        <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors group">
          <MessageCircle className="w-5 h-5 group-active:scale-90 transition-transform" />
          <span className="text-xs font-bold">{post.commentsCount || 0}</span>
        </button>
        <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors group ml-auto">
          <Share2 className="w-5 h-5 group-active:scale-90 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
}
