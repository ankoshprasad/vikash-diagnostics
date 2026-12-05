import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './diagnostics.css';

const tests = [
	{ name: 'Vitamin B12', detail: 'Check your B12 levels and support your energy and wellbeing.', price: 'From ₹650' },
	{ name: 'Vitamin D', detail: 'Understand your vitamin D levels with a simple blood sample.', price: 'From ₹550' },
	{ name: 'Blood sugar', detail: 'Routine glucose testing for a clearer picture of your health.', price: 'From ₹250' }
];

const Home = () => {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const closeMenu = () => setIsMenuOpen(false);

	return (
		<div className="diagnostics-site">
		<div className="site-topline">
			<div className="site-container topline-content">
				<span>Thoughtful diagnostics. Care you can count on.</span>
				<span>Mon – Sat &nbsp;·&nbsp; 7:00 AM – 7:00 PM</span>
			</div>
		</div>
		<header className="site-header">
			<div className="site-container nav-content">
				<Link className="brand" to="/" aria-label="Vikash Diagnostics home">
					<span className="brand-mark" aria-hidden="true">V</span>
					<span>Vikash <strong>Diagnostics</strong><small>CARE IN EVERY RESULT</small></span>
				</Link>
				<button
					className="nav-toggle"
					type="button"
					aria-controls="site-primary-navigation"
					aria-expanded={isMenuOpen}
					aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
					onClick={() => setIsMenuOpen(open => !open)}
				>
					<span aria-hidden="true" />
					<span aria-hidden="true" />
					<span aria-hidden="true" />
				</button>
				<nav
					className={`site-nav${isMenuOpen ? ' is-open' : ''}`}
					id="site-primary-navigation"
					aria-label="Main navigation"
				>
					<a href="#services" onClick={closeMenu}>Our tests</a>
					<a href="#about" onClick={closeMenu}>About us</a>
					<Link className="nav-login" to="/login" onClick={closeMenu}>Log in</Link>
					<Link className="nav-login admin-home-link" to="/auth/login" onClick={closeMenu}>Admin portal</Link>
					<Link className="button button-primary nav-register" to="/register" onClick={closeMenu}>Create account</Link>
				</nav>
			</div>
		</header>

		<main>
			<section className="hero-section">
				<div className="site-container hero-grid">
					<div className="hero-copy">
						<div className="eyebrow"><span className="eyebrow-dot" /> YOUR HEALTH, IN GOOD HANDS</div>
						<h1>Answers that help you <em>feel your best.</em></h1>
						<p className="hero-description">Reliable blood testing, thoughtful service, and clear results — making it easier to take the next step in your health journey.</p>
						<div className="hero-actions">
							<Link className="button button-primary" to="/register">Book a test <span aria-hidden="true">→</span></Link>
							<a className="text-link" href="#about">Get to know us <span aria-hidden="true">↓</span></a>
						</div>
						<div className="hero-note"><span className="note-check">✓</span> A simple, patient-first experience from start to finish</div>
					</div>
					<div className="hero-art" role="img" aria-label="Illustration of diagnostic test tubes">
						<div className="art-orbit orbit-one" />
						<div className="art-orbit orbit-two" />
						<div className="art-sun" />
						<div className="art-card">
							<div className="art-card-top"><span className="art-pulse">✳</span><span>YOUR HEALTH SNAPSHOT</span><span className="art-dots">•••</span></div>
							<div className="art-chart"><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
							<div className="art-card-bottom"><span>Test insights</span><strong>Clear &amp; considered</strong></div>
						</div>
						<div className="tube tube-one"><span /></div>
						<div className="tube tube-two"><span /></div>
						<div className="tube tube-three"><span /></div>
						<div className="art-sticker"><span>✦</span><strong>Care, at<br />every step</strong></div>
					</div>
				</div>
			</section>

			<section className="trust-strip" aria-label="Our commitments">
				<div className="site-container trust-grid">
					<div><span className="trust-icon">✳</span><span><strong>Quality you can trust</strong><small>Carefully handled samples</small></span></div>
					<div><span className="trust-icon">◷</span><span><strong>Convenient appointments</strong><small>Choose a time that suits you</small></span></div>
					<div><span className="trust-icon">♡</span><span><strong>People-first care</strong><small>Here to make it easier</small></span></div>
				</div>
			</section>

			<section className="tests-section" id="services">
				<div className="site-container">
					<div className="section-heading">
						<div><div className="eyebrow">TESTING, MADE SIMPLE</div><h2>Start with what matters.</h2></div>
						<p>Explore a few of the tests available at Vikash Diagnostics. Our team is here to help you find the right next step.</p>
					</div>
					<div className="test-cards">
						{tests.map((test, index) => (
							<article className="test-card" key={test.name}>
								<div className={`test-icon test-icon-${index + 1}`} aria-hidden="true">{['B₁₂', 'D', '◉'][index]}</div>
								<div className="test-card-content"><span className="test-category">BLOOD TEST</span><h3>{test.name}</h3><p>{test.detail}</p></div>
								<div className="test-card-bottom"><span>{test.price}</span><Link to="/register" aria-label={`Book ${test.name} test`}>Book test <span aria-hidden="true">↗</span></Link></div>
							</article>
						))}
					</div>
					<div className="tests-cta"><span>Ready when you are.</span><Link to="/register" className="text-link">Create an account to book <span aria-hidden="true">→</span></Link></div>
				</div>
			</section>

			<section className="about-section" id="about">
				<div className="site-container about-grid">
					<div className="about-visual"><div className="about-stamp">V<span>✳</span>D</div><div className="about-caption">A little more care<br />in every detail.</div></div>
					<div className="about-copy">
						<div className="eyebrow">A LITTLE ABOUT US</div>
						<h2>Good healthcare starts with listening.</h2>
						<p>At Vikash Diagnostics, we believe getting a test should feel straightforward and reassuring. We’re here to help you access essential blood tests in a welcoming, respectful environment.</p>
						<p>From booking your appointment to helping you understand what comes next, our focus is on making each step feel a little simpler.</p>
						<Link to="/register" className="button button-outline">Plan your visit <span aria-hidden="true">→</span></Link>
					</div>
				</div>
			</section>
		</main>

		<footer className="site-footer">
			<div className="site-container footer-content">
				<Link className="brand footer-brand" to="/"><span className="brand-mark" aria-hidden="true">V</span><span>Vikash <strong>Diagnostics</strong><small>CARE IN EVERY RESULT</small></span></Link>
				<span>Here for your health, every step of the way.</span>
				<Link className="footer-admin-link" to="/auth/login">Admin portal</Link>
				<span>© {new Date().getFullYear()} Vikash Diagnostics</span>
			</div>
		</footer>
		</div>
	);
};

export default Home;
