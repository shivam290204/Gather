import Brightness4RoundedIcon from "@mui/icons-material/Brightness4Rounded";
import Brightness7RoundedIcon from "@mui/icons-material/Brightness7Rounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useColorMode } from "../context/ColorModeContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useColorMode();
  const navigate = useNavigate();
  const [searchUsername, setSearchUsername] = useState("");
  const [searchError, setSearchError] = useState("");

  function searchUser(event) {
    event.preventDefault();
    const username = searchUsername.trim().replace(/^@/, "").toLowerCase();
    if (!/^[a-z0-9._]{2,30}$/.test(username)) {
      setSearchError("Use 2–30 letters, numbers, dots, or underscores.");
      return;
    }

    setSearchError("");
    setSearchUsername("");
    navigate(`/users/${encodeURIComponent(username)}`);
  }

  return (
    <AppBar position="sticky" elevation={0} className="app-bar">
      <Container maxWidth="md">
        <Toolbar disableGutters sx={{ minHeight: 68, justifyContent: "space-between", flexWrap: "wrap" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
            <Box className="brand-icon"><ForumRoundedIcon fontSize="small" /></Box>
            <Typography variant="h6" component="span" className="brand-name">Gather</Typography>
          </Box>
          {user && (
            <Box component="form" onSubmit={searchUser} className="nav-search" role="search">
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search username"
                  value={searchUsername}
                  onChange={(event) => {
                    setSearchUsername(event.target.value);
                    setSearchError("");
                  }}
                  error={Boolean(searchError)}
                  helperText={searchError || undefined}
                  inputProps={{ maxLength: 31, "aria-label": "Search username" }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton type="submit" aria-label="Search username" edge="end" size="small">
                          <SearchRoundedIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
            </Box>
          )}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }} className="nav-user-actions">
            {user && (
              <>
                <Tooltip title="View your profile">
                  <IconButton component={Link} to={`/users/${encodeURIComponent(user.username)}`} aria-label="View your profile" className="profile-link">
                    <Avatar className="nav-avatar">{user.username[0]?.toUpperCase()}</Avatar>
                  </IconButton>
                </Tooltip>
                <Button onClick={logout} color="inherit" startIcon={<LogoutRoundedIcon />} className="logout-button">
                  <span className="logout-label">Log out</span>
                </Button>
              </>
            )}
            <Tooltip title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}>
              <IconButton onClick={toggleMode} aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`} className="theme-toggle">
                {mode === "light" ? <Brightness4RoundedIcon /> : <Brightness7RoundedIcon />}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
