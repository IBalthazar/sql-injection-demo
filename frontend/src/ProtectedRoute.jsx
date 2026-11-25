
import { Outlet, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function ProtectedRoutes() {
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    useEffect(() => {
        async function checkSession() {
            try {
                const response = await fetch("/api/session", {
                    credentials: "same-origin"
                });

                const data = await response.json();

                setIsAuthenticated(
                    response.ok && data.isAuthenticated === true
                );

            } catch (error) {
                console.error("Session check failed:", error);
                setIsAuthenticated(false);
            }
        }

        checkSession();
    }, []);

    if (isAuthenticated === null) {
        return <p>Loading...</p>;
    }

    return isAuthenticated
        ? <Outlet />
        : <Navigate to="/login" replace />;
}
