const express = require('express');
const router = express.Router();

router.get('/dashboard', (req, res) => {
  res.send('Shop dashboard route working');
});

module.exports = router;


