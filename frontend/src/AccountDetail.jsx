import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getAccount, getTransactions } from "./api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function formatMoney(value) {
    return Number(value).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function formatDate(value) {
    return new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function AccountDetail() {
    const { id } = useParams();
    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadAccount() {
            try {
                const accountData = await getAccount(id);
                setAccount(accountData);

                const transactionData = await getTransactions(id);
                setTransactions(transactionData);
            } catch (err) {
                setError(err.message);
            }
        }

        loadAccount();
    }, [id]);

    return (
        <main className="mx-auto max-w-4xl px-4 py-8">
            <Button asChild variant="ghost" size="sm" className="mb-4">
                <Link to="/">Back</Link>
            </Button>
            {error && <p className="mb-4 text-destructive">{error}</p>}
            {account && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            {account.account_type}
                        </CardTitle>
                        <p className="text-3xl font-semibold">{formatMoney(account.balance)}</p>
                        <p className="text-sm text-muted-foreground">{account.account_num}</p>
                    </CardHeader>
                </Card>
            )}
            <h2 className="mb-3 text-lg font-semibold">Transactions</h2>
            <Card>
                <CardContent className="divide-y divide-border p-0">
                    {transactions.length === 0 && (
                        <p className="p-4 text-sm text-muted-foreground">No transactions.</p>
                    )}
                    {transactions.map(transaction => (
                        <div
                            key={transaction.transaction_id}
                            className="flex items-center justify-between p-4"
                        >
                            <div>
                                <p className="font-medium">{transaction.transaction_type}</p>
                                <p className="text-sm text-muted-foreground">
                                    {formatDate(transaction.transaction_date)}
                                </p>
                            </div>
                            <p className="font-medium">{formatMoney(transaction.amount)}</p>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </main>
    );
}
