import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/images/logo.png";
import NewApplication from "./students/NewApplication";
import Footer from "../components/Footer";

export default function Home() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);

  const handleFeatureClick = (title) => {
    if (title === "Admission Form") {
      setShowForm(true);
    }
  };

  return (
    <>
      {/* HERO SECTION */}

      <div
        className="container-fluid p-0"
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg,#0f172a,#1e293b,#020617)",
        }}
      >

        {/* NAVBAR */}

        <nav
          className="navbar navbar-expand-lg navbar-dark py-3"
          style={{
            borderBottom: "1px solid rgba(255,255,255,0.25)",
            boxShadow: "0 2px 10px rgba(255,255,255,0.08)",
          }}
        >
          <div className="container">

            <a className="navbar-brand d-flex align-items-center gap-2">

              <img
                src={logo}
                alt="logo"
                style={{
                  width: "50px",
                  height: "50px",
                  borderRadius: "50%",
                }}
              />

              <span className="fw-bold text-white">
                ABC UNIVERSITY
              </span>

            </a>

            <button
              className="navbar-toggler"
              data-bs-toggle="collapse"
              data-bs-target="#navbar"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div
              className="collapse navbar-collapse justify-content-end"
              id="navbar"
            >

              <div className="d-flex gap-3">

                <button
                  className="btn btn-outline-light"
                  onClick={() => navigate("/login")}
                >
                  Sign In
                </button>

                <button
                  className="btn text-white"
                  style={{
                    background:
                      "linear-gradient(45deg,#4f46e5,#3b82f6)",
                  }}
                  onClick={() => navigate("/register")}
                >
                  Sign Up
                </button>

              </div>

            </div>

          </div>
        </nav>


        {/* HERO CONTENT */}

        <div className="container py-5">

          <div className="row align-items-center gy-5">

            {/* LEFT CONTENT */}

            <div className="col-lg-6 text-white heroText">

              <span
                className="px-3 py-2 rounded-pill small"
                style={{
                  background: "rgba(255,255,255,0.1)",
                }}
              >
                University ERP Platform
              </span>

              <h1 className="fw-bold display-4 mt-4 heroHeading">

                Digital Solutions for
                <br />
                Your University

              </h1>

              <p className="text-light mt-3">

                ABC University ERP simplifies admissions,
                academics, examinations and administration
                with a single integrated digital platform.

              </p>

              <div className="d-flex gap-3 mt-4">

                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => navigate("/login")}
                >
                  Get Started →
                </button>

                <button
                  className="btn btn-outline-light btn-lg"
                  onClick={() => navigate("/register")}
                >
                  Apply Now
                </button>

              </div>

            </div>


            {/* ERP MODULE CARD */}

            <div className="col-lg-6 heroCard">

              <div
                className="p-4 rounded-4 shadow-lg"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >

                <div className="d-flex justify-content-between mb-3 border-bottom border-secondary pb-2">

                  <h5 className="text-white mb-0">
                    ERP Modules
                  </h5>

                  <small className="text-secondary">
                    Click to Preview
                  </small>

                </div>

                {[
                  "Admission Form",
                  "Student Information System",
                  "Examination & Results",
                  "Fees & Accounts",
                  "Reports & Analytics",
                ].map((item, index) => (

                  <div
                    key={index}
                    className="p-3 mb-3 rounded moduleCard"
                    style={{
                      background: "rgba(201, 190, 190, 0.07)",
                      cursor: "pointer",
                      color:"white",
                    }}
                    onClick={() => handleFeatureClick(item)}
                  >

                    {item}

                  </div>

                ))}

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ADMISSION MODAL */}

      {showForm && (

        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >

          <div
            style={{
              width: "100%",
              maxWidth: "900px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#0f172a",
              borderRadius: "12px",
            }}
          >

            <div className="d-flex justify-content-between p-3 border-bottom border-secondary">

              <h5 className="text-white mb-0">
                Admission Form
              </h5>

              <button
                className="btn btn-danger btn-sm"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>

            </div>

            <div className="p-3">
              <NewApplication />
            </div>

          </div>

        </div>

      )}

      <Footer />

    </>
  );
}