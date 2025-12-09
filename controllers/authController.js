// controllers/authController.js
require('dotenv').config();
const jwt = require('jsonwebtoken');
const User = require("../models/user");
const RefreshToken = require("../models/refreshToken");
const generateOtp = require('../services/otpServices');
const twilio = require("twilio")

const ADMIN_PHONE = process.env.ADMIN_PHONE;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;


const resendOtp = async (req, res) => {
  console.log("resend otp");
  try {
    const userId = req.session.loginUserId;
    if (!userId) {
      return res.redirect('/auth/login');
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).send('User not found');
    }

    if (user.role !== 'admin') {
      return res.status(401).send('This phone is not allowed for admin login');
    }

    const { otp, expires } = generateOtp();
    console.log('New OTP:', otp);

    req.session.otp = otp;
    req.session.otpExpires = expires;

    const account_sid = process.env.TWILIO_ACCOUNT_SID;
    const auth_token = process.env.TWILIO_AUTH_TOKEN;
    const client = twilio(account_sid, auth_token);

    const toNumber = user.phone.startsWith('+') ? user.phone : `+91${user.phone}`;

    const message = await client.messages.create({
      body: otp,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: toNumber
    });

    console.log('Resent OTP SMS ID:', message.sid);

    res.redirect('/auth/verify-otp');
  } catch (error) {
    console.error('resendOtp error:', error);
    res.status(500).send('Error resending OTP');
  }
};

// const postSendOtp = async (req, res) => {
//     try {
//         const { phone } = req.body;


//         // 1) Find user by phone
//         const user = await User.findOne({ phone: phone });
        
//         if (!user) {
//             return res.status(404).send('User not found');
//         }

//         // 1b) If role is admin, phone must match ADMIN_PHONE from env
        

//         // 2) Generate OTP
//         const { otp, expires } = generateOtp();
//         console.log(otp)

//         // 3) Save to session
//         req.session.loginUserId = user._id.toString();
//         req.session.otp = otp;
//         req.session.otpExpires = expires;
//         const hello = req.session
//         console.log(hello)
        

//         // 4) Send OTP (for now log to console)
//         console.log(`OTP for ${user.role} (${user.phone}):`, otp);
//         const account_sid = process.env.TWILIO_ACCOUNT_SID
//         const auth_token = process.env.TWILIO_AUTH_TOKEN
//         const client = twilio(account_sid, auth_token)
//         async function createMessage() {
//             const message = await client.messages.create({
//                 body: otp,
//                 from: process.env.TWILIO_PHONE_NUMBER,
//                 to: `+91${phone}`,
//             });


//             console.log(message.body);
//         }
//         createMessage()


//         res.redirect("/auth/verify-otp")
//         // Back to login page, front-end shows OTP form
//     } catch (err) {
//         console.error(err);
//         res.status(500).send('Error sending OTP');
//     }
// };
const postSendOtp = async (req, res) => {
    try {
        const { phone } = req.body;

        // 1) Find user by phone
        const user = await User.findOne({ phone: phone });
        console.log(user);
        if (!user) {
            return res.status(404).send('User not found');
        }

        // 2) Generate OTP
        const { otp, expires } = generateOtp();
        console.log("Generated OTP:", otp);

        // 3) Save to session
        req.session.loginUserId = user._id.toString();
        req.session.otp = otp;
        req.session.otpExpires = expires;

        console.log("Session Data:", req.session);

        // 4) TEMPORARY DEV MODE → ONLY LOG OTP, DO NOT SEND SMS
        console.log(`qw DEV MODE: OTP for ${user.role} (${user.phone}) = ${otp}`);
     
        // 5) Redirect to OTP verification page
        res.redirect("/auth/verify-otp");

    } catch (err) {
        console.error(err);
        res.status(500).send('Error sending OTP');
    }
};


const postVerifyOtp = async (req, res) => {
    try {
          console.log('HIT /auth/verify-otp, body =', req.body);
        const { d1, d2, d3, d4, d5, d6 } = req.body;
        const code = `${d1}${d2}${d3}${d4}${d5}${d6}`;


        if (!req.session.otp || !req.session.loginUserId) {
            return res.status(400).send('OTP not requested or session expired');
        }
        if (Date.now() > req.session.otpExpires) {
            return res.status(400).send('OTP expired');
        }
        if (code !== req.session.otp) {
            return res.status(400).send('Invalid OTP');
        }

        const user = await User.findById(req.session.loginUserId);
        if (!user) return res.status(404).send('User not found');

        const accessToken = jwt.sign(
            { id: user._id, role: user.role, phone: user.phone },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        const refreshToken = jwt.sign(
            { id: user._id, type: 'refresh' },
            JWT_REFRESH_SECRET,
            { expiresIn: '7d' }
        );

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await RefreshToken.create({
            token: refreshToken,
            userId: user._id,
            expiresAt: expiresAt
        });
       


        req.session.token = accessToken;
        req.session.refreshToken = refreshToken;
        req.session.role = user.role;

        // 4) Clear OTP from session
        // delete req.session.otp;
        // delete req.session.otpExpires;
        // delete req.session.loginUserId;

        req.session.save(()=>{
        if (user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        }
        if (user.role === 'salesman') {
            return res.redirect('/sales/dashboard');
        }
        if (user.role === 'shop') {
            return res.redirect('/shop/dashboard');
        }
})
      
    } catch (err) {
        console.error(err);
        res.status(500).send('Error verifying OTP');
    }
};



const refreshToken = async (req, res) => {
    try {
        const { refreshToken: token } = req.body;

        if (!token) {
            return res.status(400).json({ error: 'Refresh token is required' });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, JWT_REFRESH_SECRET);
        } catch (err) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' });
        }

        const storedToken = await RefreshToken.findOne({ token });
        if (!storedToken) {
            return res.status(401).json({ error: 'Refresh token not found' });
        }

        if (new Date() > storedToken.expiresAt) {
            await RefreshToken.deleteOne({ token });
            return res.status(401).json({ error: 'Refresh token expired' });
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const newAccessToken = jwt.sign(
            { id: user._id, role: user.role, phone: user.phone },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        if (req.session) {
            req.session.token = newAccessToken;
        }

        return res.json({
            accessToken: newAccessToken,
            refreshToken: token 
        });

    } catch (err) {
        console.error('Refresh token error:', err);
        return res.status(500).json({ error: 'Error refreshing token' });
    }
};

// Logout - invalidate refresh token
const logout = async (req, res) => {
    try {
        const refreshToken = req.body.refreshToken || req.session?.refreshToken;

        if (refreshToken) {
            // Delete refresh token from database
            await RefreshToken.deleteOne({ token: refreshToken });
        }

        // Destroy session
        req.session.destroy((err) => {
            if (err) {
                console.error('Session destroy error:', err);
                return res.status(500).json({ error: 'Error logging out' });
            }
            res.json({ message: 'Logged out successfully' });
        });
    } catch (err) {
        console.error('Logout error:', err);
        res.status(500).json({ error: 'Error logging out' });
    }
};

module.exports = { postSendOtp, postVerifyOtp, resendOtp, refreshToken, logout }
