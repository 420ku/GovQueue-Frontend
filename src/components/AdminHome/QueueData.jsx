import { Box, Backdrop, SpeedDial, SpeedDialAction, Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useState } from "react";
import calculateTimeDifference from "../../helpers/calculateTimeDifference";
import { socket } from "../../helpers/socket";
import { StyledTableCell, StyledTableRow } from "./StyledTableElements";
import DoDisturbIcon from "@mui/icons-material/DoDisturb";

function createRequestId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  throw new Error("This browser cannot generate a secure queue action ID. Update your browser.");
}

export default function QueueData({ queue, hidden }) {
  const [open, setOpen] = useState(false);
  const [disableUpdate, setDisableUpdate] = useState(false);

  const handleOpen = () => setOpen((previous) => !previous);

  const sendQueueAction = (action) => {
    if (!socket.connected) {
      alert("Realtime connection is unavailable. Reconnect and try again.");
      socket.connect();
      return;
    }

    let requestId;
    try {
      requestId = createRequestId();
    } catch (error) {
      alert(error.message);
      return;
    }

    setDisableUpdate(true);
    socket.timeout(10000).emit(
      "updateQueue",
      { requestId, queueId: queue.queue_id, ...action },
      (error, response) => {
        setDisableUpdate(false);
        if (error || !response?.success) {
          alert(response?.message || "Queue update failed. Refresh queue data before retrying.");
        }
      }
    );
  };

  const increaseNumber = () => {
    // The server increments atomically and deduplicates retries by requestId.
    sendQueueAction({ actionType: "increment" });
  };

  const editNumber = () => {
    const input = prompt("Set number:", String(queue.current_number));
    if (input === null) return;

    const updatedNumber = Number(input);
    if (!Number.isSafeInteger(updatedNumber) || updatedNumber < 0) {
      alert("Enter a non-negative whole number.");
      return;
    }

    sendQueueAction({
      actionType: "set",
      currentNumber: updatedNumber,
    });
  };

  const editName = () => {
    const input = prompt("Edit queue name:", queue.name);
    if (input === null) return;

    const name = input.trim();
    if (!name) {
      alert("Queue name is required.");
      return;
    }

    if (!socket.connected) {
      socket.connect();
      alert("Realtime connection is unavailable. Reconnect and try again.");
      return;
    }

    socket.timeout(10000).emit(
      "editQueue",
      { queueId: queue.queue_id, name },
      (error, response) => {
        if (error || !response?.success) {
          alert(response?.message || "Unable to rename queue.");
        }
      }
    );
  };

  const actions = [
    { icon: <ModeEditIcon />, name: "Set", onClick: editNumber },
    { icon: <AddIcon />, name: "Increment", onClick: increaseNumber },
  ];

  return (
    <StyledTableRow>
      <StyledTableCell align="center">{queue.queue_id}</StyledTableCell>
      <StyledTableCell align="center">
        <Button
          variant="text"
          color="inherit"
          onClick={editName}
          sx={{ m: 0, p: 0, textTransform: "none" }}
        >
          {queue.name}
        </Button>
      </StyledTableCell>
      <StyledTableCell align="center">
        <Box
          component="span"
          style={
            open
              ? { fontSize: "2rem", padding: "1rem", borderRadius: "5px" }
              : {}
          }
        >
          {queue.current_number}
        </Box>
      </StyledTableCell>
      {!hidden && (
        <StyledTableCell align="center">
          {calculateTimeDifference(queue.updated_at)}
        </StyledTableCell>
      )}
      <StyledTableCell align="center">
        <Box sx={{ transform: "translateZ(0px)" }}>
          <Backdrop open={open} sx={{ background: "none" }} />
          <SpeedDial
            direction="up"
            ariaLabel="Queue actions"
            icon={<MoreHorizIcon onClick={handleOpen} />}
            open={open}
            FabProps={{ size: "small", color: "info" }}
            sx={{ position: "relative" }}
          >
            {actions.map((action) => (
              <SpeedDialAction
                onClick={disableUpdate ? undefined : action.onClick}
                key={action.name}
                icon={disableUpdate ? <DoDisturbIcon /> : action.icon}
                tooltipTitle={disableUpdate ? "Please wait" : action.name}
                sx={{
                  position: !open ? "absolute" : "",
                  transition: open ? ".5s" : "none",
                  borderRadius: "50%",
                  "&:hover": { color: "black", background: "azure" },
                }}
              />
            ))}
          </SpeedDial>
        </Box>
      </StyledTableCell>
    </StyledTableRow>
  );
}