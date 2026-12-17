import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  FloatingLabel,
  Form,
  Button,
} from "react-bootstrap";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { firebaseAuth, googleAuthProvider } from "../../fireBase/fireBase";
import { useNavigate } from "react-router-dom";



const Login = () => {
  const navigate = useNavigate();
  const [login, setLogin] = useState(true);
  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const [user, setUser] = useState("");

  const handleChange = (field, e) => {
    setInput((prev) => {
      return {
        ...prev,
        [field]: e.target.value,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (login) {
      const result = await signInWithEmailAndPassword(
        firebaseAuth,
        input.email,
        input.password
      )
      console.log("login", result);
      setUser(result.user.email);
    } else {
      const result = await createUserWithEmailAndPassword(
        firebaseAuth,
        input.email,
        input.password
      )
      console.log("sign up", result);
      setUser(result.user.email);
      navigate("/trips")
    }

    console.log("inputs", input);
  };

  const handleGoogle = async () => {
    const result = await signInWithPopup(
      firebaseAuth,
      googleAuthProvider
    )
    console.log("login google", result);
    setUser(result.user.email);
    navigate("/trips")
  }
  return (
    <>
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Row>
          <Col>
            <Card
              className="text-center rounded-5 shadow"
              style={{ width: "450px" }}
            >
              <form onSubmit={handleSubmit} className="p-3">
                <h1 className="mb-3">{login ? "login" : "sign up"}</h1>

                <FloatingLabel
                  controlId="floatingInput"
                  label="Email address"
                  className="mb-3 "
                >
                  <Form.Control
                    type="email"
                    placeholder="name@example.com"
                    value={input.email}
                    onChange={(e) => handleChange("email", e)}
                  />
                </FloatingLabel>
                <FloatingLabel controlId="floatingPassword" label="Password">
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    value={input.password}
                    onChange={(e) => handleChange("password", e)}
                  />
                </FloatingLabel>

                <br />

                <Button variant="outline-primary" type="submit">
                  {login ? "login in" : "sign up"}
                </Button>
                <br />
                <br />

                <Button
                  variant="outline-success"
                  type="button"
                  onClick={() => setLogin(!login)}
                >
                  {login ? "new user ? sign up" : "already user? Login in"}
                </Button>
                <br />
                <br />

                <Button variant="outline-info" onClick={handleGoogle}>continue with google</Button>
              </form>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Login;
