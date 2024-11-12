import { useEffect, useState } from "react";
import { Nav, Navbar, NavbarBrand } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import { userLogout, getCurrentUserId } from './UserAPIs'
import Button from 'react-bootstrap/Button';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';

export const NavBar = () => {
    const location = useLocation();
    const [currentUser, setCurrentUser] = useState(-2); // Track which form to display
    const [userLoggedIn, setUserLoggedIn] = useState(false); // Track which form to display
    const isSignInPage = location.pathname === "/signin";
    const isUserProfilePage = location.pathname === "/userprofile";

    const fetchUserId = async () => {
        const id = await getCurrentUserId();
        setCurrentUser(id);
        if (id > -1) {
            setUserLoggedIn(true);
        }
    };

    const fetchUserLogout = async () => {
        const loggedOut = await userLogout();
    }

    useEffect(() => {
        fetchUserId();
    }, []);


    return (
        <Navbar bg='dark' expand="lg" variant='dark' className="sticky-top">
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
                        <Nav.Link className='mx-3' href='/recipesuggestions'>Recipe Suggestion</Nav.Link>
                        <Nav.Link className="mx-3" href="/createrecipe">Create Recipe</Nav.Link>
                        {/* <Nav.Link className="mx-3" href="/rd">recipe</Nav.Link>\ */}
                    </Nav>
                    {!isSignInPage && (currentUser == -1) && (  // Conditionally render the button only if NOT on sign-in page
                        <div className="ms-auto">
                            <a href="/signin" className="btn btn-outline-secondary text-light m-2">
                                Sign In / Sign Up
                            </a>
                        </div>
                    )}
                    {userLoggedIn && (  // Conditionally render the button only if NOT on sign-in page
                        <>
                            <div className="ms-auto mx-2">
                                <DropdownButton
                                    as={ButtonGroup}
                                    drop="down-centered"
                                    align='end'
                                    title="Username">

                                    <Dropdown.Item href="/userprofile">View Profile</Dropdown.Item>
                                    <Dropdown.Item href="/editpreferences">Edit Preferences</Dropdown.Item>
                                    <Dropdown.Divider />
                                    <Dropdown.Item onClick={(e) => {
                                        e.preventDefault();
                                        fetchUserLogout();
                                        window.location.href = '/home';
                                    }}>Logout</Dropdown.Item>

                                </DropdownButton>
                            </div>

                        </>

                    )
                    }
                </Navbar.Collapse>
            </Container>
        </Navbar >
    )
};
