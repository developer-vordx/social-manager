import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function TikTokCallback() {
  const navigate = useNavigate();
  const hasRun = useRef(false); 

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    const searchParams = new URLSearchParams(window.location.search);
    console.log(1234, searchParams);
    const code = searchParams.get("code");
    const status = searchParams.get("status");

    if (!code) {
      console.error("No code found in TikTok callback URL");
      navigate("/login");
      return;
    }

    const token = localStorage.getItem("token");

    axios
      .post(
        `${import.meta.env.VITE_API_URL}v1/social/tiktok/callback`,
        { code, status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((response) => {
        console.log("TikTok callback response:", response);
        console.log(1234, response.data?.data);

        const tiktokData = response.data?.data;

        if (tiktokData) {
          localStorage.setItem("tiktokData", JSON.stringify(tiktokData));
          navigate("/dashboard");
        } else {
          console.error("No token returned from TikTok callback");
          navigate("/login");
        }
      })
      .catch((err) => {
        console.error("Failed to process TikTok callback:", err);
        navigate("/login");
      });
  }, [navigate]);

  return <div>Processing TikTok login, please wait...</div>;
}