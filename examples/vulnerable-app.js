// ⚠️ SAMPLE VULNERABLE CODE — DO NOT USE IN PRODUCTION ⚠️
// This file ships with SecureBot as a fixture for the demo scan.
// Every line below contains an intentional vulnerability. Try the demo
// to see SecureBot find and fix all of them.

const express = require("express");
const crypto = require("crypto");
const { exec } = require("child_process");
const yaml = require("js-yaml");

// CWE-798: Hardcoded API key
const OPENAI_KEY = "sk-proj-aBcD3fGhIjKlMnOpQrStUvWxYz0123456789";

// CWE-798: Hardcoded password
const DB_PASSWORD = "admin12345";

// CWE-89: SQL injection via template literal
app.get("/user/:id", (req, res) => {
  const userId = req.params.id;
  db.query(`SELECT * FROM users WHERE id = ${userId}`, (err, rows) => {
    res.send(rows);
  });
});

// CWE-78: Command injection
app.post("/ping", (req, res) => {
  exec(`ping -c 1 ${req.body.host}`, (e, out) => res.send(out));
});

// CWE-94: Code injection via eval
app.post("/calc", (req, res) => {
  const result = eval(req.body.expression);
  res.send({ result });
});

// CWE-338: Math.random for security tokens
function generateSessionToken() {
  return Math.random().toString(36).substring(2);
}

// CWE-327: MD5 for password hashing
function hashPassword(pw) {
  return crypto.createHash("md5").update(pw).digest("hex");
}

// CWE-79: DOM XSS
document.getElementById("output").innerHTML = req.query.message;

// CWE-502: Unsafe yaml.load
const config = yaml.load(req.body.config);

// CWE-352: CSRF disabled
app.use(csrf({ csrf: false }));
