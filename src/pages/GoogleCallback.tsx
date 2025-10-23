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
      .get(`${import.meta.env.VITE_API_URL}v1/customerBackOffice/authenticate`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        const userData = response.data.data;
        localStorage.setItem("user", JSON.stringify(userData));
        console.log('Google login successful, user data:', userData);
        navigate("/dashboard");
      })
      .catch((err) => {
        console.error("Failed to fetch user details:", err);
        localStorage.removeItem("token");
        navigate("/auth/login");
      });
  }, [navigate]);

  return <div>Processing login, please wait...</div>;
}
