const express = require('express');
const { checkAuth } = require('../middleware/auth');

const router = express.Router();

// Home page
router.get('/', checkAuth, (req, res) => {
  if (req.isAuthenticated) {
    res.render('main', { 
      title: 'My Blog Posts - Home',
      user: req.user,
      isAuthenticated: true
    });
  } else {
    res.redirect('/login');
  }
});

// Login page
router.get('/login', checkAuth, (req, res) => {
  if (req.isAuthenticated) {
    res.redirect('/');
  } else {
    res.render('login', { 
      title: 'Login - My Blog Posts',
      error: req.query.error || null,
      message: req.query.message || null
    });
  }
});

// Register page
router.get('/register', checkAuth, (req, res) => {
  if (req.isAuthenticated) {
    res.redirect('/');
  } else {
    res.render('register', { 
      title: 'Register - My Blog Posts',
      error: req.query.error || null
    });
  }
});

// Handle login form submission
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const response = await fetch(`${req.protocol}://${req.get('host')}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Set authentication cookie
      res.cookie('authentication_token', data.data.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
      });
      res.redirect('/');
    } else {
      res.redirect(`/login?error=${encodeURIComponent(data.message)}`);
    }
  } catch (error) {
    console.error('Login form error:', error);
    res.redirect('/login?error=An error occurred during login');
  }
});

// Handle register form submission
router.post('/register', async (req, res) => {
  const { email, password, displayName, confirmPassword } = req.body;
  
  if (password !== confirmPassword) {
    return res.redirect('/register?error=Passwords do not match');
  }
  
  try {
    const response = await fetch(`${req.protocol}://${req.get('host')}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password, displayName })
    });
    
    const data = await response.json();
    
    if (data.success) {
      res.redirect('/login?message=Registration successful! Please login.');
    } else {
      res.redirect(`/register?error=${encodeURIComponent(data.message)}`);
    }
  } catch (error) {
    console.error('Register form error:', error);
    res.redirect('/register?error=An error occurred during registration');
  }
});

// Handle logout
router.post('/logout', (req, res) => {
  res.clearCookie('authentication_token');
  res.redirect('/login');
});

module.exports = router;