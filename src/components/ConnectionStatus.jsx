import { useEffect, useState } from "react";
import Chip from "@mui/material/Chip";
import { socket } from "../helpers/socket";

const labels = {
  connected: "Live",
  connecting: "Connecting",
  reconnecting: "Reconnecting",
};

export default function ConnectionStatus() {
  const [status, setStatus] = useState(socket.connected ? "connected" : "connecting");

  useEffect(() => {
    const handleConnect = () => setStatus("connected");
    const handleDisconnect = () => setStatus("reconnecting");
    const handleConnectError = () => setStatus("reconnecting");

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) handleConnect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
    };
  }, []);

  const color =
    status === "connected" ? "success" : status === "connecting" ? "default" : "warning";

  return (
    <Chip
      size="small"
      variant="outlined"
      color={color}
      label={labels[status]}
      aria-label="Realtime connection status"
    />
  );
}