import Carousel from "react-bootstrap/Carousel";
import blood4 from "../assets/blood4.webp";
import blood5 from "../assets/blood5.jpg";
import blood6 from "../assets/blood6.webp";

function Corousel() {
  return (
    <div style={{ backgroundColor: "black", width: "100vw", height: "100vh" }}>
      <Carousel fade>
        <Carousel.Item>
          <img
            src={blood4}
            alt="First slide"
            style={{ width: "100%", height: "100vh", objectFit: "cover" }}
          />
          <Carousel.Caption>
            <h3>Donate Blood, Save Lives</h3>
            <p>Your small effort can make a big difference.</p>
          </Carousel.Caption>
        </Carousel.Item>

        <Carousel.Item>
          <img
            src={blood5}
            alt="Second slide"
            style={{ width: "100%", height: "100vh", objectFit: "cover" }}
          />
          <Carousel.Caption>
            <h3>Every Drop Counts</h3>
            <p>Be a hero for someone in need.</p>
          </Carousel.Caption>
        </Carousel.Item>

        <Carousel.Item>
          <img
            src={blood6}
            alt="Third slide"
            style={{ width: "100%", height: "100vh", objectFit: "cover" }}
          />
          <Carousel.Caption>
            <h3>Join the Blood Donation Drive</h3>
            <p>Together, we can save countless lives.</p>
          </Carousel.Caption>
        </Carousel.Item>
      </Carousel>
    </div>
  );
}

export default Corousel;
