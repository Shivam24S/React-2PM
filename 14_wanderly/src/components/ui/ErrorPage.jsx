

import { Container, Row, Col, Button, Card } from "react-bootstrap";
import { Link, useRouteError } from "react-router-dom";

const ErrorPage = () => {
  const error = useRouteError();
  const status = error?.status || 404;

  const is404 = status === 404;

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5"
      style={{
        background: "linear-gradient(135deg, #e0e7ff, #f8fafc, #ede9fe)"
      }}
    >
      <Container>
        <Row className="justify-content-center">
          <Col lg={8} md={10}>
            <Card
              className="border-0 shadow-lg rounded-5 text-center p-4 p-md-5"
              style={{
                background: "rgba(255,255,255,0.9)"
              }}
            >
              <Card.Body>

                {/* Error Icon */}
                <div className="mb-4">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger bg-opacity-10 text-danger"
                    style={{
                      width: "75px",
                      height: "75px",
                      fontSize: "35px"
                    }}
                  >
                    !
                  </span>
                </div>

                {/* Error Number */}
                <h1
                  className="fw-bold mb-0"
                  style={{
                    fontSize: "clamp(100px, 20vw, 180px)",
                    color: "#4f46e5",
                    lineHeight: 1
                  }}
                >
                  {status}
                </h1>

                {/* Heading */}
                <h2 className="fw-bold text-dark mt-4">
                  {is404
                    ? "Oops! Page Not Found"
                    : "Something Went Wrong"}
                </h2>

                {/* Description */}
                <p className="text-secondary mt-3 mb-4 mx-auto"
                   style={{ maxWidth: "450px" }}>
                  {is404
                    ? "The page you are looking for might have been removed, had its name changed, or is temporarily unavailable."
                    : error?.statusText ||
                      error?.message ||
                      "An unexpected error occurred. Please try again later."}
                </p>

                {/* Error Badge */}
                <div className="mb-4">
                  <span className="badge bg-danger-subtle text-danger rounded-pill px-4 py-2">
                    ERROR {status}
                  </span>
                </div>

                {/* Buttons */}
                <div className="d-flex justify-content-center gap-3 flex-wrap">

                  <Button
                    as={Link}
                    to="/"
                    variant="primary"
                    size="lg"
                    className="rounded-pill px-4 shadow"
                  >
                    <span className="me-2">⌂</span>
                    Back To Home
                  </Button>

                  <Button
                    variant="outline-secondary"
                    size="lg"
                    className="rounded-pill px-4"
                    onClick={() => window.history.back()}
                  >
                    ← Go Back
                  </Button>

                </div>

                {/* Footer */}
                <hr className="my-5 opacity-25" />

                <p className="text-muted small mb-0">
                  © 2026 Your Website. All Rights Reserved.
                </p>

              </Card.Body>
            </Card>

            <p className="text-center text-secondary small mt-4">
              Don't worry, let's get you back on track!
            </p>

          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ErrorPage;
