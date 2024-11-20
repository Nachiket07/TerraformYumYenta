import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import Modal from "react-bootstrap/Modal";
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

interface Props {
  onLogin: (email: string, password: string) => Promise<void>;
  gotosingup: () => void;
}

function Login({ onLogin, gotosingup }: Props) {
  const [email, setEmail] = useState("");
  const [forgotpassEmail, setForgotpassEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate(); // Initialize navigate

  const [showForgotPass, setShowForgotPass] = useState(false);
  const handleShowForgotPass = () => setShowForgotPass(true);
  const handleCloseForgotPass = () => setShowForgotPass(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onLogin(email, password); // Await onLogin call
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please check your credentials.");
    }
  };

  const handleForgotPassSubmit = async (inputValue: string) => {
    // Regular expression for basic email validation
    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;

    // Check if the input matches the email pattern
    if (!emailPattern.test(inputValue)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (forgotpassEmail) {
      try {

        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/forgotpassword?query=${inputValue}`);
        const data = await response.json();

        if (response.ok) {
          alert('If that email is associated with a valid account, an email will be sent containing a one-time password. Please use that password to sign-in and update your existing password from the Edit Profile page!');
          return;
        } else {
          alert(data['message']);
        }
      } catch (error) {
        console.error('Error sending email', error);
        alert('Error sending email');
      }
    }

    //setShowForgotPass(false);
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
                <a
                  className="d-block text-center mt-2 small"
                  href="#"
                  onClick={handleShowForgotPass}
                >
                  Forgot Password?
                </a>
                <Modal
                  aria-labelledby="contained-modal-title-vcenter"
                  centered
                  show={showForgotPass}
                  onHide={handleCloseForgotPass}>
                  <Modal.Header closeButton>
                    <Modal.Title>Reset Password</Modal.Title>
                  </Modal.Header>
                  <Modal.Body>
                    <Form>
                      <Form.Group className="mb-3" controlId="forgotPasswordForm">
                        <Form.Label>Please enter the email associated with your account:</Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="example@example.com"
                          value={forgotpassEmail}
                          onChange={(e) => setForgotpassEmail(e.target.value)}
                          autoFocus
                        />
                      </Form.Group>
                    </Form>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseForgotPass}>
                      Close
                    </Button>
                    <Button variant="primary" onClick={() => handleForgotPassSubmit(forgotpassEmail)}>
                      Reset Password
                    </Button>
                  </Modal.Footer>
                </Modal>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
