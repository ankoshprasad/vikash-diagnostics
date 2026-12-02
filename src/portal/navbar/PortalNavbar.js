import React from "react";
import { Button, Nav } from "react-bootstrap";
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import { useNavigate,Outlet,NavLink,useLocation} from "react-router-dom";
import '../../index.css'; 
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';

const PortalNavbar = () => {
    let location = useLocation(); 
    const navigate = useNavigate();

    const logout = () => {
        localStorage.clear();
        navigate('/auth/login');
    }

    return (
        <React.Fragment>
            
            <header>
                <nav className="navbar navbar-expand-sm  bg-shadow navbar-light">
                    <div className="container-fluid  d-flex">
                    <div>
                        <ul className="navbar-nav">
                                <li className="nav-item">
                                    <NavLink className="nav-link logoheader mx-3" to='/' >REACT.COM</NavLink>
                                </li>
                                <li className="nav-item ">
                                    <NavLink className={`nav-link ${location.pathname === "/" ? "myactive nav-link mx-3" : "nav-link mx-3"}`} to='/'>Home</NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={`nav-link ${location.pathname === "/familyexpenses" ? "myactive nav-link mx-3" : "nav-link mx-3"}`} to='/familyexpenses'>Family Expenses</NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink className={`nav-link ${location.pathname === "/treatment" ? "myactive nav-link mx-3" : "nav-link mx-3"}`} to='/treatment'>Treatment</NavLink>
                                </li>
                        </ul>
                    </div>
                    <div> 
                        <Button className="btn btn-light" onClick={logout}>Logout</Button>
                    </div>
                    </div>
                </nav>
      </header>
        </React.Fragment>
        
    );
}

export default PortalNavbar;