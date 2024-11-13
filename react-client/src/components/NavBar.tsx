import { useEffect, useState } from "react";
import { Nav, Navbar, NavbarBrand } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import { userLogout, getCurrentUser } from './UserAPIs';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';

export const NavBar = () => {
    const location = useLocation();
    const [currentUser, setCurrentUser] = useState({ id: -2, username: '' });
    const [loading, setLoading] = useState(true); // Add a loading state for user data only
    const isSignInPage = location.pathname === "/signin";
    const isUserProfilePage = location.pathname === "/userprofile";

    const fetchUser = async () => {
        try {
            const user = await getCurrentUser();
            setCurrentUser({ id: user.id, username: user.username });
        } catch (error) {
            console.error("Error fetching user data:", error);
            setCurrentUser({ id: -1, username: "" }); // Default to logged-out state on error
        } finally {
            setLoading(false); // Stop loading after fetch attempt
        }
    };

    const fetchUserLogout = async () => {
        await userLogout();
        setCurrentUser({ id: -1, username: "" }); // Reset user state to logged-out after logout
    };

    useEffect(() => {
        fetchUser();
    }, []);

    return (
        <Navbar bg="dark" expand="lg" variant="dark" className="sticky-top">
            <Container fluid className="mx-2">
                <NavbarBrand href="/" className="text-light font-weight-bolder fs-4">
                    <img
                        alt=""
                        src="../src/assets/logos/YumYenta-forkandknife-light.svg"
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

                        {/* Conditionally render user-specific links after loading */}
                        {!loading && currentUser.id > -1 && (
                            <>
                                <Nav.Link className="mx-3" href="/recipesuggestions">Recipe Suggestion</Nav.Link>
                                <Nav.Link className="mx-3" href="/createrecipe">Create Recipe</Nav.Link>
                            </>
                        )}
                    </Nav>

                    {/* Sign-in/Sign-up link shown if not on the sign-in page and the user is logged out */}
                    {!loading && !isSignInPage && currentUser.id === -1 && (
                        <div className="ms-auto">
                            <a href="/signin" className="btn btn-outline-secondary text-light m-2">
                                Sign In / Sign Up
                            </a>
                        </div>
                    )}

                    {/* User profile dropdown shown if the user is logged in */}
                    {!loading && currentUser.id > -1 && (
                        <div className="ms-auto mx-2">
                            <DropdownButton
                                as={ButtonGroup}
                                drop="down-centered"
                                align="end"
                                title={currentUser.username}
                            >
                                {!isUserProfilePage && <Dropdown.Item href="/userprofile">View Profile</Dropdown.Item>}
                                <Dropdown.Item href="/editpreferences">Edit Preferences</Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item onClick={(e) => {
                                    e.preventDefault();
                                    fetchUserLogout();
                                    window.location.href = '/home';
                                }}>Logout</Dropdown.Item>
                            </DropdownButton>
                        </div>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};
