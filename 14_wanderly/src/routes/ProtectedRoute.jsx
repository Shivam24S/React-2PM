import { useContext } from "react";
import { authContext } from "../context/AuthContext";

import { Navigate } from "react-router-dom";
import { Outlet } from "react-router-dom";

const ProtectedRoute = () => {
    const { user, loading } = useContext(authContext);

    console.log("pro user", user);

    if (loading) {
        return <h1 className="text-center fst-italic text-primary m-auto min-vh-100">
            Checking Authentication....
        </h1>;
    }

    if (user === null) {
        return <Navigate to="/auth" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
