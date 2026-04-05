import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Typography,
  Paper,
  MenuItem,
} from "@mui/material";
import { toast } from "react-hot-toast";
import { useCookies } from "react-cookie";
import { CircularProgress } from "@mui/material";

const steps = ["ชื่อ", "บัญชี", "ยืนยัน"];

export default function MultiStepForm() {
    const [activeStep, setActiveStep] = useState(0);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        firstName: "",
        lastName: "",
        nationalId: "",
        password: "",
        confirmPassword: ""
    });

    const [, setToken] = useCookies(['token']);
    
    async function register() {
        toast.promise(
            api.post(
                "/Users", 
                { 
                    title: form.title,
                    firstName: form.firstName,
                    lastName: form.lastName,
                    nationalId: form.nationalId.replace(/-/g, ""),
                    password: form.password
                }
            ),
            {
                loading: "กำลังลงทะเบียน...",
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

    const handleNext = () => {
        if (!validateStep()) return;
        
        if (activeStep === steps.length - 1) {
            register();
            return;
        }

        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const handleChange = (e) => {
        if (e.target.name === "nationalId") {
            setForm({ ...form, [e.target.name]: formatThaiID(e.target.value) });
            return;
        }
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const validateStep = () => {
        let newErrors = {};

        if (activeStep === 0) {
            if (!form.title) newErrors.title = "กรุณาเลือกคำนำหน้า";
            if (!form.firstName) newErrors.firstName = "กรุณากรอกชื่อ";
            if (!form.lastName) newErrors.lastName = "กรุณากรอกนามสกุล";
        }

        if (activeStep === 1) {
            if (!form.nationalId || form.nationalId.length !== 17)
                newErrors.nationalId = "กรุณากรอกเลขบัตรให้ครบ";

            if (!form.password)
                newErrors.password = "กรุณากรอกรหัสผ่าน";

            if (!form.confirmPassword)
                newErrors.confirmPassword = "กรุณายืนยันรหัสผ่าน";

            if (form.password !== form.confirmPassword)
                newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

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

    const renderStep = () => {
    switch (activeStep) {
        case 0:
            return (
                <>
                    <TextField
                        select
                        label="คำนำหน้า"
                        name="title"
                        fullWidth
                        value={form.title || ""}
                        onChange={handleChange}
                        error={!!errors.title}
                        helperText={errors.title}
                    >
                        <MenuItem value="นาย">นาย</MenuItem>
                        <MenuItem value="นาง">นาง</MenuItem>
                        <MenuItem value="นางสาว">นางสาว</MenuItem>
                    </TextField>
                    <br/><br/>
                    <TextField
                        label="ชื่อ"
                        name="firstName"
                        fullWidth
                        value={form.firstName}
                        onChange={handleChange}
                        error={!!errors.firstName}
                        helperText={errors.firstName}
                    />
                    <br/><br/>
                    <TextField
                        label="นามสกุล"
                        name="lastName"
                        fullWidth
                        value={form.lastName}
                        onChange={handleChange}
                        error={!!errors.lastName}
                        helperText={errors.lastName}
                    />
                </>
            );
        case 1:
            return (
                <>
                    <TextField
                        type="text"
                        label="เลขบัตรประชาชน"
                        name="nationalId"
                        fullWidth
                        value={form.nationalId}
                        onChange={handleChange}
                        error={!!errors.nationalId}
                        helperText={errors.nationalId}
                    />

                    <br /><br />

                    <TextField
                        type="password"
                        label="รหัสผ่าน"
                        name="password"
                        fullWidth
                        value={form.password}
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
                    />

                    <br /><br />

                    <TextField
                        type="password"
                        label="ยืนยันรหัสผ่าน"
                        name="confirmPassword"
                        fullWidth
                        value={form.confirmPassword}
                        onChange={handleChange}
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword}
                    />
                </>
            );
        case 2:
            return (
                <>
                    <TextField
                        label="คำนำหน้า"
                        fullWidth
                        value={form.title}
                        disabled
                    />
                    <br /><br />
                    <TextField
                        label="ชื่อ"
                        fullWidth
                        value={form.firstName}
                        disabled
                    />
                    <br /><br />
                    <TextField
                        label="นามสกุล"
                        fullWidth
                        value={form.lastName}
                        disabled
                    />
                    <br /><br />
                    <TextField
                        label="เลขบัตรประชาชน"
                        fullWidth
                        value={form.nationalId}
                        disabled
                    />
                </>
            );
        default:
            return (
                <Box
                    display="flex"
                    flexDirection="column"
                    justifyContent="center"
                    alignItems="center"
                    py={4}
                    gap={2}
                >
                    <CircularProgress />
                    <Typography>กำลังสมัครสมาชิก...</Typography>
                </Box>
            );
        }
    };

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
                        สมัครสมาชิก
                    </Typography>

                    <Box sx={{ maxWidth: 400, mx: "auto", mt: 5 }}>
                        <Stepper activeStep={activeStep}>
                            {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                            ))}
                        </Stepper>

                        <Box sx={{ mt: 3 }}>{renderStep()}</Box>

                        <Box sx={{ mt: 3, display: "flex", justifyContent: "space-between" }}>
                            <Button onClick={() => {activeStep === 0 ? navigate("/") : handleBack()}}>
                                {activeStep === 0 ? "เข้าสู่ระบบ" : "กลับ"}
                            </Button>

                            <Button variant="contained" onClick={handleNext}>
                                {activeStep === steps.length - 1 ? "สมัคร" : "ถัดไป"}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
}