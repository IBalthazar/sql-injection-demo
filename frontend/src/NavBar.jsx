import { Link, useNavigate } from "react-router-dom";
import { logout } from "./api";
import { Button } from "@/components/ui/button";

export default function NavBar() {
    const navigate = useNavigate();
    const name = localStorage.getItem("customerName") || "";

    async function handleLogout() {
        try {
            await logout();
        } catch (err) {
            console.error(err);
        }

        localStorage.removeItem("customerName");
        navigate("/login");
    }

    return (
        <header className="border-b bg-card">
            <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
                <Link to="/" className="text-lg font-semibold text-primary">
                    Bank
                </Link>
                <nav className="flex items-center gap-2">
                    <Button asChild variant="ghost" size="sm">
                        <Link to="/transfer">Transfer</Link>
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                        <Link to="/search">Search</Link>
                    </Button>
                    {name && (
                        <span className="text-sm text-muted-foreground">Logged in as: {name}</span>
                    )}
                    <Button variant="outline" size="sm" onClick={handleLogout}>
                        Log out
                    </Button>
                </nav>
            </div>
        </header>
    );
}
