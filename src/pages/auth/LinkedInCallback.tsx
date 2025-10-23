import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services";
import { useAuth } from "../../hooks/useAuth";

export default function LinkedInCallbackPage() {
  const navigate = useNavigate();
  const { setUserFromToken } = useAuth();

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get("token");
    
    if (!token) {
      console.error("No token found in URL");
      navigate("/auth/login");
      return;
    }
    
    localStorage.setItem("token", token);
    
    authService.getAuthUser()
      .then((userData) => {
        setUserFromToken(userData);
        console.log('LinkedIn login successful, user data:', userData);
        navigate("/dashboard");
      })
      .catch((err) => {
        console.error("Failed to fetch user details:", err);
        localStorage.removeItem("token");
        navigate("/auth/login");
      });
  }, [navigate, setUserFromToken]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      Processing LinkedIn login, please wait...
    </div>
  );
}

