import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Divider,
  CircularProgress,
  Stack,
  Chip,
  Avatar,
} from "@mui/material";
import { Person as PersonIcon, Send as SendIcon, QuestionAnswer as QuestionAnswerIcon, Visibility as VisibilityIcon } from "@mui/icons-material";
import { Calculate as CalculateIcon, Science as ScienceIcon, Code as CodeIcon, School as SchoolIcon } from "@mui/icons-material";

const SolveProblem = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doubt, setDoubt] = useState(null);
  const [answerContent, setAnswerContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const answersEndRef = useRef(null);
  const inputRef = useRef(null);

  const fetchDoubt = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/doubts/${id}/answer`);
      setDoubt(res.data);
    } catch (err) {
      console.error(err);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDoubt();
  }, [id]);

  useEffect(() => {
    if (!loading && inputRef.current) inputRef.current.focus();
  }, [loading]);

  const scrollToBottom = () => answersEndRef.current?.scrollIntoView({ behavior: "smooth" });

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answerContent.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post(`/doubts/${id}/answer`, { content: answerContent });

      const newAnswer = {
        ...res.data.answers?.slice(-1)[0],
        user_name: "You",
        created_at: new Date().toISOString(),
      };

      setDoubt((prev) => ({
        ...prev,
        answers: [...(prev.answers || []), newAnswer],
      }));

      setAnswerContent("");
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to submit answer");
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "hard":
        return { bg: "#fee2e2", text: "#dc2626" };
      case "medium":
        return { bg: "#fef3c7", text: "#d97706" };
      default:
        return { bg: "#d1fae5", text: "#059669" };
    }
  };

  const getSubjectIcon = () => {
    const subjects = {
      math: <CalculateIcon sx={{ color: "#3b82f6" }} />,
      science: <ScienceIcon sx={{ color: "#10b981" }} />,
      programming: <CodeIcon sx={{ color: "#8b5cf6" }} />,
    };
    return subjects[doubt?.subject?.toLowerCase()] || <SchoolIcon sx={{ color: "#6366f1" }} />;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <Box className="min-h-screen flex flex-col gap-6 justify-center items-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <CircularProgress size={60} sx={{ color: "#8b5cf6" }} thickness={4} />
        <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
          Loading Doubt Details...
        </Typography>
      </Box>
    );
  }

  if (!doubt) {
    return (
      <Box className="min-h-screen flex flex-col gap-4 justify-center items-center">
        <Typography color="error">Doubt not found</Typography>
        <Button variant="contained" onClick={() => navigate("/")}>Go Back Home</Button>
      </Box>
    );
  }

  const difficultyColors = getDifficultyColor(doubt.difficulty);

  return (
    <Box className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 md:py-12">
      <Container maxWidth="md" className="space-y-8">

        {/* Doubt Card */}
        <Card sx={{ borderRadius: 4, boxShadow: 3, mb: 4 }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                {getSubjectIcon()}
                <Chip label={doubt.subject || "General"} size="small" sx={{ fontWeight: "bold" }} />
              </Box>
              <Chip
                label={doubt.difficulty?.toUpperCase() || "EASY"}
                size="small"
                sx={{ fontWeight: "bold", backgroundColor: difficultyColors.bg, color: difficultyColors.text }}
              />
            </Box>

            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {doubt.title}
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {doubt.description || doubt.content}
            </Typography>

            <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <VisibilityIcon sx={{ color: "#6b7280" }} />
                <Typography variant="body2" color="text.secondary">
                  {doubt.views || 0} views
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Answers Section */}
        <Card sx={{ borderRadius: 4, boxShadow: 3, mb: 4 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" fontWeight="bold" mb={3}>
              Community Answers
            </Typography>

            {doubt.answers?.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 6 }}>
                <Typography color="text.secondary">No answers yet. Be the first! ✨</Typography>
              </Box>
            ) : (
              <Stack spacing={3} sx={{ maxHeight: 400, overflowY: "auto" }}>
                {doubt.answers.map((ans) => (
                  <Card key={ans.answer_id} sx={{ borderRadius: 3, border: "1px solid #e5e7eb", p: 2 }}>
                    <Typography sx={{ mb: 1 }}>{ans.content}</Typography>
                    <Divider sx={{ mb: 1 }} />
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: "#6366f1" }}>
                        <PersonIcon fontSize="small" />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">{ans.user_name || "Anonymous"}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatTimeAgo(ans.created_at)}
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                ))}
                <div ref={answersEndRef} />
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Submit Answer */}
        <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" fontWeight="bold" mb={3}>
              Your Answer
            </Typography>
            <form onSubmit={handleSubmitAnswer}>
              <TextField
                inputRef={inputRef}
                fullWidth
                multiline
                rows={6}
                placeholder="Write your answer..."
                value={answerContent}
                onChange={(e) => setAnswerContent(e.target.value)}
                sx={{ mb: 3 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={submitting || !answerContent.trim()}
                startIcon={!submitting && <SendIcon />}
                sx={{ py: 1.6, fontWeight: "bold", borderRadius: 3, background: "#8b5cf6", "&:hover": { background: "#7c3aed" } }}
              >
                {submitting ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Post Answer"}
              </Button>
            </form>
          </CardContent>
        </Card>

      </Container>
    </Box>
  );
};

export default SolveProblem;
