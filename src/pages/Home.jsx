import { useState } from "react";
import { useNavigate } from "react-router-dom";
import loginBg from "../assets/images/admin-bg.jpeg";
import logo from "../assets/images/logo.jpg";
import NewApplication from "./students/NewApplication";

export default function Home({ theme, setTheme }) {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);

  const handleFeatureClick = (title) => {
    if (title === "Admission Form") {
      setShowForm(true);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <>
      {/* ================= MAIN HOME PAGE ================= */}
      <div
        className="container-fluid p-0"
        style={{
          minHeight: "100vh",
          backgroundImage: `url(${loginBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "relative",
          transition: "all 0.3s",
        }}
      >
        {/* Overlay */}
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ backgroundColor: theme === "dark" ? "rgba(5,20,35,0.85)" : "rgba(255,255,255,0.2)" }}
        />

        {/* Navbar */}
        <nav
          className={`navbar navbar-expand-lg navbar-${theme === "dark" ? "dark" : "light"} position-relative`}
          style={{
            zIndex: 3,
            background: theme === "dark" ? "rgba(10,25,45,0.55)" : "rgba(255,255,255,0.6)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            borderBottom: theme === "dark" ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)",
          }}
        >
          <div className="container-fluid px-4 py-3 d-flex justify-content-between align-items-center">
            {/* Logo */}
            <div className="d-flex align-items-center gap-2">
              <img
                src={logo}
                alt="MBM ERP Logo"
                width="70"
                height="70"
                className="rounded-circle p-1"
                style={{
                  backgroundColor: theme === "dark" ? "#fff" : "#041a2b",
                  transition: "all 0.3s",
                }}
              />
              <span className={`fw-bold fs-4 ${theme === "dark" ? "text-white" : "text-dark"}`}>
                MBM UNIVERSITY
              </span>
            </div>

            {/* Right Buttons */}
            <div className="d-flex gap-3 align-items-center">
              <button
                className={`btn ${theme === "dark" ? "btn-outline-light" : "btn-outline-dark"} fw-bold`}
                onClick={() => navigate("/login")}
              >
                Log in
              </button>
              <button
                className="btn px-4 rounded-pill text-white"
                style={{ backgroundColor: "#00a3ff" }}
                onClick={() => navigate("/register")}
              >
                Get started
              </button>
              {/* Theme Toggle */}
              <button
                className={`btn btn-sm ${theme === "dark" ? "btn-light" : "btn-dark"} rounded-circle`}
                onClick={toggleTheme}
                title="Toggle Dark/Light Mode"
              >
                {theme === "dark" ? "🌞" : "🌙"}
              </button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="container position-relative text-white" style={{ zIndex: 2 }}>
          <div className="row min-vh-100 align-items-center">
            {/* LEFT */}
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold">MBM UNIVERSITY</h1>
              <p className="fs-5 text-light mt-3">
                MBM University ERP System simplifies admissions, academics, and administration.
              </p>

              <div className="d-flex gap-3 mt-4">
                <button className="btn btn-danger btn-lg px-4" onClick={() => navigate("/login")}>
                  Get Started
                </button>
                <button className="btn btn-outline-light btn-lg px-4" onClick={() => navigate("/register")}>
                  Apply Now
                </button>
              </div>
            </div>

            {/* RIGHT BOX */}
            <div className="col-lg-6">
              <div
                className="p-5 rounded-4 shadow-lg border border-secondary"
                style={{
                  backgroundColor: theme === "dark" ? "#041a2b" : "#f8f9fa",
                  minHeight: "420px",
                  transition: "all 0.3s",
                }}
              >
                <div className="d-flex justify-content-between mb-4 border-bottom pb-2">
                  <span className={`badge ${theme === "dark" ? "bg-primary" : "bg-info"} fs-6`}>
                    ERP MODULES
                  </span>
                  <span className={`small ${theme === "dark" ? "text-secondary" : "text-dark"}`}>
                    Click to Preview
                  </span>
                </div>

                <ul className="list-unstyled mt-4">
                  {[
                    "Admission Form",
                    "Student Information System",
                    "Examination & Results",
                    "Fees & Accounts",
                    "Reports & Analytics",
                  ].map((item, index) => (
                    <li
                      key={index}
                      className="mb-3 p-3 rounded"
                      style={{
                        background: theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
                        cursor: "pointer",
                        transition: "all 0.3s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = theme === "dark" ? "rgba(0,123,255,0.2)" : "rgba(0,123,255,0.1)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)")
                      }
                      onClick={() => handleFeatureClick(item)}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= POPUP MODAL ================= */}
      {showForm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div className="erp-modal">
            {/* Modal Header */}
            <div className="erp-modal-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0 text-white">Admission Form</h5>

              <button className="btn btn-sm btn-danger" onClick={() => setShowForm(false)}>
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="erp-modal-body">
              <NewApplication />
            </div>
          </div>
        </div>
      )}
    </>
  );
}