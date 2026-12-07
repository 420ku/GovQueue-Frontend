import { Outlet } from "react-router-dom";
import NavBar from "../../components/Navbar";
import { useEffect, useRef } from "react";
import { socket } from "../../helpers/socket";
import agencyStore from "../../stores/agencyStore";
import queuesStore from "../../stores/queuesStore";
import getUserData from "./../../helpers/getCleintData";
import userStore from "../../stores/userStore";
import { setSessionStorage, getSessionStorage } from "../../helpers/sessionStorage";
import utilityStore from "../../stores/utilityStore";

export default function Public() {
  const setAgencies = agencyStore((state) => state.setAgencies);
  const setQueues = queuesStore((state) => state.setQueues);
  const setVisitorCount = userStore((state) => state.setVisitorCount);
  const setIsLoading = utilityStore((state) => state.setIsLoading);
  const hasLoadedOnce = useRef(false);

  useEffect(() => {
    const syncPublicData = () => {
      const userData = {
        ...getUserData(),
        // Read this on every reconnect so reconnects do not create extra visitors.
        active: Boolean(getSessionStorage("active")),
      };
      const isInitialLoad = !hasLoadedOnce.current;

      if (isInitialLoad) setIsLoading(true);

      socket.timeout(10000).emit("getInitialData", userData, (error, data) => {
        if (error || !data || data.error) {
          console.error("Unable to fetch initial GovQueue data.");
          if (isInitialLoad) setIsLoading(false);
          return;
        }

        setSessionStorage("active", true);
        setAgencies(data.agencies || []);
        setQueues(data.queues || []);
        setVisitorCount(data.visitors?.count ?? 0);
        hasLoadedOnce.current = true;
        if (isInitialLoad) setIsLoading(false);
      });
    };

    socket.on("connect", syncPublicData);
    if (socket.connected) syncPublicData();

    return () => socket.off("connect", syncPublicData);
  }, [setAgencies, setQueues, setVisitorCount, setIsLoading]);

  return (
    <>
      <NavBar />
      <Outlet />
    </>
  );
}