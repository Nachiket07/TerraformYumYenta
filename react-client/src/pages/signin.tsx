import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Login from "../components/Login";
import Signup from "../components/Signup";
import { getCurrentUser } from "../components/UserAPIs";
import { getUser } from "../components/UserContext"; // Import the context

export function Signin() {
  const [login, setLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setCurrentUser } = getUser(); // Destructure setCurrentUser from context

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Login failed: ${error.message}`);
      } else {
        const user = await getCurrentUser();
        setCurrentUser({ id: user.id, username: user.username, isadmin:user.isadmin }); // Update context state
        console.log("Login successful!");
        navigate("/");
      }
    } catch (error) {
      console.error("Error during login:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (username: string, email: string, password: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Signup failed: ${error.error}`);
      } else {
        navigate("/");
        alert("Registration successful!");
        handleLogin(email, password);
      }
    } catch (error) {
      console.error("Error during signup:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading ? (
        <p>Loading...</p>
      ) : login ? (
        <Login onLogin={handleLogin} gotosingup={() => setLogin(false)} />
      ) : (
        <Signup onSignup={handleSignup} gotologin={() => setLogin(true)} />
      )}
    </>
  );
}

export default Signin;
