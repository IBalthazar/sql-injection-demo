import { useState } from "react";
import { searchTransactions } from "./api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function TransactionSearch() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        try {
            const data = await searchTransactions(query);
            setResults(data);
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <main className="mx-auto max-w-4xl px-4 py-8">
            <h1 className="mb-4 text-2xl font-semibold">Search Transactions</h1>
            <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
                <Input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search by type"
                />
                <Button type="submit">Search</Button>
            </form>
            {error && <p className="mb-4 text-destructive">{error}</p>}
            <Card>
                <CardContent className="p-4">
                    {results.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No results.</p>
                    ) : (
                        <ul className="space-y-2">
                            {results.map((t, i) => (
                                <li
                                    key={i}
                                    className="overflow-x-auto rounded bg-background p-2 font-mono text-xs"
                                >
                                    {JSON.stringify(t)}
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </main>
    );
}
