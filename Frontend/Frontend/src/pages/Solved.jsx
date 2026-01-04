import React, { useEffect, useState } from "react";
import api from "../api/axios";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  Alert,
  Avatar,
  Stack,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PersonIcon from "@mui/icons-material/Person";
import DoneAllIcon from "@mui/icons-material/DoneAll";

const Solved = () => {
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [error, setError] = useState("");

  const currentUserId = localStorage.getItem("user_id");

  const fetchSolvedProblems = async () => {
    try {
      const res = await api.get(`/doubts/solved/${currentUserId}`);
      setSolvedProblems(res.data);
    } catch {
      setError("Failed to fetch solved problems");
    }
  };


  useEffect(() => {
    fetchSolvedProblems();
  }, []);

  const difficultyColor = {
    easy: "success",
    medium: "warning",
    hard: "error",
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #e3f2fd, #ede7f6, #fce4ec)",
        py: 8,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box textAlign="center" mb={8}>
          <DoneAllIcon sx={{ fontSize: 70, color: "success.main", mb: 2 }} />
          <Typography variant="h3" fontWeight="bold">
            Solved Problems
          </Typography>
          <Typography color="text.secondary" mt={1}>
            Questions that already have accepted and verified answers ✅
          </Typography>
        </Box>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 4 }}>
            {error}
          </Alert>
        )}

        {/* Empty State */}
        {solvedProblems.length === 0 ? (
          <Box textAlign="center" mt={12}>
            <CheckCircleIcon sx={{ fontSize: 90, color: "grey.400" }} />
            <Typography variant="h5" fontWeight="bold" mt={2}>
              No solved problems yet
            </Typography>
            <Typography color="text.secondary">
              Once questions are solved, they’ll appear here.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={4} justifyContent="center">
            {solvedProblems.map((problem) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                key={problem.id}
                display="flex"
                justifyContent="center"
              >
                <Card
                  sx={{
                    width: 340,            // 🔒 FIXED WIDTH
                    minHeight: 320,        // 🔒 EQUAL HEIGHT
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 4,
                    backdropFilter: "blur(10px)",
                    background:
                      "linear-gradient(180deg, #ffffff, #f8f9ff)",
                    boxShadow: "0 15px 35px rgba(0,0,0,0.12)",
                    transition: "0.35s",
                    "&:hover": {
                      transform: "translateY(-10px)",
                      boxShadow: "0 25px 45px rgba(0,0,0,0.18)",
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Title & Difficulty */}
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mb={1.5}
                    >
                      <Typography
                        variant="h6"
                        fontWeight="bold"
                        noWrap
                        title={problem.title}
                      >
                        {problem.title}
                      </Typography>
                      <Chip
                        label={problem.difficulty.toUpperCase()}
                        color={difficultyColor[problem.difficulty]}
                        size="small"
                      />
                    </Box>

                    {/* Solved Badge */}
                    <Chip
                      icon={<CheckCircleIcon />}
                      label="Solved"
                      color="success"
                      size="small"
                      sx={{ mb: 2 }}
                    />

                    {/* Description */}
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        mb: 2,
                      }}
                    >
                      {problem.description}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    {/* Answers */}
                    {problem.answers?.length > 0 && (
                      <>
                        <Typography
                          variant="subtitle2"
                          fontWeight="bold"
                          mb={1}
                        >
                          Answers
                        </Typography>

                        <Stack spacing={1.5}>
                          {problem.answers.map((ans) => {
                            const isMine =
                              ans.user_id === currentUserId;

                            return (
                              <Box
                                key={ans.answer_id}
                                sx={{
                                  p: 1.5,
                                  borderRadius: 2,
                                  backgroundColor: isMine
                                    ? "success.light"
                                    : "grey.100",
                                  borderLeft: isMine
                                    ? "5px solid green"
                                    : "5px solid grey",
                                }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 500,
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                  }}
                                >
                                  {ans.content}
                                </Typography>

                                <Box
                                  display="flex"
                                  alignItems="center"
                                  gap={1}
                                  mt={1}
                                >
                                  <Avatar
                                    sx={{
                                      width: 22,
                                      height: 22,
                                      bgcolor: isMine
                                        ? "success.main"
                                        : "primary.main",
                                    }}
                                  >
                                    <PersonIcon fontSize="small" />
                                  </Avatar>

                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {ans.user_name || "Anonymous"} •{" "}
                                    {new Date(
                                      ans.created_at
                                    ).toLocaleString()}
                                  </Typography>
                                </Box>
                              </Box>
                            );
                          })}
                        </Stack>
                      </>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default Solved;
