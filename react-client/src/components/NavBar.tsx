import { useEffect, useState } from "react";
import { Nav, Navbar, NavbarBrand } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import { userLogout, getCurrentUser } from './UserAPIs';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';

export const NavBar = () => {
    const location = useLocation();
    const navigate = useNavigate(); // useNavigate for programmatic navigation
    const [currentUser, setCurrentUser] = useState({ id: -2, username: "" });
    const isSignInPage = location.pathname === "/signin";
    const isUserProfilePage = location.pathname === "/userprofile";
    const isUserPreferencesPage = location.pathname === "/editpreferences";

    const fetchUser = async () => {
        const user = await getCurrentUser();
        setCurrentUser({ id: user.id, username: user.username });
    };

    const fetchUserLogout = async () => {
        await userLogout();
        setCurrentUser({ id: -1, username: "" }); // Reset currentUser after logout
        navigate('/home'); // Redirect to home after logout
    };

    useEffect(() => {
        fetchUser();
    }, []);

    return (
        <Navbar bg="dark" expand="lg" variant="dark" className="sticky-top">
            <Container fluid className="mx-2">
                <NavbarBrand onClick={() => navigate('/')} className="text-light font-weight-bolder fs-4">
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
                        <Nav.Link className="mx-3" onClick={() => navigate('/')}>Home</Nav.Link>
                        <Nav.Link className="mx-3" onClick={() => navigate('/instructions')}>How it Works</Nav.Link>
                        <Nav.Link className="mx-3" onClick={() => navigate('/about')}>About the Team</Nav.Link>
                        {currentUser.id >= 0 && <Nav.Link className="mx-3" onClick={() => navigate('/recipesuggestions')}>Recipe Suggestion</Nav.Link>}
                        {currentUser.id >= 0 && <Nav.Link className="mx-3" onClick={() => navigate('/createrecipe')}>Create Recipe</Nav.Link>}
                    </Nav>
                    {!isSignInPage && currentUser.id === -1 && (
                        <div className="ms-auto">
                            <a onClick={() => navigate('/signin')} className="btn btn-outline-secondary text-light m-2">
                                Sign In / Sign Up
                            </a>
                        </div>
                    )}
                    {currentUser.id > -1 && (
                        <div className="ms-auto mx-2">
                            <DropdownButton
                                as={ButtonGroup}
                                drop="down-centered"
                                align="end"
                                title={<span className="text-light">{currentUser.username}</span>}
                            >
                                {!isUserProfilePage && (<Dropdown.Item onClick={() => navigate('/userprofile')} > View Profile</Dropdown.Item>)}
                                {!isUserPreferencesPage && (<Dropdown.Item onClick={() => navigate('/editpreferences')}>Edit Preferences</Dropdown.Item>)}
                                <Dropdown.Divider />
                                <Dropdown.Item onClick={(e) => {
                                    e.preventDefault();
                                    fetchUserLogout(); // This will navigate to "/home" after logout
                                }}>Logout</Dropdown.Item>
                            </DropdownButton>
                        </div>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar >
    );
};
