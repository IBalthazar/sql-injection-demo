


const ViteExpress = require("vite-express")
const express = require("express")
const app = express();
const port = 3000;

function requireAuth(req, res, next) {
    if(!req.session?.customerId) {
        return res.status(401).json({
            message: "Not authenticated"
        });
    }
    next();
}

const pool = require("./db");

app.use(express.json());

const session = require("express-session");

app.use(session({
    secret: process.env.SESSION_SECRET || "local-demo-only-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false
    }
}));

app.post("/login", async (req,res) => {

    const { email, password } = req.body ?? {};

    if (typeof email !== "string" ||
        typeof password !== "string") {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }
    try {

    
    const result = await pool.query(
    "SELECT * FROM customer WHERE email = $1",
    [email]
);

    const customer = result.rows[0];

    if (!customer || customer.password !== password) {
    return res.status(401).json({
        message: "Invalid email or password"
    });
}

    req.session.regenerate((error) => {
        if (error) {
            return res.status(500).json({
                message: "Could not create session"
            });
        }

        req.session.customerId = customer.id;

        req.session.save((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Could not save session"
                });
            }

            res.json({
                message: "Login successful",
                customer: {
                    id: customer.id,
                    name: customer.name,
                    email: customer.email
                }
            });
        });
    });
} catch (error) {
    console.error("Login error:", error);

        return res.status(500).json({
            message: "Could not process login"
        });
}
})

app.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful"
        });
    });
});


app.get("/accounts", requireAuth, async (req, res) => {
    const customerId = req.session.customerId;

    

    try {
        const result = await pool.query(
            "SELECT * FROM account WHERE cust_id = $1",
            [customerId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Account error:", error);

        res.status(500).json({
            message: "Could not retrieve accounts"
        });
    }
});


app.get("/accounts/:id/transactions", requireAuth, async (req, res) => {
    const accountId = req.params.id;
    const customerId = req.session.customerId;

    

    try {
        const result = await pool.query(
            `SELECT t.*
             FROM transaction AS t
             JOIN account AS a ON t.acc_id = a.id
             WHERE a.id = $1 AND a.cust_id = $2
             ORDER BY t.transaction_date DESC`,
            [accountId, customerId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Transaction error:", error);

        res.status(500).json({
            message: "Could not retrieve transactions"
        });
    }
});


app.get("/api/session", (req, res) => {
    if (!req.session.customerId) {
        return res.status(401).json({
            isAuthenticated: false
        });
    }

    res.json({
        isAuthenticated: true,
        customerId: req.session.customerId
    });
});

app.get("/accounts/:id", requireAuth, async (req, res) => {
    const accountId = req.params.id;
    const customerId = req.session.customerId;

    try {
        const result = await pool.query(
            "SELECT * FROM account WHERE id = $1 AND cust_id = $2",
            [accountId, customerId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Account not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not retrieve account"
        });
    }
});

// IN PROGRESS
// app.post("/transfer/internal", requireAuth, async(req,res) => {
//     const customerId = req.session.customerId;

//     const {
//         fromAccountId,
//         toAccountId,
//         amount
        
//     } = req.body
// })



ViteExpress.listen(app, port, () => {
    console.log(`Server listening on port ${port}`)
}
)
