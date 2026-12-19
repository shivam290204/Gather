import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import { Avatar, Box, Button, Card, CardContent, CardMedia, Collapse, Stack, Tooltip, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import CommentSection from "./CommentSection.jsx";

function timeAgo(date) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function PostCard({ post, onPostUpdate, notify }) {
  const { user } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const liked = useMemo(
    () => post.likes.some((like) => like.userId === user?.id || like.userId === user?._id),
    [post.likes, user],
  );

  async function toggleLike() {
    const previousLikes = post.likes;
    const currentUserId = user.id || user._id;
    const optimisticLikes = liked
      ? previousLikes.filter((like) => like.userId !== currentUserId)
      : [...previousLikes, { userId: currentUserId, username: user.username }];
    onPostUpdate(post._id, { likes: optimisticLikes });

    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      onPostUpdate(post._id, { likes: data.likes });
    } catch (error) {
      onPostUpdate(post._id, { likes: previousLikes });
      notify(error.response?.data?.message || "Could not update your like.", "error");
    }
  }

  async function addComment(text) {
    const localComment = {
      userId: user.id || user._id,
      username: user.username,
      text,
      createdAt: new Date().toISOString(),
      optimisticId: `${Date.now()}-${Math.random()}`,
    };
    const previousComments = post.comments;
    onPostUpdate(post._id, { comments: [...previousComments, localComment] });
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text });
      onPostUpdate(post._id, { comments: data.comments });
    } catch (error) {
      onPostUpdate(post._id, { comments: previousComments });
      notify(error.response?.data?.message || "Could not add your comment.", "error");
    }
  }

  return (
    <Card className="post-card">
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar className="user-avatar">{post.username[0]?.toUpperCase()}</Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" className="post-username">{post.username}</Typography>
            <Typography variant="caption" color="text.secondary">{timeAgo(post.createdAt)}</Typography>
          </Box>
        </Stack>
        {post.text && <Typography variant="body1" className="post-text">{post.text}</Typography>}
        {post.imageUrl && (
          <CardMedia component="img" image={post.imageUrl} alt={`Post by ${post.username}`} className="post-image" />
        )}
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.5 }}>
          <Tooltip
            arrow
            title={post.likes.length
              ? `Liked by ${post.likes.map((like) => like.username).join(", ")}`
              : "No likes yet"}
          >
            <Typography variant="caption" color="text.secondary" className="likes-label">
              {post.likes.length ? `${post.likes.length} ${post.likes.length === 1 ? "like" : "likes"}` : "Be the first to like"}
            </Typography>
          </Tooltip>
          <Typography variant="caption" color="text.secondary">
            {post.comments.length ? `${post.comments.length} ${post.comments.length === 1 ? "comment" : "comments"}` : ""}
          </Typography>
        </Stack>
        <Box className="post-actions">
          <Button
            onClick={toggleLike}
            startIcon={liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
            className={liked ? "action-button liked" : "action-button"}
            aria-pressed={liked}
          >
            {liked ? "Liked" : "Like"}
          </Button>
          <Button
            onClick={() => setCommentsOpen((open) => !open)}
            startIcon={<ChatBubbleOutlineRoundedIcon />}
            className="action-button"
            aria-expanded={commentsOpen}
          >
            {commentsOpen ? "Hide comments" : "Comment"}
          </Button>
        </Box>
        <Collapse in={commentsOpen} unmountOnExit>
          <CommentSection comments={post.comments} onAddComment={addComment} />
        </Collapse>
      </CardContent>
    </Card>
  );
}
