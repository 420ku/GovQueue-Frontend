import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Window from "./Window";
import { CheckScreenSize } from "../../hooks/CheckScreenSize";

export default function Windows({ queues, minWidth }) {
  const { width } = CheckScreenSize();
  const sortedQueues = [...queues].sort(
    (first, second) => new Date(second.updated_at) - new Date(first.updated_at)
  );

  return (
    <Box
      sx={{
        overflowX: "auto",
        padding: "20px 15px",
        marginY: "10px",
        width: "100%",
        borderRadius: "10px",
      }}
    >
      <Stack
        sx={{
          display: "flex",
          justifyContent: "space-around",
          flexDirection: width < 400 ? "column" : "row",
          gap: "20px",
          minWidth: "fit-content",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {sortedQueues.map((queue) => (
          <Window
            key={queue.name + queue.queue_id}
            queueId={queue.queue_id}
            agencyId={queue.agency_id}
            minWidth={minWidth}
            name={queue.name}
            number={queue.current_number}
            updated={new Date(queue.updated_at)}
          />
        ))}
      </Stack>
    </Box>
  );
}
