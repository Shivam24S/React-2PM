import { useContext, useEffect, useState } from "react";
import { trips } from "../../data/trip";
import { useNavigate, useParams } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  FloatingLabel,
  Form,
  Image,
  Card,
  Badge,
  Button,
} from "react-bootstrap";
import { authContext } from "../../context/AuthContext";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../fireBase/fireBase";

const Booking = () => {
  const { user } = useContext(authContext);

  console.log("user id", user.uid)

  const { id } = useParams();
  const trip = trips.find((t) => t.id === Number(id));

  const [booking, setBooking] = useState({
    userId: user.uid,
    name: user.displayName,
    email: user.email,
    members: 1,
    mobile: "",
    date: "",
    total: trip.price,
    description: "",
    tripId: trip.id,
    createdAt: serverTimestamp()
  });


  const navigate = useNavigate()

  useEffect(() => {
    setBooking((prev) => {
      return {
        ...prev,
        total: trip.price * Number(booking.members),
      };
    });
  }, [trip.price, booking.members]);

  const handleChange = (field, e) => {
    setBooking((p) => {
      return {
        ...p,
        [field]: e.target.value,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await addDoc(collection(db, "bookings"), booking);

      alert("trip booked successfully")

      navigate("/trips")


    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <>
      <Container>
        <Row className="mt-5">
          <Col lg={6}>
            <Card className="shadow rounded-5">
              <Image
                style={{ objectFit: "cover", height: "500px", width: "100%" }}
                src={trip.image}
                className="rounded-5"
                alt={trip.name}
              />
            </Card>
            <h1 className="text-center mt-3">{trip.name}</h1>
            <h4 className="text-center text-secondary">{trip.destination}</h4>

            <div className="d-flex gap-2 justify-content-center mt-3">
              <Badge bg="secondary">{trip.duration}</Badge>
              <Badge bg="success">{trip.rating}</Badge>
              <Badge bg="warning">{trip.difficulty}</Badge>
            </div>
            <h3 className="text-center mt-3">₹ {trip.price} </h3>
          </Col>
          <Col lg={6}>
            <Card className="p-3">
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col lg={6}>
                    <FloatingLabel
                      controlId="floatingName"
                      label="Name"
                      className="mb-3"
                    >
                      <Form.Control
                        type="text"
                        placeholder="Name"
                        value={booking.name}
                        onChange={(e) => handleChange("name", e)}
                      />
                    </FloatingLabel>
                  </Col>
                  <Col lg={6}>
                    <FloatingLabel
                      controlId="floatingInput"
                      label="Email address"
                      className="mb-3 "
                    >
                      <Form.Control
                        type="email"
                        placeholder="name@example.com"
                        value={booking.email}
                        onChange={(e) => handleChange("email", e)}
                      />
                    </FloatingLabel>
                  </Col>

                  <Col lg={6}>
                    <FloatingLabel
                      className="mb-3"
                      controlId="floatingNumber of Person"
                      label="Number of Person"
                    >
                      <Form.Control
                        type="number"
                        placeholder="Number of Person"
                        value={booking.members}
                        onChange={(e) => handleChange("members", e)}
                      />
                    </FloatingLabel>
                  </Col>
                  <Col lg={6}>
                    <FloatingLabel
                      className="mb-3"
                      controlId="floatingNumber"
                      label="Mo.Number"
                    >
                      <Form.Control
                        type="number"
                        placeholder="Mo.Number"
                        value={booking.mobile}
                        onChange={(e) => handleChange("mobile", e)}
                      />
                    </FloatingLabel>
                  </Col>
                  <Col lg={6}>
                    <FloatingLabel
                      className="mb-3"
                      controlId="floatingNumber"
                      label="Booking Date"
                    >
                      <Form.Control
                        type="Date"
                        placeholder="Booking Date"
                        value={booking.date}
                        onChange={(e) => handleChange("date", e)}
                      />
                    </FloatingLabel>
                  </Col>
                  <Col lg={6}>
                    <FloatingLabel
                      className="mb-3"
                      controlId="floatingNumber"
                      label=" Grand Total"
                    >
                      <Form.Control
                        type="Number"
                        readOnly
                        placeholder="Grand Total"
                        value={booking.total}
                        onChange={(e) => handleChange("total", e)}
                      />
                    </FloatingLabel>
                  </Col>
                  <Col>
                    <FloatingLabel
                      controlId="floatingTextarea2"
                      label="Request"
                    >
                      <Form.Control
                        as="textarea"
                        placeholder="Leave a comment here"
                        style={{ height: "100px" }}
                        className="mb-3"
                        value={booking.description}
                        onChange={(e) => handleChange("description", e)}
                      />
                    </FloatingLabel>
                  </Col>
                  <Button type="submit">Book</Button>
                </Row>
              </Form>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Booking;
