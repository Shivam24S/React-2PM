import React from 'react'
import { trips } from '../../data/trip'
import { useParams } from 'react-router-dom'
import { Container, Row, Col, FloatingLabel, Form, Image, Card, Badge, Button } from 'react-bootstrap'
  ;

const Booking = () => {

  const { id } = useParams()
  const trip = trips.find((t) => t.id === Number(id))

  return (
    <>
      <Container>
        <Row className='mt-5'>
          <Col lg={6}>
            <Card className='shadow rounded-5'>
              <Image style={{ objectFit: "cover", height: "500px", width: "100%" }} src={trip.image} className='rounded-5' alt={trip.name} /></Card>
            <h1 className='text-center mt-3'>{trip.name}</h1>
            <h4 className='text-center text-secondary'>{trip.destination}</h4>

            <div className="d-flex gap-2 justify-content-center mt-3">

              <Badge bg="secondary">{trip.duration}</Badge>
              <Badge bg="success">{trip.rating}</Badge>
              <Badge bg="warning">{trip.difficulty}</Badge>
            </div>
            <h3 className='text-center mt-3'>₹ {trip.price} </h3>

          </Col>
          <Col lg={6}>
            <Card className='p-3'>
              <Row>
                <Col lg={6}>
                  <FloatingLabel controlId="floatingName" label="Name">
                    <Form.Control type="text" placeholder="Name" />
                  </FloatingLabel>
                </Col>
                <Col lg={6}>
                  <FloatingLabel
                    controlId="floatingInput"
                    label="Email address"
                    className="mb-3"
                  >
                    <Form.Control type="email" placeholder="name@example.com" />
                  </FloatingLabel>
                </Col>

                <Col lg={6}>
                  <FloatingLabel className="mb-3"
                    controlId="floatingNumber of Person" label="Number of Person">
                    <Form.Control type="number" placeholder="Number of Person" />
                  </FloatingLabel>
                </Col>
                <Col lg={6}>
                  <FloatingLabel className="mb-3"
                    controlId="floatingNumber" label="Mo.Number">
                    <Form.Control type="number" placeholder="Mo.Number" />
                  </FloatingLabel>
                </Col>
                <Col lg={6}>
                  <FloatingLabel className="mb-3"
                    controlId="floatingNumber" label="Booking Date">
                    <Form.Control type="Date" placeholder="Booking Date" />
                  </FloatingLabel>
                </Col>
                <Col lg={6}>
                  <FloatingLabel className="mb-3"
                    controlId="floatingNumber" label=" Grand Total">
                    <Form.Control type="Number" readOnly placeholder="Grand Total" />
                  </FloatingLabel>
                </Col>
                <Col>
                  <FloatingLabel controlId="floatingTextarea2" label="Request">
                    <Form.Control
                      as="textarea"
                      placeholder="Leave a comment here"
                      style={{ height: '100px' }}
                      className="mb-3"
                    />
                  </FloatingLabel>
                </Col>
                <Button>Book</Button>


              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default Booking