import React from "react";

import Dashboard from "./Dashboard";
import TopBar from "./TopBar";
import SupportChatbot from "./SupportChatbot";

const Home = () => {
  return (
    <>
      <TopBar />
      <Dashboard />
      <SupportChatbot />
    </>
  );
};

export default Home;
