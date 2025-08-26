import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import originalImg from "./original.webp"; // 引入圖片

function Home() {
  const navigate = useNavigate();

  const goToLogin = () => {
    navigate("/login"); // 導到 login 頁面
  };

  return (
    <div className="home-container">
      <img src={originalImg} alt="Original" className="home-image" />
      <h1>主頁 Home</h1>
      <button onClick={goToLogin}>進入使用者管理頁面</button>
    </div>
  );
}

export default Home;
