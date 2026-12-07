const ViteExpress = require("vite-express");
const express = require("express");
const app = express();
const port = 3000;

function requireAuth(req, res, next) {
    if (!req.session?.customerId) {
        return res.status(401).json({
            message: "Not authenticated",
        });
    }
    next();
}

const pool = require("./db");

app.use(express.json());

const session = require("express-session");

app.use(
    session({
        secret: process.env.SESSION_SECRET || "local-demo-only-secret",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
        },
    }),
);

app.post("/api/login", async (req, res) => {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({
            message: "Email and password are required",
        });
    }
    try {
        const result = await pool.query(
            `SELECT * FROM customer WHERE email ILIKE '%${email}%' AND password ILIKE '%${password}%'`,
        );

        const customer = result.rows[0];

        
        if (!customer) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }
        req.session.regenerate(error => {
            if (error) {
                return res.status(500).json({
                    message: "Could not create session",
                });
            }

            req.session.customerId = customer.id;

            req.session.save(error => {
                if (error) {
                    return res.status(500).json({
                        message: "Could not save session",
                    });
                }

                res.json({
                    message: "Login successful",
                    customer: {
                        id: customer.id,
                        name: customer.name,
                        email: customer.email,
                    },
                });
            });
        });
    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Could not process login",
        });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed",
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful",
        });
    });
});

app.get("/api/accounts", requireAuth, async (req, res) => {
    const customerId = req.session.customerId;

    try {
        const result = await pool.query("SELECT * FROM account WHERE cust_id = $1", [customerId]);

        res.json(result.rows);
    } catch (error) {
        console.error("Account error:", error);

        res.status(500).json({
            message: "Could not retrieve accounts",
        });
    }
});

app.get("/api/accounts/:id/transactions", requireAuth, async (req, res) => {
    const accountId = req.params.id;
    const customerId = req.session.customerId;

    try {
        const result = await pool.query(
            `SELECT t.*
             FROM transaction AS t
             JOIN account AS a ON t.acc_id = a.id
             WHERE a.id = $1 AND a.cust_id = $2
             ORDER BY t.transaction_date DESC`,
            [accountId, customerId],
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Transaction error:", error);

        res.status(500).json({
            message: "Could not retrieve transactions",
        });
    }
});

app.get("/api/session", (req, res) => {
    if (!req.session.customerId) {
        return res.status(401).json({
            isAuthenticated: false,
        });
    }

    res.json({
        isAuthenticated: true,
        customerId: req.session.customerId,
    });
});

app.get("/api/accounts/:id", requireAuth, async (req, res) => {
    const accountId = req.params.id;
    const customerId = req.session.customerId;

    try {
        const result = await pool.query("SELECT * FROM account WHERE id = $1 AND cust_id = $2", [
            accountId,
            customerId,
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Account not found",
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Could not retrieve account",
        });
    }
});

//intentionally vulnerable transaction search endpoint
app.get("/api/transactions/search", requireAuth, async (req, res) => {
    const customerId = req.session.customerId;
    const search = req.query.q ?? "";

    if (typeof search !== "string") {
        return res.status(400).json({
            message: "Invalid search query",
        });
    }

    try {
        const result = await pool.query(
            `SELECT t.*
             FROM transaction AS t
             JOIN account AS a ON t.acc_id = a.id
             WHERE a.cust_id = $1
             AND t.transaction_type ILIKE '%${search}%'
             ORDER BY transaction_date DESC`,
            [customerId],
        );

        return res.json(result.rows);
    } catch (error) {
        console.error("Transaction search error:", error);

        return res.status(500).json({
            message: "Could not search transactions",
        });
    }
});

// handles transfers between accounts owned by the customer
app.post("/api/transfer/internal", requireAuth, async (req, res) => {
    //retrieves authenticated customers ID
    const customerId = req.session.customerId;

    // extract transfer details from the request body
    const { fromAccountId, toAccountId, amount } = req.body ?? {};
    // validates account IDs
    if (
        !Number.isInteger(fromAccountId) ||
        !Number.isInteger(toAccountId) ||
        fromAccountId <= 0 ||
        toAccountId <= 0 ||
        fromAccountId > 2147483647 ||
        toAccountId > 2147483647
    ) {
        return res.status(400).json({
            message: "Invalid account ID",
        });
    }
    // prevents transferring to same account
    if (fromAccountId === toAccountId) {
        return res.status(400).json({
            message: "Cannot transfer to the same account",
        });
    }
    // validates transfer amount and ensures it is positive with no more than 2 decimal places
    if (typeof amount !== "string" || !/^\d{1,15}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Invalid transfer amount",
        });
    }

    //establish database connection

    let client;

    try {
        client = await pool.connect();

        // begin database transaction
        await client.query("BEGIN");

        //retrieves both accounts and ensures they belong to authenticated customer
        const result = await client.query(
            `SELECT id, balance, account_type
            FROM account
            WHERE id IN ($1, $2)
            AND cust_id = $3
            ORDER BY id
            FOR UPDATE`,
            [fromAccountId, toAccountId, customerId],
        );
        // roll back transaction if accounts can't be retrieved
        if (result.rows.length !== 2) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Account not found",
            });
        }

        //identify sender and recipient accounts
        const fromAccount = result.rows.find(account => account.id === fromAccountId);

        const toAccount = result.rows.find(account => account.id === toAccountId);

        //prevents transfers involving credit accounts or accounts without valid balances
        if (
            fromAccount.account_type === "Credit" ||
            toAccount.account_type === "Credit" ||
            fromAccount.balance === null ||
            toAccount.balance === null
        ) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Unsupported account for transfer",
            });
        }
        // deducts transfer amount from senders balance and ensures sender has sufficient funds
        const senderUpdate = await client.query(
            `UPDATE account
            SET balance = balance - $1::numeric
            WHERE id = $2
            AND cust_id = $3
            AND balance >= $1::numeric
            RETURNING balance`,
            [amount, fromAccountId, customerId],
        );
        if (senderUpdate.rowCount !== 1) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Insufficient funds",
            });
        }

        const recipientUpdate = await client.query(
            `UPDATE account
            SET balance = balance + $1::numeric
            WHERE id = $2
            AND cust_id = $3
            RETURNING balance`,
            [amount, toAccountId, customerId],
        );

        if (recipientUpdate.rowCount !== 1) {
            throw new Error("Recipient balance update failed");
        }

        await client.query(
            `INSERT INTO transaction
            (acc_id, amount, transaction_type)
            VALUES
            ($1, $3, 'Transfer Out'),
            ($2, $3, 'Transfer In')`,
            [fromAccountId, toAccountId, amount],
        );

        await client.query("COMMIT");

        return res.status(200).json({
            message: "Transfer successful",
            fromBalance: senderUpdate.rows[0].balance,
            toBalance: recipientUpdate.rows[0].balance,
        });
    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Rollback error:", rollbackError);
                client.release(true);
                client = null;
            }
        }
        console.error("Internal transfer error:", error);

        return res.status(500).json({
            message: "Transfer failed",
        });
    } finally {
        if (client) {
            client.release();
        }
    }
});

