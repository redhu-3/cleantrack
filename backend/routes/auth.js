const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");

router.post("/register", register);

router.post("/login/user", (req, res) => {
  req.body.role = "user";
  login(req, res);
});

router.post("/login/admin", (req, res) => {
  req.body.role = "admin";
  login(req, res);
});

module.exports = router;
