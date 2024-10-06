import React from 'react'
import { Nav, Navbar, NavbarBrand } from 'react-bootstrap'
import { useLocation } from 'react-router-dom';

export const NavBar = () => {
    const location = useLocation()

    return (
        <Navbar bg='dark' variant='dark' className="navbar-fixed-top justify-content-between">
            <NavbarBrand href="/" className="text-light mx-4 font-weight-bolder">YumYenta</NavbarBrand>
            <Nav className="d-flex justify-content-between">
                <Nav.Link className="mx-5" href="/">Home</Nav.Link>
                <Nav.Link className="mx-5" href="/instructions">How it Works</Nav.Link>
                <Nav.Link className="mx-5" href="/about">About the Team</Nav.Link>
            </Nav>
            {location.pathname !== "/signin" &&
                <a href="/signin" className='btn btn-outline-secondary text-light mx-4'>Sign In / Sign Up</a>
            }
            {location.pathname == "/signin" &&
                <a href="/signin" className='btn btn-outline-secondary text-light mx-4 disabled invisible'>Sign In / Sign Up</a>
            }
        </Navbar>
    )
}