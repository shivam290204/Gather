import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    const username = form.username.trim().toLowerCase();
    if (!/^[a-z0-9._]{2,30}$/.test(username)) {
      setError("Username must be 2–30 characters using letters, numbers, dots, or underscores.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setIsSubmitting(true);
    try {
      await signup({ ...form, username });
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box className="auth-page">
      <Card className="auth-card">
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box className="auth-brand"><ForumRoundedIcon /><Typography variant="h5">Join the conversation</Typography></Box>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Make a little space for your everyday moments.</Typography>
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                label="Username"
                autoComplete="username"
                required
                inputProps={{ minLength: 2, maxLength: 30, autoCapitalize: "none" }}
                helperText="2–30 letters, numbers, dots, or underscores."
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
              />
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="new-password"
                required
                inputProps={{ minLength: 8, maxLength: 128 }}
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>Create account</Button>
            </Stack>
          </Box>
          <Typography className="auth-footnote">
            Already have an account? <Link to="/login">Log in</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
