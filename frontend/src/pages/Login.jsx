import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to log in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Box className="auth-page">
      <Card className="auth-card">
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box className="auth-brand"><ForumRoundedIcon /><Typography variant="h5">Welcome back</Typography></Box>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Sign in to catch up with your community.</Typography>
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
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
                autoComplete="current-password"
                required
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>Log in</Button>
            </Stack>
          </Box>
          <Typography className="auth-footnote">
            New to Gather? <Link to="/signup">Create an account</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
