import { Nav, Navbar, NavbarBrand } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import { userLogout } from './UserAPIs';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Dropdown from 'react-bootstrap/Dropdown';
import DropdownButton from 'react-bootstrap/DropdownButton';
import { getUser } from "../components/UserContext"; // Import the context
import YumYentaLogo from '../assets/logos/YumYenta-forkandknife-light.svg';

export const NavBar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { currentUser, setCurrentUser } = getUser(); // Access currentUser from context
    const isSignInPage = location.pathname === "/signin";
    const isUserProfilePage = location.pathname === "/userprofile";
    const isUserPreferencesPage = location.pathname === "/editpreferences";

    const fetchUserLogout = async () => {
        await userLogout();
        setCurrentUser({ id: -1, username: "", isadmin: false });
        navigate('/home');
    };

    return (
        <Navbar collapseOnSelect bg="dark" expand="lg" variant="dark" className="sticky-top">
            <Container fluid className="mx-2">
                <NavbarBrand onClick={() => navigate('/')} className="text-light font-weight-bolder fs-4">
                    <img
                        alt=""
                        src={YumYentaLogo}
                        width="35"
                        height="35"
                        className="d-inline-block align-top"
                    />{' '}
                    YumYenta
                </NavbarBrand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link eventKey="1" className="mx-3" onClick={() => navigate('/')}>Home</Nav.Link>
                        <Nav.Link eventKey="2" className="mx-3" onClick={() => navigate('/instructions')}>How it Works</Nav.Link>
                        <Nav.Link eventKey="3" className="mx-3" onClick={() => navigate('/about')}>About the Team</Nav.Link>
                        {currentUser.id >= 0 && <Nav.Link eventKey="4" className="mx-3" onClick={() => navigate('/recipesuggestions')}>Recipe Suggestion</Nav.Link>}
                        {currentUser.id >= 0 && <Nav.Link eventKey="5" className="mx-3" onClick={() => navigate('/createrecipe')}>Create Recipe</Nav.Link>}
                        {currentUser.id >= 0 && currentUser.isadmin && <Nav.Link eventKey="9" className="mx-3" onClick={() => navigate('/adminapproval')}>Admin Approval</Nav.Link>}
                    </Nav>
                    {!isSignInPage && currentUser.id === -1 && (
                        <Nav.Link eventKey="6" className="btn btn-outline-secondary text-light m-2 px-2 py-1" onClick={() => navigate('/signin')}>
                            Sign In / Sign Up
                        </Nav.Link>
                    )}
                    {currentUser.id >= 0 && (
                        <div className="ms-auto mx-2">
                            <DropdownButton
                                as={ButtonGroup}
                                align={{ lg: 'end' }}
                                title={<span className="text-light">{currentUser.username}</span>}
                            >
                                {!isUserProfilePage && (<Dropdown.Item eventKey="7" onClick={() => navigate('/userprofile')} > View Profile</Dropdown.Item>)}
                                {!isUserPreferencesPage && (<Dropdown.Item eventKey="8" onClick={() => navigate('/edituserpreferences')}>Edit Profile</Dropdown.Item>)}
                                <Dropdown.Divider />
                                <Dropdown.Item onClick={(e) => {
                                    e.preventDefault();
                                    fetchUserLogout();
                                }}>Logout</Dropdown.Item>
                            </DropdownButton>
                        </div>
                    )}
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};
