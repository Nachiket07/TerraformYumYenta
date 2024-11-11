import React from "react";
import { Nav, Navbar, NavbarBrand } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import Container from "react-bootstrap/Container";

export const NavBar = () => {
  const location = useLocation();
  const isSignInPage = location.pathname === "/signin";

    return (
        <Navbar bg='dark' expand="lg" variant='dark' className="sticky-top">
            <Container fluid className="mx-2">
                <NavbarBrand href="/" className="text-light font-weight-bolder fs-4">
                    <img
                        alt=""
                        src="src/assets/logos/YumYenta-forkandknife-light.svg"
                        width="35"
                        height="35"
                        className="d-inline-block align-top"
                    />{' '}
                    YumYenta
                </NavbarBrand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link className="mx-3" href="/">Home</Nav.Link>
                        <Nav.Link className="mx-3" href="/instructions">How it Works</Nav.Link>
                        <Nav.Link className="mx-3" href="/about">About the Team</Nav.Link>
                        <Nav.Link className='mx-3' href='/recipesuggestions'>Recipe Suggestion</Nav.Link>
                        <Nav.Link className="mx-3" href="/createrecipe">Create Recipe</Nav.Link>
                    </Nav>
                    {!isSignInPage && (  // Conditionally render the button only if NOT on sign-in page
                        <div className="ms-auto">
                            <a href="/signin" className="btn btn-outline-secondary text-light m-2">
                                Sign In / Sign Up
                            </a>
                        </div>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    )
}
  return (
    <Navbar bg="dark" expand="lg" variant="dark" className="sticky-top">
      <Container fluid className="mx-2">
        <NavbarBrand href="/" className="text-light font-weight-bolder fs-4">
          <img
            alt=""
            src="src/assets/logos/YumYenta-forkandknife-light.svg"
            width="35"
            height="35"
            className="d-inline-block align-top"
          />{" "}
          YumYenta
        </NavbarBrand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link className="mx-3" href="/">
              Home
            </Nav.Link>
            <Nav.Link className="mx-3" href="/instructions">
              How it Works
            </Nav.Link>
            <Nav.Link className="mx-3" href="/about">
              About the Team
            </Nav.Link>
            <Nav.Link className="mx-3" href="/rd">
              recipe
            </Nav.Link>
          </Nav>
          {!isSignInPage && ( // Conditionally render the button only if NOT on sign-in page
            <div className="ms-auto">
              <a
                href="/signin"
                className="btn btn-outline-secondary text-light m-2"
              >
                Sign In / Sign Up
              </a>
            </div>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};
