import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ACCESS_TOKEN_KEY } from "../../utils/tokenConst";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ password }),

        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Login failed");
                }
                return res.json();
        })
            .then((data) => {
                localStorage.setItem(ACCESS_TOKEN_KEY, data.access_token);
                navigate("/admin");
        })
            .catch((err) => {
                setError(err.message);
        });
    }
    return (
        <div>
            <h2>Login</h2>
            <form className="form-container" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="password">Password:</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                {error && <p className="error-message">{error}</p>}
                <button className="btn-primary" type="submit">Login</button>
            </form>
        </div>
    );
}
