import { useParams } from "react-router-dom";
import { trips } from "../../data/trip";

const TripDetails = () => {
  const { id } = useParams();

  const trip = trips.find((t) => t.id === Number(id));

  return (
    <>
      <h1>{trip.name}</h1>

      <img
        src={trip.image}
        alt="trip"
        style={{ height: "450px" }}
        className="rounded-5"
      />
    </>
  );
};

export default TripDetails;
