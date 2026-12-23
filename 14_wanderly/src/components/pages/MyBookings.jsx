import React, { useContext, useEffect, useState } from "react";

import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { authContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../../fireBase/fireBase";
import { trips } from "../../data/trip";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);



  console.log("bookings Data", bookings);

  const { user } = useContext(authContext);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async function () {
      try {
        const q = query(
          collection(db, "bookings"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc"),
        );

        const querySnapShot = await getDocs(q);

        const bookingsData = querySnapShot.docs.map((doc) => {
          return {
            id: doc.id,
            ...doc.data(),
          };
        });

        setBookings(bookingsData);
      } catch (error) {
        console.log(error);
      }
    };

    fetchBookings();
  }, []);

  return (
    <>
      {bookings.length === 0 ? (
        <Container className="mt-5">
          <Row>
            <Col className="justify-content-center align-items-center min-vh-100">
              <Card className="shadow rounded-5 p-4 justify-content-center align-items-center ">
                <h3 className="text-center">No trips Data found</h3>

                <h5>do you want to book trip ?</h5>

                <Button
                  onClick={() => navigate("/trips")}
                  className="btn mt-3"
                  variant="outline-primary"
                >
                  Explore Trips
                </Button>
              </Card>
            </Col>
          </Row>
        </Container>
      ) : (
        <Container>
          <Row>
            {bookings.map((b) => {
              const bookedTrip = trips.find((t) => t.id === b.tripId);

              return (
                <>
                  <Col key={b.id}>
                    <Card
                      className="shadow-lg rounded-5"
                      style={{ height: "420px" }}
                    >
                      <Card.Img
                        variant="top"
                        src={bookedTrip.image}
                        className="rounded-5"
                        style={{ height: "250px" }}
                      />
                      <Card.Body className="text-center">
                        <Card.Title>{bookedTrip.name}</Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>
                </>
              );
            })}
          </Row>
        </Container>
      )}
    </>
  );
};

export default MyBookings;