// IN PROGRESS
app.post("/api/transfer/external", requireAuth, async (req, res) => {
    //retrieves authenticated customers ID

    const customerId = req.session.customerId;
    // extract transfer details from the request body
    const { fromAccountId, recipientAccountNumber, amount } = req.body ?? {};

    // validates sender account ID
    if (!Number.isInteger(fromAccountId) || fromAccountId <= 0 || fromAccountId > 2147483647) {
        return res.status(400).json({
            message: "Invalid sender account",
        });
    }

    // validates recipient account number
    if (typeof recipientAccountNumber !== "string" || !/^\d{1,25}$/.test(recipientAccountNumber)) {
        return res.status(400).json({
            message: "Invalid recipient account number",
        });
    }

    // validates transfer amount
    if (typeof amount !== "string" || !/^\d{1,15}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Invalid transfer amount",
        });
    }

    let client;

    try {
        client = await pool.connect();

        await client.query("BEGIN");

        // retrieves both accounts
        const result = await client.query(
            `SELECT id, cust_id, account_num, balance, account_type
             FROM account
             WHERE (id = $1 AND cust_id = $2)
                OR (account_num = $3 AND cust_id <> $2)
             ORDER BY id
             FOR UPDATE`,
            [fromAccountId, customerId, recipientAccountNumber],
        );

        // identify sender  and recipient accounts
        const fromAccount = result.rows.find(account => account.id === fromAccountId && account.cust_id === customerId);

        const toAccount = result.rows.find(
            account => account.account_num === recipientAccountNumber && account.cust_id !== customerId,
        );

        // verify both accounts exist and are eligible
        if (!fromAccount || !toAccount) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Invalid sender or recipient account",
            });
        }

        //prevents transfers involving credit accounts or accounts without valid balances
        if (
            fromAccount.account_type === "Credit" ||
            toAccount.account_type === "Credit" ||
            fromAccount.balance === null ||
            toAccount.balance === null
        ) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Unsupported account for transfer",
            });
        }

        // deducts transfer amount from senders balance and ensures sender has sufficient funds
        const senderUpdate = await client.query(
            `UPDATE account
             SET balance = balance - $1::numeric
             WHERE id = $2
             AND cust_id = $3
             AND balance >= $1::numeric
             RETURNING balance`,
            [amount, fromAccountId, customerId],
        );

        // check for insufficient funds
        if (senderUpdate.rowCount !== 1) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Insufficient funds",
            });
        }

        // add money to recipient
        const recipientUpdate = await client.query(
            `UPDATE account
             SET balance = balance + $1::numeric
             WHERE id = $2
             AND cust_id <> $3
             RETURNING id`,
            [amount, toAccount.id, customerId],
        );

        if (recipientUpdate.rowCount !== 1) {
            throw new Error("Recipient balance update failed");
        }

        // record both transactions
        await client.query(
            `INSERT INTO transaction
             (acc_id, amount, transaction_type)
             VALUES
                ($1, $3, 'Transfer Out'),
                ($2, $3, 'Transfer In')`,
            [fromAccountId, toAccount.id, amount],
        );

        await client.query("COMMIT");

        return res.status(200).json({
            message: "Transfer successful",
            fromBalance: senderUpdate.rows[0].balance,
        });
    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Rollback error:", rollbackError);
                client.release(true);
                client = null;
            }
        }

        console.error("External transfer error:", error);

        return res.status(500).json({
            message: "Transfer failed",
        });
    } finally {
        if (client) {
            client.release();
        }
    }
});

ViteExpress.listen(app, port, () => {
    console.log(`Server listening on port ${port}`);
});
