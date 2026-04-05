import { Box, Button, Typography, Paper } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Error() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#f5f5f5",
        p: 2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          p: 4,
          textAlign: "center",
          maxWidth: 500,
          width: "100%",
          borderRadius: 3,
        }}
      >
        <Box sx={{ mb: 3 }}>
          <svg width="200" viewBox="0 0 470 290">
            <text
              x="50%"
              y="50%"
              dominantBaseline="middle"
              textAnchor="middle"
              fontSize="48"
              fill="#888"
            >
              404
            </text>
          </svg>
        </Box>

        <Typography variant="h4" gutterBottom>
          Page Not Found
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          The page you are looking for doesn’t exist or has been moved.
        </Typography>

        <Button
          variant="contained"
          onClick={() => navigate("/")}
        >
          Go Home
        </Button>
      </Paper>
    </Box>
  );
}