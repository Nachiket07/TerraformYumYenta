import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate

interface Props {
  onLogin: (email: string, password: string) => Promise<void>;
  gotosingup: () => void;
}

function Login({ onLogin, gotosingup }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate(); // Initialize navigate

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onLogin(email, password); // Await onLogin call
      navigate("/"); // Navigate to homepage on success
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-sm-9 col-md-7 col-lg-5 mx-auto">
          <div className="card flex-row my-5 border-0 shadow rounded-3 overflow-hidden">
            <div className="card-body p-4 p-sm-5">
              <h5 className="card-title text-center mb-5 fw-bold fs-3">
                Sign In
              </h5>
              <form onSubmit={handleSubmit}>
                <div className="form-floating mb-3">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <label>Email address</label>
                </div>
                <div className="form-floating mb-3">
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <label>Password</label>
                </div>
                <div className="d-grid mb-2">
                  <button
                    className="btn btn-lg btn-primary fw-bold text-uppercase text-light"
                    type="submit"
                  >
                    Login
                  </button>
                </div>
                <a
                  className="d-block text-center mt-2 small"
                  href="#"
                  onClick={gotosingup}
                >
                  Don't have an account? Sign Up
                </a>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
