import axios from "axios";
import React from "react";
import { Button, Col, Container, Form, FormGroup, FormLabel, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Login = () => {

    const loginAPI = 'http://localhost/REST-APIS/items/read';
    const navigate = useNavigate();

    const submitLoginForm = (event) => {
        event.preventDefault();
        const formElement = document.querySelector('#loginForm');
        const formData = new FormData(formElement);
        const formDataJSON = Object.fromEntries(formData);
        console.log(formDataJSON)
        const btnPointer = document.querySelector('#login-btn');
        btnPointer.innerHTML = 'Please wait..';
        btnPointer.setAttribute('disabled', true);
      //  axios.post(loginAPI, formDataJSON).then((response) => {
       
        axios.post(loginAPI).then((response) => {
            console.log(response.data)
            btnPointer.innerHTML = 'Login';
            btnPointer.removeAttribute('disabled');
            const data = response.data;
            const token = data.items;
            if (!token) {
                alert('Unable to login. Please try after some time.');
                return;
            }
            localStorage.clear();
            localStorage.setItem('user-token', token);
            setTimeout(() => {
                navigate('/home');
            }, 0);

        }).catch((error) => {
            btnPointer.innerHTML = 'Login';
            btnPointer.removeAttribute('disabled');
            alert("Oops! Some error occured.");
        });
    }

    return (
        <React.Fragment>
            {/*
            <Container className="my-5">
                <h2 className="fw-normal mb-5">Login To Your Expenses Dashboard</h2>
                <Row>
                    <Col md={{span: 6}}>
                        <Form id="loginForm" onSubmit={submitLoginForm}>
                            <FormGroup className="mb-3">
                                <FormLabel htmlFor={'login-username'}>Username</FormLabel>
                                <input type={'text'} className="form-control" id={'login-username'} name="username" required />
                            </FormGroup>
                            <FormGroup className="mb-3">
                                <FormLabel htmlFor={'login-password'}>Password</FormLabel>
                                <input type={'password'} className="form-control" id={'login-password'} name="password" required />
                            </FormGroup>
                            <Button type="submit" className="btn-success mt-2" id="login-btn">Login</Button>
                        </Form>
                    </Col>
                </Row>
            </Container>
            */}
            <form onSubmit={formik.handleSubmit}>
                <div className="form-group mb-3">
				  <label htmlFor="username">Enter Username : </label>
				  <input type="text" className="form-control" name="username" id="username" value={formik.values.username}
					onChange={formik.handleChange}></input>
				  {formik.touched.username && formik.errors.username ? <span style={{ color: 'red' }}>{formik.errors.username}</span> : null}
				</div>
                <div className="form-group mb-3">
				  <label htmlFor="password">Enter Password : </label>
				  <input type="text" className="form-control" name="password" id="password" value={formik.values.password}
					onChange={formik.handleChange}></input>
				  {formik.touched.password && formik.errors.password ? <span style={{ color: 'red' }}>{formik.errors.password}</span> : null}
				</div>
            </form>
        </React.Fragment>
    );
}

export default Login;