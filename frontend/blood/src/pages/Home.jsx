import React from "react";
import { Link } from "react-router-dom";
import Corousel from "../components/Corousel"; 

function Home() {
  return (
    <div>
      <Corousel /> 
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h1>Welcome to Blood Bank Management System</h1>
        <p>
          <Link to="/login">Login</Link> or <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Home;
