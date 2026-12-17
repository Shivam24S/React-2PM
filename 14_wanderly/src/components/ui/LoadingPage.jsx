
import {
  Container,
  Row,
  Col,
  Card,
  Spinner,
  ProgressBar
} from "react-bootstrap";

const LoadingPage = () => {
  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
  
    >
      <Container>
        <Row className="justify-content-center">
          <Col xs={11} sm={9} md={7} lg={5}>

            <Card
              className="border-0 shadow-lg rounded-5 text-center p-4 p-md-5"
              style={{
                background: "rgba(255,255,255,0.95)"
              }}
            >
              <Card.Body>

                {/* Loading Icon */}
                <div className="mb-4">
                  <div
                    className="rounded-circle  bg-opacity-10 d-inline-flex align-items-center justify-content-center"
                    style={{
                      width: "100px",
                      height: "100px"
                    }}
                  >
                    <Spinner
                      animation="border"
                      variant="primary"
                      style={{
                        width: "55px",
                        height: "55px",
                        borderWidth: "5px"
                      }}
                    />
                  </div>
                </div>

                {/* Heading */}
                <h2 className="fw-bold text-dark mb-2">
                  Loading...
                </h2>

                <p className="text-secondary mb-4">
                  Please wait while we prepare everything for you.
                </p>

                {/* Progress Bar */}
                <ProgressBar
                  animated
                  striped
                  now={75}
                  variant="primary"
                  className="rounded-pill mb-3"
                  style={{ height: "8px" }}
                />

                <div className="d-flex justify-content-between mb-4">
                  <small className="text-muted">
                    Processing...
                  </small>
                  <small className="fw-bold text-primary">
                    Please wait
                  </small>
                </div>

                {/* Loading Status */}
                <div className="bg-light rounded-4 p-3">
                  <div className="d-flex align-items-center justify-content-center gap-2">
                    <Spinner
                      animation="grow"
                      size="sm"
                      variant="success"
                    />
                    <span className="small text-secondary">
                      Fetching your data...
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <p className="text-muted small mt-4 mb-0">
                  Thank you for your patience!
                </p>

              </Card.Body>
            </Card>

            <p className="text-white-50 text-center small mt-4">
              © 2026 Your Website. All Rights Reserved.
            </p>

          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default LoadingPage;
