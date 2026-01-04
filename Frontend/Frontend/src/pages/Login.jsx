import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  TextField,
  Button,
  Typography,
  Container,
  Box,
  Paper,
  Alert,
  IconButton,
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import CloseIcon from "@mui/icons-material/Close";
import LoginIcon from "@mui/icons-material/Login";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.access_token);
      setAlert({ open: true, message: "✨ Login successful!", severity: "success" });

      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      setAlert({ open: true, message: "⚠️ Invalid credentials. Try again!", severity: "error" });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: 'url("https://images.unsplash.com/photo-1611078488937-5be60bca8f0d?auto=format&fit=crop&w=1470&q=80")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        p: 3,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
            gap: 6,
            backgroundColor: "rgba(255,255,255,0.9)",
            borderRadius: 4,
            boxShadow: 6,
            overflow: "hidden",
          }}
        >
          {/* Illustration Section */}
          <Box
            sx={{
              display: { xs: "none", lg: "flex" },
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.05)",
              p: 10,
            }}
          >
            <img
              src="https://iconduck.com/illustrations/107351/problem-solving.svg"
              alt="Problem Solving Illustration"
              style={{ width: "80%", height: "80%" }}
            />
          </Box>

          {/* Form Section */}
          <Box sx={{ p: 8, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <Typography variant="h4" fontWeight="bold" align="center" gutterBottom>
              Welcome Back!
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center" mb={4}>
              Log in to solve doubts and help others grow.
            </Typography>

            {/* Alert */}
            {alert.open && (
              <Alert
                severity={alert.severity}
                sx={{ mb: 2 }}
                action={
                  <IconButton
                    aria-label="close"
                    color="inherit"
                    size="small"
                    onClick={() => setAlert({ ...alert, open: false })}
                  >
                    <CloseIcon fontSize="inherit" />
                  </IconButton>
                }
              >
                {alert.message}
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <Box display="flex" alignItems="flex-end" mb={2}>
                <EmailIcon sx={{ color: "action.active", mr: 1, my: 0.5 }} />
                <TextField
                  label="Email"
                  variant="standard"
                  fullWidth
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Box>

              <Box display="flex" alignItems="flex-end" mb={4}>
                <LockIcon sx={{ color: "action.active", mr: 1, my: 0.5 }} />
                <TextField
                  label="Password"
                  variant="standard"
                  fullWidth
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  py: 1.5,
                  fontWeight: "bold",
                  background: "linear-gradient(to right, #6a11cb, #2575fc)",
                  "&:hover": {
                    background: "linear-gradient(to right, #5a0fc2, #1a60f0)",
                  },
                }}
                startIcon={<LoginIcon />}
              >
                Login
              </Button>
            </form>

            <Typography variant="body2" align="center" mt={4}>
              Don’t have an account?{" "}
              <span
                style={{ color: "#6a11cb", cursor: "pointer", fontWeight: "bold" }}
                onClick={() => navigate("/register")}
              >
                Create One
              </span>
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default Login;
