import axios from "axios";
import React from "react";
import {useFormik} from 'formik';
import { Button, Col, Container, Form, FormGroup, FormLabel, Row } from "react-bootstrap";
import {login} from '../../service/commonservice';
import { useNavigate } from "react-router-dom";
import './login.css'; 
import expenses from '../../asset/images/expenses.JPG';


const Login = () => {
    const [showResults, setShowResults] = React.useState(false)
    const [showAuthResults, setShowAuthResults] = React.useState(false)
    const navigate = useNavigate();
    const validateData = empData => {
        const errors = {};
        if (!empData.username) {
            errors.username = 'Please Enter username';
        }

        if (!empData.password) {
            errors.password = 'Please Enter password';
        }
        return errors;
    };
    const formik = useFormik({
        initialValues: {
            username: '',
            password: ''
        },
        validate: validateData,
        onSubmit: (values) => {
            var config = { "Access-Control-Allow-Origin": "*" }
            login(config, (response) => {
                if (response.data.items[0].username == values.username && response.data.items[0].password == values.password) {
                    localStorage.clear();
                    localStorage.setItem('user-token', response.data.items[0].id);
                    setTimeout(() => {
                        navigate('/');
                    }, 0);
                }
                else{
                    setShowAuthResults(true)
                    setShowResults(false)
                    return;
                }
            }, (err) => {
                setShowResults(true)
                setShowAuthResults(false)
            });
        }
    });
    const Results = () => (
		<span className ="text-danger fs-14">
		  Something went wrong, please try later
		</span>
	  )
      const AuthResults = () => (
		<span className ="text-danger fs-14">
		  User Id or Password is not correct.
		</span>
	  )
    return (
        <React.Fragment>
            <div className="position-fixed outer-element">
                <div className=" d-flex login-main justify-content-between bg-secondary mb-3">
                    <div className="w-70"><img className="w-100" src={expenses} alt="logo" /></div>
                    <div className="bg-white w-30">
                        <div className="mx-auto loginbox px-3 pt-4 pb-2 bg-white">
                            <h5 className="mb-5 usr">Login To Expenses Dashboard</h5>
                            <form onSubmit={formik.handleSubmit} >
                                <div className="form-group mb-4 ">
                                    <label htmlFor="usr" className="mb-1 usr">Username</label>
                                    <input type="text" className="form-control" placeholder="Enter Username" name="username" id="username" value={formik.values.username}
                                        onChange={formik.handleChange}></input>
                                    {formik.touched.username && formik.errors.username ? <span style={{ color: 'red' }}>{formik.errors.username}</span> : null}
                                </div>
                                <div className="form-group mb-3">
                                    <label htmlFor="usr" className="mb-1 usr">Password</label>
                                    <input type="password" className="form-control" placeholder="Enter Password" name="password" id="password" value={formik.values.password}
                                        onChange={formik.handleChange}></input>
                                    {formik.touched.password && formik.errors.password ? <span style={{ color: 'red' }}>{formik.errors.password}</span> : null}
                                </div>
                                <div className="form-group mb-3 d-flex justify-content-between align-items-center">
                                    <div><button className="btn px-4 mt-2 btn-blue" type="submit">Login</button></div>
                                    <div className='d-block text-center'>{showResults ? <Results /> : null}</div>
                                    <div className='d-block text-center'>{showAuthResults ? <AuthResults /> : null}</div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </React.Fragment>
    );
}

export default Login;