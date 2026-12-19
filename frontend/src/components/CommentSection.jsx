import { Avatar, Box, Button, Stack, TextField, Typography } from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function CommentSection({ comments, onAddComment }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitComment(event) {
    event.preventDefault();
    const comment = text.trim();
    if (!comment) return;
    setIsSubmitting(true);
    try {
      await onAddComment(comment);
      setText("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box className="comment-section">
      <Stack spacing={1.5} className="comment-list">
        {comments.map((comment) => (
          <Box key={comment._id || `${comment.userId}-${comment.createdAt}`} className="comment-row">
            <Avatar className="comment-avatar">{comment.username[0]?.toUpperCase()}</Avatar>
            <Box className="comment-bubble">
              <Typography variant="subtitle2">{comment.username}</Typography>
              <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>{comment.text}</Typography>
            </Box>
          </Box>
        ))}
        {comments.length === 0 && <Typography variant="body2" color="text.secondary">Be the first to comment.</Typography>}
      </Stack>
      <Box component="form" onSubmit={submitComment} className="comment-form">
        <Avatar className="comment-avatar">{user?.username[0]?.toUpperCase()}</Avatar>
        <TextField
          fullWidth
          size="small"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a comment..."
          inputProps={{ maxLength: 1000, "aria-label": "Write a comment" }}
        />
        <Button type="submit" aria-label="Send comment" disabled={isSubmitting || !text.trim()} className="send-comment">
          <SendRoundedIcon />
        </Button>
      </Box>
    </Box>
  );
}
