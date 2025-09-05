import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Slider from "react-slick";
import "./Home.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

function Home() {
  const navigate = useNavigate();
  const [activeBanners, setActiveBanners] = useState([]);
  const [result, setResult] = useState("");

  const goToLogin = () => navigate("/login");
  const goToBanner = () => navigate("/banner");

  const fetchBanners = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/back/getActiveBanner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      console.log("Fetched banners:", data.banner); // 確認資料
      setActiveBanners(data.banner || []);
      setResult("");
    } catch (err) {
      console.error(err);
      setResult("取得輪播資料失敗");
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // react-slick 設定
  const settings = {
    dots: true,
    infinite: true,
    speed: 3000,
    slidesToShow: 1,
    slidesToScroll: 1,
    centerMode: true,
    centerPadding: "0px",
    autoplay: true,
    autoplaySpeed: 8000,
  };


  return (
    <div className="home-container">
      <button className="top-left-btn" onClick={goToBanner}>
        進入 Banner 頁面
      </button>
      <button className="top-right-btn" onClick={goToLogin}>
        進入使用者管理頁面
      </button>

      <h1>主頁 Home</h1>
      {result && <p className="error">{result}</p>}

      <div className="carousel-wrapper">
        <Slider {...settings}>
          {activeBanners.map((banner) => (
            <div className="carousel-item" key={banner.id}>
              <h3>{banner.title}</h3>
              <p>{banner.content}</p>
              {banner.imgBase64 ? (
                <img
                  src={banner.imgBase64}
                  alt={banner.imgName || "banner"}
                  className="carousel-img"
                />
              ) : (
                <div className="no-img">無圖片</div>
              )}
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
}

export default Home;
