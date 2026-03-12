export default function Footer() {
  return (
    <footer className="bg-dark text-light pt-5 pb-3">
      <div className="container">

        <div className="row">

          {/* University Info */}
          <div className="col-lg-4 col-md-6 mb-4">
            <h5 className="fw-bold">ABC UNIVERSITY</h5>
            <p className="small">
              ABC University ERP System simplifies admissions, academics,
              examinations, and administration with a modern digital platform.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6 col-6 mb-4">
            <h6 className="fw-bold">Quick Links</h6>
            <ul className="list-unstyled">
              <li className="mb-2">Home</li>
              <li className="mb-2">Admissions</li>
              <li className="mb-2">Academics</li>
              <li className="mb-2">Examinations</li>
            </ul>
          </div>

          {/* ERP Modules */}
          <div className="col-lg-3 col-md-6 col-6 mb-4">
            <h6 className="fw-bold">ERP Modules</h6>
            <ul className="list-unstyled">
              <li className="mb-2">Student Information</li>
              <li className="mb-2">Fees Management</li>
              <li className="mb-2">Results</li>
              <li className="mb-2">Reports</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-lg-3 col-md-6 mb-4">
            <h6 className="fw-bold">Contact</h6>
            <p className="mb-1">📍 Jamshedpur, Jharkhand</p>
            <p className="mb-1">📞 +91 9876543210</p>
            <p className="mb-1">✉ info@abcuniversity.edu</p>
          </div>

        </div>

        <hr />

        <div className="text-center small">
          © {new Date().getFullYear()} ABC University ERP. All Rights Reserved.
        </div>

      </div>
    </footer>
  );
}