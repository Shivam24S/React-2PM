import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from "firebase/auth";
import { useState } from "react";
import { firebaseAuth } from "../config/firebase";

const Auth = () => {
    const [isLogin, setLogin] = useState(true);

    const [auth, SetAuth] = useState({
        Email: "",
        Password: "",
    });

    const [user, setUser] = useState("");

    const handleChange = (field, e) => {
        SetAuth((prev) => {
            return {
                ...prev,
                [field]: e.target.value,
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isLogin) {
            const result = await signInWithEmailAndPassword(
                firebaseAuth,
                auth.Email,
                auth.Password,
            );

            console.log(" login result", result);

            setUser(result.user.email);
        } else {
            const result = await createUserWithEmailAndPassword(
                firebaseAuth,
                auth.Email,
                auth.Password,
            );

            console.log(" sign up result", result);

            setUser(result.user.email);
        }
    };
    return (
        <>
            <h1>{isLogin ? "login" : "sign up"}</h1>
            <form onSubmit={handleSubmit}>
                <label htmlFor="Email">Email</label>
                <input
                    type="text"
                    value={auth.Email}
                    onChange={(e) => handleChange("Email", e)}
                    placeholder="Enter your email"
                />
                <br />
                <label htmlFor="Password">Password</label>
                <input
                    type="password"
                    value={auth.Password}
                    onChange={(e) => handleChange("Password", e)}
                    placeholder="Enter your Password"
                />
                <br />
                <br />
                <button type="submit">{isLogin ? "login" : "sign up"}</button>
                <br />

                <br />
                <button>Continue with Google</button>
                <br />
                <br />
                <button onClick={() => setLogin(!isLogin)}>
                    {isLogin ? "new user sign up ? " : "already user ? login"}
                </button>

                <h1>{user}</h1>
            </form>
        </>
    );
};

export default Auth;
