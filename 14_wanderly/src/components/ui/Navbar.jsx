import { useContext } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { NavLink } from "react-router-dom";
import { authContext } from "../../context/AuthContext";
import { Button } from "react-bootstrap";
import { signOut } from "firebase/auth";
import { firebaseAuth } from "../../fireBase/fireBase";

function NavbarComponents() {
  const { user } = useContext(authContext);


  console.log("user nav", user)

  const handleLogOut = async () => {
    await signOut(firebaseAuth);
  };

  return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        <Navbar.Brand href="#home">Wanderly</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} to="/">
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/trips">
              Trips
            </Nav.Link>
            {user ? (
              <Button onClick={handleLogOut}>logout</Button>
            ) : (
              <Nav.Link as={NavLink} to="/auth">
                login
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarComponents;
