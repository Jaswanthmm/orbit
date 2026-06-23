import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/api/client';
import { Loader2, ArrowLeft, ArrowUp, MessageSquare, MapPin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/Button';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');

  // Fetch Post
  const { data: post, isLoading: postLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: async () => {
      const res = await apiClient.get(`/posts/${id}`);
      return res.data;
    }
  });

  // Fetch Comments
  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ['comments', id],
    queryFn: async () => {
      const res = await apiClient.get(`/posts/${id}/comments`);
      return res.data;
    }
  });

  // Submit Comment Mutation
  const mutation = useMutation({
    mutationFn: async (text: string) => {
      await apiClient.post(`/posts/${id}/comments`, { content: text });
    },
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    mutation.mutate(commentText);
  };

  if (postLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orbit-textMuted" />
      </div>
    );
  }

  if (!post) {
    return <div className="p-6 text-center text-orbit-textMuted">Post not found.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-panel border-x-0 border-t-0 rounded-none px-4 py-3 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-display font-bold text-lg">Thread</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Original Post */}
        <div className="glass-panel p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-sm font-bold shadow-lg">
              {post.userAlias.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-white">{post.userAlias}</p>
              <p className="text-xs text-orbit-textMuted">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
          <p className="text-white text-lg leading-relaxed mb-4 whitespace-pre-wrap">{post.content}</p>
          <div className="flex items-center gap-4 border-t border-orbit-border pt-4">
            <div className="flex items-center gap-1.5 text-orbit-textMuted">
              <ArrowUp className="w-5 h-5" />
              <span className="font-medium">{post.upvotes - post.downvotes}</span>
            </div>
            <div className="flex items-center gap-1.5 text-orbit-textMuted">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-medium">{Math.round(post.distance)}m away</span>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-orbit-textMuted uppercase tracking-wider ml-2">Responses</h3>
          {commentsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-orbit-textMuted" />
            </div>
          ) : comments?.length === 0 ? (
            <p className="text-center text-orbit-textMuted py-8 text-sm">No responses yet. Be the first!</p>
          ) : (
            comments?.map((comment: any) => (
              <CommentNode key={comment.id} comment={comment} />
            ))
          )}
        </div>
      </div>

      {/* Comment Input Sticky Footer */}
      <div className="sticky bottom-0 glass-panel border-x-0 border-b-0 rounded-none p-4 pb-safe bg-orbit-dark/80">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Add a response..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 bg-orbit-panel border border-orbit-border rounded-xl px-4 py-2 text-white placeholder:text-orbit-textMuted focus:outline-none focus:border-white/30"
          />
          <Button type="submit" size="sm" isLoading={mutation.isPending}>Reply</Button>
        </form>
      </div>
    </div>
  );
}

function CommentNode({ comment }: { comment: any }) {
  return (
    <div className="flex gap-3 relative">
      {/* Thread line for nested comments could go here */}
      <div className="flex-none">
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/70">
          {comment.userAlias.charAt(0)}
        </div>
      </div>
      <div className="flex-1">
        <div className="glass-panel p-3 bg-white/[0.02]">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-white/90">{comment.userAlias}</span>
            <span className="text-[10px] text-orbit-textMuted">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="text-sm text-white/80 whitespace-pre-wrap">{comment.content}</p>
        </div>
        
        {/* Render child replies recursively */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2 border-l-2 border-orbit-border/50 pl-4 ml-4">
            {comment.replies.map((reply: any) => (
              <CommentNode key={reply.id} comment={reply} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
