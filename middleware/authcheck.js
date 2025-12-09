// const jwt = require("jsonwebtoken")
// const authMiddleware = (req,res,next)=>{
//    try {
//      const {token,role} = req.session.token;
//     if(!req.session){
//         res.status(401).redirect("/auth/login")
//     }
//     else{
//         jwt.verify(token,process.env.JWT_SECRET)
//         req.user =decoded
//         next()
//     }
//    } catch (error) {
//     console.log(error)
//     res.status(401).redirect("/auth/login")
//    }
   

// }


// module.exports = authMiddleware
const jwt = require("jsonwebtoken");
const RefreshToken = require("../models/refreshToken");
const User = require("../models/user");

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

const authMiddleware = async (req, res, next) => {
  try {
    if (!req.session || !req.session.token) {
      return res.redirect("/auth/login");
    }

    const token = req.session.token;

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = decoded;

      next();
    } catch (tokenErr) {
      if (tokenErr.name === 'TokenExpiredError' || tokenErr.name === 'JsonWebTokenError') {
        const refreshToken = req.session.refreshToken;

        if (!refreshToken) {
          req.session.destroy(() => {
            return res.redirect("/auth/login");
          });
          return;
        }

        try {
          const refreshDecoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

          const storedToken = await RefreshToken.findOne({ token: refreshToken });
          if (!storedToken || new Date() > storedToken.expiresAt) {
            if (storedToken) {
              await RefreshToken.deleteOne({ token: refreshToken });
            }
            req.session.destroy(() => {
              return res.redirect("/auth/login");
            });
            return;
          }

          const user = await User.findById(refreshDecoded.id);
          if (!user) {
            req.session.destroy(() => {
              return res.redirect("/auth/login");
            });
            return;
          }

          const newAccessToken = jwt.sign(
            { id: user._id, role: user.role, phone: user.phone },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
          );

          req.session.token = newAccessToken;
          req.user = { id: user._id, role: user.role, phone: user.phone };

          next();
        } catch (refreshErr) {
          console.log("Refresh token error:", refreshErr.message);
          req.session.destroy(() => {
            return res.redirect("/auth/login");
          });
        }
      } else {
        throw tokenErr;
      }
    }

  } catch (err) {
    console.log("Auth middleware error:", err.message);
    req.session.destroy(() => {
      return res.redirect("/auth/login");
    });
  }
};

module.exports = authMiddleware;

