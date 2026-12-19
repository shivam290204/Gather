import AddPhotoAlternateRoundedIcon from "@mui/icons-material/AddPhotoAlternateRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { Avatar, Box, Button, Card, CardContent, IconButton, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function CreatePost({ onCreate, notify }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function chooseImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Choose an image file.", "error");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      notify("Image must be 5MB or smaller.", "error");
      return;
    }
    setImage(file);
  }

  async function submitPost(event) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText && !image) return;

    const formData = new FormData();
    formData.append("text", trimmedText);
    if (image) formData.append("image", image);

    setIsSubmitting(true);
    try {
      await onCreate(formData);
      setText("");
      setImage(null);
      notify("Your post is live!", "success");
    } catch (error) {
      notify(error.response?.data?.message || "Could not publish your post.", "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card component="form" onSubmit={submitPost} className="create-card">
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
          <Avatar className="user-avatar">{user?.username[0]?.toUpperCase()}</Avatar>
          <TextField
            fullWidth
            multiline
            minRows={2}
            maxRows={6}
            placeholder="What’s happening in your world?"
            value={text}
            onChange={(event) => setText(event.target.value)}
            inputProps={{ maxLength: 2000, "aria-label": "Post text" }}
            variant="standard"
            InputProps={{ disableUnderline: true }}
          />
        </Box>
        {previewUrl && (
          <Box className="image-preview-wrap">
            <Box component="img" src={previewUrl} alt="Selected post preview" className="image-preview" />
            <IconButton aria-label="Remove selected image" onClick={() => setImage(null)} className="remove-image">
              <CloseRoundedIcon />
            </IconButton>
          </Box>
        )}
        <Box className="create-actions">
          <Button component="label" startIcon={<AddPhotoAlternateRoundedIcon />} className="photo-button">
            Photo
            <input hidden type="file" accept="image/*" onChange={chooseImage} />
          </Button>
          <Typography variant="caption" color="text.secondary">{text.length}/2000</Typography>
          <Button
            type="submit"
            variant="contained"
            endIcon={<SendRoundedIcon />}
            disabled={isSubmitting || (!text.trim() && !image)}
            className="post-button"
          >
            Post
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
