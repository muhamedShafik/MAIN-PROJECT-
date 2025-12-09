const express = require('express');
const router = express.Router();

router.get('/dashboard', (req, res) => {
  res.send('Sales dashboard route working');
});

module.exports = router;
