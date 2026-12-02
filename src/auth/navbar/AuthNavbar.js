import React from "react";
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

const AuthNavbar = () => {
    return (
        <React.Fragment>
           
            <header>
                <nav className="navbar navbar-expand-sm bg-white navbar-light">
                    <div className="container-fluid  d-flex">
                    <Navbar.Brand>Your Expenses Dashboard</Navbar.Brand>
                    </div>
                </nav>
            </header>
        </React.Fragment>
    );
}

export default AuthNavbar;