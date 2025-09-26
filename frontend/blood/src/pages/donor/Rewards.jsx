import React, { useEffect, useState } from "react";
import API from "../../api/axios";

function Rewards() {
  const [rewards, setRewards] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("donors/rewards/")
      .then((res) => setRewards(res.data))
      .catch(() => setError("Failed to load rewards."));
  }, []);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!rewards) return <p>Loading rewards...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Rewards & Recognition</h2>
      <p><strong>Donor:</strong> {rewards.donor}</p>
      <p><strong>Points:</strong> {rewards.points}</p>
      <p>{rewards.message}</p>
    </div>
  );
}

export default Rewards;
