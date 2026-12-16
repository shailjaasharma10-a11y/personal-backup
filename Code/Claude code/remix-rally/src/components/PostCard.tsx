import { motion } from "motion/react";
import { Heart, MessageCircle, Share2 } from "lucide-react";

export type Post = {
  id: string;
  author: {
    name: string;
    company: string;
  };
  timestamp: string; // ISO
  content: string;
  image?: string | null;
  likes: number;
  comments: number;
  shares: number;
  liked?: boolean;
  type: "achievement" | "event" | "discussion" | "milestone";
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export function PostCard({
  post,
  onLike,
  onComment,
  onShare,
}: {
  post: Post;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-3 bg-brand-surface border border-brand-border rounded-[20px] p-4"
    >
      {/* Header: author + time */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-brand-primary/60 flex items-center justify-center text-[14px] font-bold text-white">
            {post.author.name.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-[13px] text-brand-ink">
              {post.author.name}
            </p>
            <p className="text-[11px] text-brand-muted">{post.author.company}</p>
          </div>
        </div>
        <span className="text-[11px] text-brand-muted font-medium">
          {formatTime(post.timestamp)}
        </span>
      </div>

      {/* Content */}
      <p className="text-[14px] text-brand-ink leading-relaxed">
        {post.content}
      </p>

      {/* Image (if present) */}
      {post.image && (
        <img
          src={post.image}
          alt="post"
          className="w-full h-auto rounded-[12px] object-cover max-h-[240px]"
        />
      )}

      {/* Engagement counts */}
      <div className="flex items-center gap-3 text-[12px] text-brand-muted font-medium">
        {post.likes > 0 && <span>{post.likes} likes</span>}
        {post.comments > 0 && <span>{post.comments} comments</span>}
        {post.shares > 0 && <span>{post.shares} shares</span>}
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-between pt-2 border-t border-brand-border">
        <motion.button
          type="button"
          onClick={onLike}
          whileTap={{ scale: 0.9 }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[8px] text-[12px] font-bold active:scale-95 transition-transform ${
            post.liked
              ? "text-brand-primary"
              : "text-brand-muted hover:bg-brand-primary/5"
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={post.liked ? "currentColor" : "none"}
          />
          Like
        </motion.button>
        <motion.button
          type="button"
          onClick={onComment}
          whileTap={{ scale: 0.9 }}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[8px] text-[12px] font-bold text-brand-muted active:scale-95 transition-transform hover:bg-brand-primary/5"
        >
          <MessageCircle className="w-4 h-4" />
          Comment
        </motion.button>
        <motion.button
          type="button"
          onClick={onShare}
          whileTap={{ scale: 0.9 }}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[8px] text-[12px] font-bold text-brand-muted active:scale-95 transition-transform hover:bg-brand-primary/5"
        >
          <Share2 className="w-4 h-4" />
          Share
        </motion.button>
      </div>
    </motion.div>
  );
}
