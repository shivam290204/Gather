import { Alert, Box, Button, CircularProgress, Snackbar, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import api from "../api/client.js";
import CreatePost from "../components/CreatePost.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import PostCard from "../components/PostCard.jsx";
import useInfinitePosts from "../hooks/useInfinitePosts.js";

export default function Feed() {
  const { posts, hasMore, isLoading, error, loadMore, addPost, updatePost } = useInfinitePosts();
  const [notice, setNotice] = useState({ open: false, message: "", severity: "success" });
  const initialLoadStarted = useRef(false);

  useEffect(() => {
    if (initialLoadStarted.current) return;
    initialLoadStarted.current = true;
    loadMore();
  }, []); // Fetch the first page once when the feed mounts.

  function notify(message, severity = "success") {
    setNotice({ open: true, message, severity });
  }

  async function createPost(formData) {
    const { data } = await api.post("/posts", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    addPost(data.post);
  }

  return (
    <Box className="feed-page">
      <Box className="feed-heading">
        <Box>
          <Typography variant="h4" className="page-title">Your little corner</Typography>
          <Typography color="text.secondary">A place for thoughts, photos, and good moments.</Typography>
        </Box>
      </Box>
      <CreatePost onCreate={createPost} notify={notify} />

      <Box className="feed-list">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} onPostUpdate={updatePost} notify={notify} />
        ))}
        {isLoading && <><LoadingSkeleton /><LoadingSkeleton /></>}
        {!isLoading && posts.length === 0 && !error && (
          <Box className="empty-state">
            <Typography variant="h6">It’s quiet here (for now)</Typography>
            <Typography color="text.secondary">Share something to start the conversation.</Typography>
          </Box>
        )}
        {error && (
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={loadMore}>Retry</Button>}>
            {error}
          </Alert>
        )}
        {!isLoading && hasMore && (
          <Button variant="outlined" onClick={loadMore} className="load-more">Load more</Button>
        )}
        {!isLoading && !hasMore && posts.length > 0 && (
          <Typography align="center" color="text.secondary" variant="body2" className="end-of-feed">
            You’re all caught up
          </Typography>
        )}
        {isLoading && posts.length > 0 && <CircularProgress size={24} className="feed-spinner" />}
      </Box>
      <Snackbar
        open={notice.open}
        autoHideDuration={3500}
        onClose={() => setNotice((current) => ({ ...current, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={notice.severity} variant="filled" onClose={() => setNotice((current) => ({ ...current, open: false }))}>
          {notice.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
