import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import AccountDetail from "./AccountDetail.jsx";
import Transfer from "./Transfer.jsx";
import TransactionSearch from "./TransactionSearch.jsx";
import ProtectedRoutes from "./ProtectedRoute.jsx";

const router = createBrowserRouter([
    {
        element: <ProtectedRoutes />,
        children: [
            { path: "/", element: <Dashboard /> },
            { path: "/account/:id", element: <AccountDetail /> },
            { path: "/transfer", element: <Transfer /> },
            { path: "/search", element: <TransactionSearch /> },
        ],
    },
    { path: "/login", element: <Login /> },
]);

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);
