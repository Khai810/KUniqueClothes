import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function Footer() {
  return (
    <footer className="mt-auto bg-dark text-white">
      <div className="d-flex flex-column py-4">
        <h5 className="text-center mb-3">Follow us on</h5>
        <div className="d-flex justify-content-center pb-5">
          <a href="!#" className="me-3">
            <FontAwesomeIcon
              icon={["fab", "facebook"]}
              size="2x"
              color="white"
            />
          </a>
          <a href="!#">
            <FontAwesomeIcon
              icon={["fab", "instagram"]}
              size="2x"
              color="white"
            />
          </a>
          <a href="!#" className="ms-3">
            <FontAwesomeIcon
              icon={["fab", "twitter"]}
              size="2x"
              color="white"
            />
          </a>
        </div>
      </div>
      <div className="row justify-content-center mx-5">
        <div className="col-md-3 mx-5">
          <h6 className="font-weight-bold mb-3">Resources</h6>
          <ul className="list-unstyled text-muted">
            <li>
              <a href="#" className="text-muted">
                Find A Store
              </a>
            </li>
            <li>
              <a href="#" className="text-muted">
                Send Us Feedback
              </a>
            </li>
          </ul>
        </div>
        <div className="col-md-3 mx-5">
          <h6 className="font-weight-bold mb-3">Help</h6>
          <ul className="list-unstyled text-muted">
            <li>
              <a href="#" className="text-muted">
                Get Help
              </a>
            </li>
            <li>
              <a href="/orders" className="text-muted">
                Order Status
              </a>
            </li>
            <li>
              <a href="#" className="text-muted">
                Returns
              </a>
            </li>
            <li>
              <a href="#" className="text-muted">
                Payment Options
              </a>
            </li>
            <li>
              <a href="#" className="text-muted">
                Contact Us
              </a>
            </li>
          </ul>
        </div>

        <div className="col-md-4 ">
          <h6 className="font-weight-bold mb-3">Company</h6>
          <ul className="list-unstyled text-muted">
            <li>
              <a href="/about" className="text-muted">
                About AaKk
              </a>
            </li>
            <li>
              <a href="#" className="text-muted">
                News
              </a>
            </li>
            <li>
              <a href="#" className="text-muted">
                Report a Concern
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
