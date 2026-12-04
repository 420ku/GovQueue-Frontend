import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Alert,
  Button,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (!token) {
      setIsError(true);
      setMessage("Reset link is missing its token. Request a new link.");
      return;
    }

    if (password.length < 8) {
      setIsError(true);
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/users/password/reset`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, newPassword: password }),
        }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Password reset failed.");
      }

      setCompleted(true);
      setMessage("Password reset successfully. Sign in with your new password.");
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Reset password
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Choose a new password for your GovQueue account.
      </Typography>

      {message && (
        <Alert severity={isError ? "error" : "success"} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      {!completed && (
        <form onSubmit={submit}>
          <Stack spacing={2}>
            <TextField
              label="New password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              inputProps={{ minLength: 8, maxLength: 128 }}
              fullWidth
            />
            <TextField
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              inputProps={{ minLength: 8, maxLength: 128 }}
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update password"}
            </Button>
          </Stack>
        </form>
      )}

      <Button component={Link} to="/admin" sx={{ mt: 2 }}>
        Return to sign in
      </Button>
    </Container>
  );
}
