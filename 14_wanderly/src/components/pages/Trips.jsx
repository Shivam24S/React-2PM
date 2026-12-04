import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { trips } from "../../data/trip";

const Trips = () => {
  return (
    <Container className="mt-2">
      <Row xs={1} sm={2} md={3} lg={4}>
        {trips.map((t) => {
          return (
            <>
              <Col>
                <Card>
                  <Card.Img variant="top" src={t.image} />
                  <Card.Body className="text-center">
                    <Card.Title>{t.name}</Card.Title>
                    <Card.Text>{t.overview}</Card.Text>
                    <Button variant="primary">view details</Button>
                  </Card.Body>
                </Card>
              </Col>
            </>
          );
        })}
      </Row>
    </Container>
  );
};

export default Trips;
