import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../api/axios";
import { Box, TextField, Button, Paper, Typography } from "@mui/material";
import { useCookies } from "react-cookie";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const [, setToken] = useCookies(['token']);

    async function login() {
        toast.promise(
            api.post("/Tokens", { nationalId: username.replace(/-/g, ""), password }),
            {
                loading: "กำลังเข้าสู่ระบบ...",
                success: (res) => {
                    const token = res.data?.token;
                    if (token) {
                        setToken("token", token);
                    }
                    navigate("/main");
                },
                error: (err) => {
                    return err?.response?.data?.message || "Invalid Credentials.";
                },
            }
        );
    }

    function formatThaiID(value) {
        const digits = value.replace(/\D/g, "").slice(0, 13);

        const parts = [
            digits.slice(0, 1),
            digits.slice(1, 5),
            digits.slice(5, 10),
            digits.slice(10, 12),
            digits.slice(12, 13),
        ].filter(Boolean);

        return parts.join("-");
    }

    return (
        <Box
            sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            backgroundColor: "#f3f4f6",
            }}
        >
            <Paper 
                elevation={3}
                sx={{
                    p: 4,
                    width: 320,
                    borderRadius: 3
                }}
            >
                <Box className="flex flex-col gap-4">
                
                <Typography variant="h5" textAlign="center">
                    Login
                </Typography>

                <br/>

                <TextField
                    type="text"
                    label="เลขบัตรประชาชน"
                    fullWidth
                    value={username}
                    onChange={(e) => setUsername(formatThaiID(e.target.value))}
                />

                <br/><br/>

                <TextField
                    type="password"
                    label="รหัสผ่าน"
                    fullWidth
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <br/><br/>

                <Button variant="contained" fullWidth onClick={login}>
                    เข้าสู่ระบบ
                </Button>
                
                <br/><br/>

                <Typography
                    onClick={() => navigate("/register")}
                    sx={{
                        cursor: "pointer",
                        textAlign: "center",
                        color: "primary.main",
                        "&:hover": { textDecoration: "underline" }
                    }}
                >
                    สมัครสมาชิก
                </Typography>

                </Box>
            </Paper>
        </Box>
    )
}