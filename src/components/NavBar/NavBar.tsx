import React from 'react'

const NavBar = () => {
    return (
        <nav className="navbar navbar-fixed-top justify-content-between bg-primary">
            <a href="/" className="navbar-brand text-light mx-2 font-weight-bolder">YumYenta</a>
            <div className="d-flex justify-content-between text-secondary">
                <a className="nav-link text-light mx-5 custom-nav" href="/">Home</a>
                <a className="nav-link text-light mx-5" href="/instructions">How it Works</a>
                <a className="nav-link text-light mx-5" href="about">About the Team</a>
            </div>
            <a href="signin" className='btn btn-outline-secondary text-light mx-2' role='button'>Sign In / Sign Up</a>
        </nav>
    )
}

export default NavBar