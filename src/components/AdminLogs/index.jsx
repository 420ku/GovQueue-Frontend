import { useState, useEffect } from "react";
import { Container } from "@mui/material";
import LogPicker from "./LogPicker";
import LogTable from "./LogTable";
import LogOptions from "./LogOptions";
import dayjs from "dayjs";
import LoadingScreen from "../LoadingScreen";
import { getSessionStorage } from "../../helpers/sessionStorage";
import FitToScreen from "../FitToScreen";

const initialStartDate = dayjs();
const initialEndDate = dayjs().add(1, "day");

export default function AdminLogs() {
  const URL = import.meta.env.VITE_SERVER_URL;
  const user = getSessionStorage("user");
  const agency = getSessionStorage("agency");

  const [state, setState] = useState({
    logs: [],
    filteredLogs: [],
    startDate: initialStartDate,
    endDate: initialEndDate,
    selectedQueue: "All",
    isFetching: false,
  });

  const fetchLogs = async (_agencyId, startDate, endDate) => {
    try {
      setState((previous) => ({ ...previous, isFetching: true }));
      const response = await fetch(
        `${URL}/logs/dateRange/?startDate=${startDate.format("YYYY-MM-DD")}&endDate=${endDate.format("YYYY-MM-DD")}`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(response.status === 401 ? "Session expired. Sign in again." : "Unable to load activity logs.");
      }

      const logs = await response.json();
      setState((previous) => ({
        ...previous,
        logs,
        filteredLogs: logs,
        isFetching: false,
      }));
    } catch (error) {
      console.error("Error fetching logs:", error);
      setState((previous) => ({
        ...previous,
        logs: [],
        filteredLogs: [],
        isFetching: false,
      }));
    }
  };

  const handleChangeDate = async (setter, newDate) => {
    if (!newDate?.isValid?.()) return;

    const startDateToUpdate = setter === "startDate" ? newDate : state.startDate;
    const endDateToUpdate = setter === "endDate" ? newDate : state.endDate;

    setState((previous) => ({
      ...previous,
      startDate: startDateToUpdate,
      endDate: endDateToUpdate,
      selectedQueue: "All",
    }));

    await fetchLogs(user.agency_id, startDateToUpdate, endDateToUpdate);
  };

  const handleChangeSelect = (event) => {
    const name = event.target.value;
    const filteredLogs =
      name === "All" ? state.logs : state.logs.filter((log) => log.name === name);

    setState((previous) => ({
      ...previous,
      selectedQueue: name,
      filteredLogs,
    }));
  };

  useEffect(() => {
    fetchLogs(user.agency_id, state.startDate, state.endDate);
    // Fetch once when the authenticated agency dashboard mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FitToScreen reduce={162}>
        <Container maxWidth="lg">
          <LogPicker
            queues={[...new Set(state.logs.map((log) => log.name))]}
            startDate={state.startDate}
            endDate={state.endDate}
            handleChangeDate={handleChangeDate}
            selectedQueue={state.selectedQueue}
            handleChangeSelect={handleChangeSelect}
          />
          <LogTable logs={state.filteredLogs} />
          <LogOptions logs={state.filteredLogs} agency={agency} />
        </Container>
      </FitToScreen>
      <LoadingScreen isFetching={state.isFetching} />
    </>
  );
}
