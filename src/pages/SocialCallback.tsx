import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function SocialCallback() {
  const navigate = useNavigate();
  const { platform } = useParams<{ platform: string }>();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current || !platform) return;
    hasRun.current = true;

    const searchParams = new URLSearchParams(window.location.search);
    console.log(`${platform} callback params:`, searchParams);
    
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    // Handle OAuth errors
    if (error) {
      console.error(`${platform} OAuth error:`, error, errorDescription);
      navigate("/dashboard/social-connections");
      return;
    }

    if (!code) {
      console.error(`No code found in ${platform} callback URL`);
      navigate("/dashboard/social-connections");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      console.error("No authentication token found");
      navigate("/login");
      return;
    }

    // Make callback request to backend
    axios
      .post(
        `${import.meta.env.VITE_API_URL}v1/customerBackOffice/social/${platform}/callback`,
        { code, state },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((response) => {
        console.log(`${platform} callback response:`, response);
        console.log(`${platform} data:`, response.data?.data);

        const platformData = response.data?.data;

        if (platformData) {
          // Store platform data in localStorage with platform-specific key
          localStorage.setItem(`${platform}Data`, JSON.stringify(platformData));
          
          // Navigate back to social connections page
          navigate("/dashboard/social-connections");
        } else {
          console.error(`No data returned from ${platform} callback`);
          navigate("/dashboard/social-connections");
        }
      })
      .catch((err) => {
        console.error(`Failed to process ${platform} callback:`, err);
        navigate("/dashboard/social-connections");
      });
  }, [navigate, platform]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <div>Processing {platform} connection, please wait...</div>
      <div style={{ fontSize: '0.9em', color: '#666' }}>
        You will be redirected automatically
      </div>
    </div>
  );
}
