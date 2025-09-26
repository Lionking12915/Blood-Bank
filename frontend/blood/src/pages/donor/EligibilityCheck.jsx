import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const EligibilityCheck = () => {
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [healthIssues, setHealthIssues] = useState("");
  const [result, setResult] = useState("");
  const navigate = useNavigate();

  const handleCheck = () => {
    if (age >= 18 && weight >= 50 && healthIssues.toLowerCase() === "no") {
      setResult("✅ You are eligible to donate blood!");
      setTimeout(() => navigate("/donor/schedule"), 1500); 
    } else {
      setResult("❌ Sorry, you are not eligible to donate.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Eligibility Check</h2>
      <input
        type="number"
        placeholder="Age"
        value={age}
        onChange={(e) => setAge(e.target.value)}
      />
      <br />
      <input
        type="number"
        placeholder="Weight (kg)"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
      />
      <br />
      <input
        type="text"
        placeholder="Any health issues? (yes/no)"
        value={healthIssues}
        onChange={(e) => setHealthIssues(e.target.value)}
      />
      <br />
      <button onClick={handleCheck}>Check</button>
      {result && <p>{result}</p>}
    </div>
  );
};

export default EligibilityCheck;
