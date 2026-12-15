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

const Login = () => {
  const [login, setLogin] = useState(true);
  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const handleChange = (field, e) => {
    setInput((prev) => {
      return {
        ...prev,
        [field]: e.target.value,
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("inputs", input);
  };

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

                <Button variant="outline-info">continue with google</Button>
              </form>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Login;
