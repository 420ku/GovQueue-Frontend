import { useState } from "react";
import { Box, Switch, InputAdornment, TextField } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Primary } from "./../Buttons";
import userStore from "../../stores/userStore";
import { socket } from "../../helpers/socket";

export default function ChangePassword({ user }) {
  const { setLoggedIn } = userStore();
  const [isEnabled, setEnabled] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const changePassword = async () => {
    if (newPassword.length < 8) {
      alert("New password must contain at least 8 characters.");
      return;
    }

    if (!confirm("Changing password will sign this account out. Continue?")) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/users/changePassword/${user.user_id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ oldPassword: password, newPassword }),
        }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to change password.");
      }

      await fetch(`${import.meta.env.VITE_SERVER_URL}/users/logout`, {
        method: "POST",
        credentials: "include",
      });

      sessionStorage.clear();
      socket.disconnect();
      socket.connect();
      setLoggedIn(false);
      alert("Password changed. Sign in again using your new password.");
    } catch (error) {
      alert(error.message || "Unable to change password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPasswordField = (label, value, setValue, show, setShow) => (
    <TextField
      label={label}
      size="small"
      type={show && isEnabled ? "text" : "password"}
      fullWidth
      required
      onChange={(event) => setValue(event.target.value)}
      value={value}
      InputProps={{
        disabled: !isEnabled || isSubmitting,
        style: { color: "grey", fontSize: ".85rem" },
        endAdornment: (
          <InputAdornment position="end" sx={{ "&:hover": { cursor: "pointer" } }}>
            {show && isEnabled ? (
              <VisibilityOff onClick={() => setShow((previous) => !previous)} />
            ) : (
              <Visibility onClick={() => setShow((previous) => !previous)} />
            )}
          </InputAdornment>
        ),
      }}
    />
  );

  return (
    <>
      <Box sx={{ ml: "10px" }}>
        Change password:
        <Switch
          checked={isEnabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
      </Box>

      {renderPasswordField("Current password", password, setPassword, showPassword, setShowPassword)}
      {renderPasswordField("New password", newPassword, setNewPassword, showNewPassword, setShowNewPassword)}

      <Primary
        value={isSubmitting ? "Updating..." : "Change Password"}
        disable={!isEnabled || isSubmitting || !password || !newPassword}
        onClick={changePassword}
      />
    </>
  );
}
