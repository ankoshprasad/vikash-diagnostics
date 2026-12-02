import React, { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
const events = [
	"load",
	"mousemove",
	"mousedown",
	"click",
	"scroll",
	"keypress",
  ];

const Home = () => {
	/*
	1. Home page to get information about Vikash Diagnostics
2. Registration/Login link to register the patient Name,Mobile number,DOB,Gender,Address,State,City,Pin code.
3. After Registration user can login using login link or button on home page to book appointment
4. Once user logged in it will rediredirect to Book appointment page
5. In Book appointment page user can book blood test appoint by selecting various types of test like B12 test,Vitamin D test,sugar test etc..
	let timer;
  
  // this function sets the timer that logs out the user after 10 secs
  const handleLogoutTimer = () => {
	timer = setTimeout(() => {
	  // clears any pending timer.
	  resetTimer();
	  // Listener clean up. Removes the existing event listener from the window
	  Object.values(events).forEach((item) => {
		window.removeEventListener(item, resetTimer);
	  });
	  // logs out user
	  logoutAction();
	}, 10000); // 10000ms = 10secs. You can change the time.
  };
  
  // this resets the timer if it exists.
  const resetTimer = () => {
	if (timer) clearTimeout(timer);
  };
  
  // when component mounts, it adds an event listeners to the window
  // each time any of the event is triggered, i.e on mouse move, click, scroll, keypress etc, the timer to logout user after 10 secs of inactivity resets.
  // However, if none of the event is triggered within 10 secs, that is app is inactive, the app automatically logs out.
  useEffect(() => {
	Object.values(events).forEach((item) => {
	  window.addEventListener(item, () => {
		resetTimer();
		handleLogoutTimer();
	  });
	});
  }, []);
  
  // logs out user by clearing out auth token in localStorage and redirecting url to /signin page.
  const logoutAction = () => {
	localStorage.clear();
	window.location.pathname = "auth/login";
  };
  
  return (
	<React.Fragment>
		<Container className='py-5'>
			<h3 className='fw-normal'>Welcome Home.</h3>
		</Container>
	</React.Fragment>
)
*/
  };
  

export default Home;