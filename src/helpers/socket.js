import io from "socket.io-client";

const URL = import.meta.env.VITE_SERVER_URL;

// Retry acknowledged events over WebSocket. Queue counter actions include a stable
// requestId so a retry cannot apply the same increment twice.
export const socket = io(URL, {
    transports: ["websocket"],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
    retries: 2,
    ackTimeout: 10000,
});

socket.on("connect_error", (error) => {
    console.error("GovQueue realtime connection failed:", error.message);
});