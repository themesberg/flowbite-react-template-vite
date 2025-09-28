const express = require("express");
const app = express();
const cors = require("cors");

app.use(
  cors(
    
    {
        origin: [
            "http://localhost:8181",
            "http://localhost:3000",
            "http://localhost:5173",
            
        ],
        optionsSuccessStatus: 200,
    }
  ));
app.get("/", (req, res) => {
    res.json({ message: "success" });
});

  
module.exports = app;