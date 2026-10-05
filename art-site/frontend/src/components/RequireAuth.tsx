import { Navigate, Outlet } from "react-router-dom";
import { ACCESS_TOKEN_KEY } from "../utils/tokenConst";

export default function RequireAuth() {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!accessToken) {
        return <Navigate to="/login" replace />;
    }
    else {
        return <Outlet />;
    }
}