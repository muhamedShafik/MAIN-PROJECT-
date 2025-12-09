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

const authMiddleware = (req, res, next) => {
  try {
    // 1) If session missing → redirect to login
    if (!req.session || !req.session.token) {
      return res.redirect("/auth/login");
    }

    const token = req.session.token;

    // 2) Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3) Attach decoded user
    req.user = decoded;

    next();

  } catch (err) {
    console.log("JWT Error:", err.message);

    // Token expired or invalid → destroy session
    req.session.destroy(() => {
      return res.redirect("/auth/login");
    });
  }
};

module.exports = authMiddleware;

