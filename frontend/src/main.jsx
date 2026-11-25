import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "@picocss/pico/css/pico.min.css";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";

import App from "./App.jsx";
import Login from "./Login.jsx";
import ProtectedRoutes from "./ProtectedRoute";
// import AccountPage from "./AccountPage.jsx";

const router = createBrowserRouter([
    {
        element: <ProtectedRoutes />,
        children: [
            {
                path: "/",
                element: <App />,
            },
            // {
            //     path: "/accounts",
            //     element: <AccountPage />,
            // },
        ],
    },
    {
        path: "/login",
        element: <Login />,
    },
]);

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);
