import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function GoogleCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get("token");
    if (!token) {
      console.error("No token found in URL");
      navigate("/login");
      return;
    }
    localStorage.setItem("token", token);
    axios
      .get(`${import.meta.env.VITE_API_URL}v1/authenticate`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        localStorage.setItem("user", JSON.stringify(response.data.data));
        console.log(123, response.data.data)
        navigate("/dashboard");
        console.log(1234, response)
      })
      .catch((err) => {
        console.error("Failed to fetch user details:", err);
        navigate("/login");
      });
  }, [navigate]);

  return <div>Processing login, please wait...</div>;
}
