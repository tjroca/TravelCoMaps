const express = require("express");
const schedule = require("node-schedule");
const travelCo = require("./travelCo.js");

const app = express();

// Run on first time startup
// travelCo().catch(err => console.error('travelCo startup error:', err));

// Run at 00:00 every day
let j = schedule.scheduleJob('0 0 0 * * *', async () => {
    await travelCo();
});


app.use((req, res, next) => {
    res.setHeader("Content-Security-Policy", "frame-ancestors 'self' https://notion.so https://www.notion.so https://app.notion.com");
    next();
});

app.use(express.static("public"));

app.set("view engine", "ejs");
app.set("views", "./views");

app.get("/", (req, res) => {
    res.render("index", {

    });
});

app.listen(3001, '0.0.0.0');
