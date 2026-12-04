import Box from "@mui/material/Box";
import { dark } from "../../themes/MyTheme";
import ShowLogs from "../QueueActions/ShowLogs";
import { useState, useEffect } from "react";
import calculateTimeDifference from "../../helpers/calculateTimeDifference";
import { socket } from "./../../helpers/socket";
import beep from "./../../assets/sounds/beep.wav";

export default function Window({
  queueId,
  agencyId,
  minWidth = 100,
  name,
  number,
  updated,
}) {
  const [openLogs, setOpenLogs] = useState(false);
  const [currentNumber, setNumber] = useState(number);
  const [currentUpdated, setUpdated] = useState(updated);

  useEffect(() => {
    const updateLogsHandler = (log) => {
      if (String(log.queue_id) !== String(queueId)) return;

      setNumber(log.current_number);
      setUpdated(log.updated_at || log.created_at || new Date());
      const sound = new Audio(beep);
      sound.play().catch(() => {
        // Sound may be blocked until the visitor interacts with the page.
      });
    };

    socket.on("addLog", updateLogsHandler);
    return () => socket.off("addLog", updateLogsHandler);
  }, [queueId]);

  useEffect(() => {
    setNumber(number);
    setUpdated(updated);
  }, [number, updated]);

  return (
    <Box sx={{ textAlign: "center" }}>
      <Box component="span">{name}</Box>
      <Box
        component="div"
        sx={{
          fontWeight: "bold",
          fontSize: minWidth / 33.3 + "rem",
          padding: "20px",
          margin: "5px",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "5",
          position: "relative",
          borderRadius: "4px",
          transition: ".3s",
          minWidth: minWidth + "px",
          "&:hover": {
            ...dark,
            color: "azure",
            cursor: "pointer",
          },
        }}
        onClick={() => setOpenLogs(true)}
      >
        {currentNumber}
      </Box>
      <Box component="span" sx={{ fontSize: ".7rem" }}>
        {calculateTimeDifference(currentUpdated)}
      </Box>
      {openLogs && (
        <ShowLogs
          queueId={queueId}
          agencyId={agencyId}
          setOpenLogs={setOpenLogs}
        />
      )}
    </Box>
  );
}
