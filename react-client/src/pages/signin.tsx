import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import Login from "../components/Login";
import Signup from "../components/Signup";

export function Signin() {
  const [login, setLogin] = useState(true); // Track which form to display
  const navigate = useNavigate(); // Initialize navigate

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",

        },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Login failed: ${error.message}`);
      } else {
        console.log("Login successful!");
        navigate("/"); // Redirect to homepage after successful login
        window.location.reload();
      }
    } catch (error) {
      console.error("Error during login:", error);
      alert("An error occurred. Please try again.");
    }
  };

  const handleSignup = async (
    username: string,
    email: string,
    password: string
  ) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Signup failed: ${error.error}`);
      } else {
        alert("Registration successful!");
        setLogin(true); // Switch to login after signup
      }
    } catch (error) {
      console.error("Error during signup:", error);
      alert("An error occurred. Please try again.");
    }
  };

  return (
    <>
      {login ? (
        <Login onLogin={handleLogin} gotosingup={() => setLogin(false)} />
      ) : (
        <Signup onSignup={handleSignup} gotologin={() => setLogin(true)} />
      )}
    </>
  );
}

export default Signin;