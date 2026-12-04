import { useState, useEffect } from "react";
import { getAccounts, transferInternal, transferExternal } from "./api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export default function Transfer() {
    const [accounts, setAccounts] = useState([]);
    const [mode, setMode] = useState("internal");
    const [fromAccountId, setFromAccountId] = useState("");
    const [toAccountId, setToAccountId] = useState("");
    const [recipientAccountNumber, setRecipientAccountNumber] = useState("");
    const [amount, setAmount] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function loadAccounts() {
            try {
                const data = await getAccounts();
                setAccounts(data);
            } catch (err) {
                setMessage(err.message);
            }
        }

        loadAccounts();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        try {
            let result;

            if (mode === "internal") {
                result = await transferInternal(Number(fromAccountId), Number(toAccountId), amount);
            } else {
                result = await transferExternal(Number(fromAccountId), recipientAccountNumber, amount);
            }

            setMessage(result.message);
        } catch (err) {
            setMessage(err.message);
        }
    }

    return (
        <main className="mx-auto max-w-md px-4 py-8">
            <Card>
                <CardHeader>
                    <CardTitle>Transfer</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="mb-4 grid grid-cols-2 gap-2">
                        <Button
                            type="button"
                            variant={mode === "internal" ? "default" : "outline"}
                            onClick={() => setMode("internal")}
                        >
                            Internal
                        </Button>
                        <Button
                            type="button"
                            variant={mode === "external" ? "default" : "outline"}
                            onClick={() => setMode("external")}
                        >
                            External
                        </Button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label>From account</Label>
                            <Select value={fromAccountId} onValueChange={setFromAccountId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select account" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts.map(account => (
                                        <SelectItem key={account.id} value={String(account.id)}>
                                            {account.account_type} - {account.account_num}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {mode === "internal" ? (
                            <div className="space-y-2">
                                <Label>To account</Label>
                                <Select value={toAccountId} onValueChange={setToAccountId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select account" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map(account => (
                                            <SelectItem key={account.id} value={String(account.id)}>
                                                {account.account_type} - {account.account_num}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Label htmlFor="recipient">Recipient account number</Label>
                                <Input
                                    id="recipient"
                                    value={recipientAccountNumber}
                                    onChange={e => setRecipientAccountNumber(e.target.value)}
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount</Label>
                            <Input
                                id="amount"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="0.00"
                            />
                        </div>
                        <Button type="submit" className="w-full">
                            Send
                        </Button>
                    </form>
                    {message && <p className="mt-4 text-sm text-muted-foreground">{message}</p>}
                </CardContent>
            </Card>
        </main>
    );
}
