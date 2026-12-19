import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardMedia,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import PostCard from "../components/PostCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const PROFILE_PAGE_SIZE = 12;

export default function Profile() {
  const { username } = useParams();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [selectedPostId, setSelectedPostId] = useState("");
  const [notice, setNotice] = useState({ open: false, message: "", severity: "success" });
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ username: "", email: "" });
  const [editError, setEditError] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    setProfile(null);
    setPosts([]);
    setPage(1);

    api.get(`/users/${encodeURIComponent(username)}`, { params: { page: 1, limit: PROFILE_PAGE_SIZE } })
      .then(({ data }) => {
        if (!active) return;
        setProfile(data.profile);
        setPosts(data.posts);
        setPage(data.page);
        setHasMore(data.hasMore);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Could not load this profile.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [username]);

  async function loadMore() {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const { data } = await api.get(`/users/${encodeURIComponent(username)}`, {
        params: { page: page + 1, limit: PROFILE_PAGE_SIZE },
      });
      setPosts((current) => [...current, ...data.posts]);
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (requestError) {
      notify(requestError.response?.data?.message || "Could not load more posts.", "error");
    } finally {
      setIsLoadingMore(false);
    }
  }

  function updatePost(postId, changes) {
    setPosts((current) => current.map((post) => (
      post._id === postId ? { ...post, ...changes } : post
    )));
  }

  function notify(message, severity = "success") {
    setNotice({ open: true, message, severity });
  }

  function openEditProfile() {
    setEditForm({ username: user.username, email: user.email });
    setEditError("");
    setEditOpen(true);
  }

  async function saveProfile(event) {
    event.preventDefault();
    const updatedUsername = editForm.username.trim().toLowerCase();
    if (!/^[a-z0-9._]{2,30}$/.test(updatedUsername)) {
      setEditError("Username must be 2–30 characters using letters, numbers, dots, or underscores.");
      return;
    }

    setIsSavingProfile(true);
    setEditError("");
    try {
      const updatedUser = await updateProfile({
        username: updatedUsername,
        email: editForm.email.trim().toLowerCase(),
      });
      setEditOpen(false);
      notify("Your profile has been updated.");
      if (updatedUser.username !== profile.username) {
        navigate(`/users/${encodeURIComponent(updatedUser.username)}`, { replace: true });
      }
    } catch (requestError) {
      setEditError(requestError.response?.data?.message || "Could not update your profile.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  const selectedPost = posts.find((post) => post._id === selectedPostId);
  const isOwnProfile = user?.username === profile?.username;

  return (
    <>
      <Box className="profile-page">
        <Button component={Link} to="/" startIcon={<ArrowBackRoundedIcon />} className="profile-back">
          Back to feed
        </Button>

        {isLoading && <><LoadingSkeleton /><LoadingSkeleton /></>}
        {!isLoading && error && (
          <Alert severity="error" className="profile-error">
            {error}
          </Alert>
        )}
        {!isLoading && profile && (
          <>
            <Card className="profile-header">
              <Box className="profile-cover" />
              <Box className="profile-summary">
                <Avatar className="profile-avatar">{profile.username[0]?.toUpperCase()}</Avatar>
                <Box className="profile-identity">
                  <Typography variant="h4" className="profile-username">@{profile.username}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                  </Typography>
                </Box>
                <Box className="profile-stats">
                  <Box className="profile-stat">
                    <Typography variant="h6">{profile.postCount}</Typography>
                    <Typography variant="caption" color="text.secondary">posts</Typography>
                  </Box>
                </Box>
              </Box>
              {isOwnProfile && (
                <Box className="profile-edit-row">
                  <Button variant="outlined" startIcon={<EditRoundedIcon />} onClick={openEditProfile}>
                    Edit profile
                  </Button>
                </Box>
              )}
            </Card>

            <Box className="profile-posts-heading">
              <Typography variant="h6">Posts</Typography>
              <Typography variant="body2" color="text.secondary">{profile.postCount} shared moments</Typography>
            </Box>

            {posts.length > 0 ? (
              <Box className="profile-grid">
                {posts.map((post) => (
                  <Card
                    component="button"
                    type="button"
                    key={post._id}
                    className="profile-tile"
                    onClick={() => setSelectedPostId(post._id)}
                    aria-label={`Open post by ${post.username}`}
                  >
                    {post.imageUrl ? (
                      <CardMedia component="img" image={post.imageUrl} alt={`Post by ${post.username}`} className="profile-tile-image" />
                    ) : (
                      <Box className="profile-text-tile">
                        <Typography variant="body2">{post.text}</Typography>
                      </Box>
                    )}
                    <Box className="profile-tile-overlay">
                      <Stack direction="row" spacing={2} alignItems="center">
                        <span><FavoriteRoundedIcon fontSize="small" /> {post.likes.length}</span>
                        <span><ForumRoundedIcon fontSize="small" /> {post.comments.length}</span>
                      </Stack>
                    </Box>
                  </Card>
                ))}
              </Box>
            ) : (
              <Box className="empty-state profile-empty">
                <Typography variant="h6">No posts yet</Typography>
                <Typography color="text.secondary">When this user shares a post, it will appear here.</Typography>
              </Box>
            )}

            {isLoadingMore && <CircularProgress size={24} className="feed-spinner" />}
            {!isLoadingMore && hasMore && (
              <Button variant="outlined" onClick={loadMore} className="load-more">Load more</Button>
            )}
          </>
        )}
      </Box>

      <Dialog
        open={Boolean(selectedPost)}
        onClose={() => setSelectedPostId("")}
        fullWidth
        maxWidth="sm"
        aria-label="Post details"
      >
        <DialogContent sx={{ p: 0 }}>
          {selectedPost && (
            <PostCard post={selectedPost} onPostUpdate={updatePost} notify={notify} />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="xs">
        <Box component="form" onSubmit={saveProfile}>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {editError && <Alert severity="error">{editError}</Alert>}
              <TextField
                label="Username"
                required
                autoComplete="username"
                inputProps={{ minLength: 2, maxLength: 30, autoCapitalize: "none" }}
                helperText="2–30 letters, numbers, dots, or underscores."
                value={editForm.username}
                onChange={(event) => setEditForm((current) => ({ ...current, username: event.target.value }))}
              />
              <TextField
                label="Email"
                type="email"
                required
                autoComplete="email"
                inputProps={{ maxLength: 254 }}
                value={editForm.email}
                onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setEditOpen(false)} disabled={isSavingProfile}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSavingProfile}>
              {isSavingProfile ? "Saving..." : "Save changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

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
    </>
  );
}
