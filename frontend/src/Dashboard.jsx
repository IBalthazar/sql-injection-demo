import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAccounts } from "./api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

function formatMoney(value) {
    return Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function Dashboard() {
    const [accounts, setAccounts] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadAccounts() {
            try {
                const data = await getAccounts();
                setAccounts(data);
            } catch (err) {
                setError(err.message);
            }
        }

        loadAccounts();
    }, []);

    return (
        <main className="mx-auto max-w-4xl px-4 py-8">
            <h1 className="mb-6 text-2xl font-semibold">My Accounts</h1>
            {error && <p className="mb-4 text-destructive">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
                {accounts.map(account => (
                    <Link key={account.id} to={"/account/" + account.id}>
                        <Card className="transition-colors hover:border-primary">
                            <CardHeader>
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {account.account_type}
                                </CardTitle>
                                <p className="text-2xl font-semibold">{formatMoney(account.balance)}</p>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{account.account_num}</p>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </main>
    );
}
