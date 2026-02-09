import React from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./createquestion.css" ;

const ReportsDashboard = () => {
  const navigate = useNavigate();

  const cards = [
    {
      title: "Registration Reports",
      desc: "Course, branch, fee & approval reports",
      route: "/admin/RegistrationReports",
      icon: "🧾",
    },
    {
      title: "Centre-wise Reports",
      desc: "Centre allocation & seating analysis",
      route: "/admin/CentreReports",
      icon: "🏫",
    },
    {
      title: "Admit Card & Attendance",
      desc: "Admit card issue & attendance tracking",
      route: "/admin/reports/admit-attendance",
      icon: "🎫",
    },
    {
      title: "Compliance & Logs",
      desc: "System audit & admin activity logs",
      route: "/admin/reports/audit-logs",
      icon: "🔐",
    },
  ];

  return (
    <div className="container mt-4">
      {/* HEADER */}
      <div className="card shadow mb-4">
        <div
          className="card-body text-white rounded"
          style={{ background: "linear-gradient(90deg,#1e6cff,#0d47a1)" }}
        >
          <h3 className="mb-1">📊 Reports </h3>
          <p className="mb-0 text-light">
            Registration, Centre, Attendance & Compliance Reports
          </p>
        </div>
      </div>

      {/* CARDS */}
      <div className="row">
        {cards.map((c, i) => (
          <div className="col-md-6 col-lg-3 mb-4" key={i}>
            <div
              className="card h-100 shadow-sm report-card"
              style={{ cursor: "pointer" }}
              onClick={() => navigate(c.route)}
            >
              <div className="card-body text-center">
                <div style={{ fontSize: "40px" }}>{c.icon}</div>
                <h5 className="mt-3">{c.title}</h5>
                <p className="text-muted small">{c.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsDashboard;
