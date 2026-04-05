import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
} from "@mui/material";

const credits = [
  {
    title: "นายสิทธา ดาราพิสุทธิ์",
    subtitle: "6634473123",
    image: "https://unavatar.io/github/sitthadara",
  },
  {
    title: "นายธนาธร ทรงฉาย",
    subtitle: "6634422123",
    image: "/ice.png",
  },
  {
    title: "นายณัฐดนัย ศรีพล",
    subtitle: "6634417023",
    image: "/jome.png",
  },
];

export default function CreditPage() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "#f5f5f5",
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 3,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {credits.map((item, index) => (
          <Card
            key={index}
            sx={{
              width: 280,
              height: 320,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              p: 2,
            }}
          >
            <Avatar
              src={item.image}
              alt={item.subtitle}
              sx={{
                width: 120,
                height: 120,
                mb: 2,
              }}
              imgProps={{
                onError: (e) => {
                  e.target.src = "https://via.placeholder.com/120";
                },
              }}
            />

            <CardContent sx={{ p: 0 }}>
              <Typography variant="h6">{item.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {item.subtitle}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}