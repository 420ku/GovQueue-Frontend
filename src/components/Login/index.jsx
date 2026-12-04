import { useState, useEffect } from "react";
import { TextField, Container, InputAdornment, Snackbar, Alert, Stack } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Primary } from "./../Buttons";
import FetchData from "./../../hooks/FetchData";
import LoadingScreen from "./../LoadingScreen";
import userStore from "../../stores/userStore";
import queuesStore from "../../stores/queuesStore";
import { setSessionStorage } from "../../helpers/sessionStorage";
import RegisterNavLink from "../RegistrationPage/RegisterLink";
import { socket } from "../../helpers/socket";

export default function AdminLogin() {
  const { setLoggedIn } = userStore();
  const { setQueues } = queuesStore();
  const { data, isFetching, fetchData } = FetchData();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("error");

  const pages = [{ nav: "Register", link: "/register" }];

  const showAlertSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      await fetchData(`${import.meta.env.VITE_SERVER_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim(), password }),
      });
    } catch {
      showAlertSnackbar("Login failed. Please check your credentials and try again.", "error");
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    const requestedEmail = prompt("Enter your account email:");
    if (!requestedEmail?.trim()) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/users/password/forgot`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: requestedEmail.trim() }),
        }
      );
      const result = await response.json();
      showAlertSnackbar(
        result.message || "If an account exists, a reset link will be sent shortly.",
        "success"
      );
    } catch {
      showAlertSnackbar("Unable to submit password reset request. Try again later.", "error");
    }
  };

  useEffect(() => {
    const { user, agency, queues } = data || {};
    if (user && agency && queues) {
      setSessionStorage("user", user);
      setSessionStorage("agency", agency);
      setQueues(queues);
      setLoggedIn(true);
      setSessionStorage("login", true);

      // Reconnect after the HttpOnly cookie has been set by the login response.
      socket.disconnect();
      socket.connect();
    }
  }, [data, setQueues, setLoggedIn]);

  return (
    <Container maxWidth="sm">
      <LoadingScreen isFetching={isFetching} />
      <form onSubmit={handleLogin}>
        <div style={{ margin: "16px 0" }}>
          <TextField
            label="Email"
            variant="outlined"
            type="email"
            fullWidth
            required
            onChange={(event) => setEmail(event.target.value)}
            value={email}
          />
        </div>
        <div style={{ margin: "16px 0" }}>
          <TextField
            label="Password"
            variant="outlined"
            type={showPassword ? "text" : "password"}
            fullWidth
            required
            onChange={(event) => setPassword(event.target.value)}
            value={password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end" sx={{ "&:hover": { cursor: "pointer" } }}>
                  {showPassword ? (
                    <VisibilityOff onClick={() => setShowPassword(false)} />
                  ) : (
                    <Visibility onClick={() => setShowPassword(true)} />
                  )}
                </InputAdornment>
              ),
            }}
          />
        </div>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <RegisterNavLink pages={pages} />
          <Primary value="Log in" type="submit" sx={{ width: "120px" }} />
        </Stack>
      </form>
      <Stack direction="column" justifyContent="flex-end" alignItems="flex-end" spacing={2} mt={2}>
        <a href="#" onClick={handleForgotPassword}>Forgot Password?</a>
      </Stack>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          elevation={6}
          variant="filled"
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}
