const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: "dep38dikm",
  api_key: "515166283472472",
  api_secret: "3Y6Zjf2gXogPEjKQejUD69koLvA",
});

module.exports = cloudinary;