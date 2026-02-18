import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ExamFeeCollection = () => {
  const [examForms, setExamForms] = useState([]);
  const [payments, setPayments] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const navigate = useNavigate();


  useEffect(() => {
    setExamForms(JSON.parse(localStorage.getItem("examForms")) || []);
    setPayments(JSON.parse(localStorage.getItem("examFeePayments")) || []);
  }, []);

  /* 🔹 UNIQUE VALUES */
  const courses = [...new Set(examForms.map((s) => s.course))];
  const branches = [
    ...new Set(
      examForms.filter((s) => s.course === course).map((s) => s.branch),
    ),
  ];
  const semesters = [
    ...new Set(
      examForms
        .filter((s) => s.course === course && s.branch === branch)
        .map((s) => s.semester),
    ),
  ];

  /* 🔹 FILTERED STUDENTS */
  const filteredForms = examForms.filter(
    (s) =>
      (!course || s.course === course) &&
      (!branch || s.branch === branch) &&
      (!semester || s.semester === semester),
  );

  const pendingStudents = filteredForms.filter(
    (s) => !payments.some((p) => p.appId === s.appId),
  );

  const paidStudents = payments.filter(
    (p) =>
      (!course || p.course === course) &&
      (!branch || p.branch === branch) &&
      (!semester || p.semester === semester),
  );

  const tableStudents = filteredForms.map((s) => {
    const payment = payments.find((p) => p.appId === s.appId);

    return {
      ...s,
      isPaid: Boolean(payment),
    };
  });

  const showData = Boolean(course && branch && semester);

  const addPayment = (student) => {
    const amount = prompt("Enter Exam Fee Amount");
    // const showData = course && branch && semester;

    if (!amount) return;

    const newPayment = {
      appId: student.appId,
      fullName: student.name,
      course: student.course,
      branch: student.branch,
      semester: student.semester,
      amount: Number(amount),
      paymentMode: "UPI",
      transactionId: "TXN" + Date.now(),
      paymentDate: new Date().toISOString().split("T")[0],
      status: "Paid",
    };

    const updated = [...payments, newPayment];
    setPayments(updated);
    localStorage.setItem("examFeePayments", JSON.stringify(updated));
    alert("✅ Exam Fee Added");
  };

  // 🔹 OVERALL DATA (before filter)
  const overallTotalStudents = examForms.length;

  const overallPaidStudents = payments.length;

  const overallPendingStudents = examForms.filter(
    (s) => !payments.some((p) => p.appId === s.appId),
  ).length;

  const overallTotalAmount = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="container mt-4">
        <div className="card shadow mb-4">
  <div className="card-body bg-dark text-white rounded d-flex justify-content-between align-items-center">
    <div>
      <h3 className="mb-1">💰 Exam Fee Collection</h3>
      <p className="mb-0 text-light">
        {/* Manage centre allocation, seating arrangement and student intimation */}
      </p>
    </div>

    <button
      className="btn btn-outline-light"
      onClick={() => navigate(-1)}
    >
      ⬅ Back
    </button>
  </div>
</div>


      {/* 🔹 FILTER PANEL */}
      <div className="row mb-3">
        <div className="col-md-4">
          <select
            className="form-control"
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setBranch("");
              setSemester("");
            }}
          >
            <option value="">Select Course</option>
            {courses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <select
            className="form-control"
            value={branch}
            onChange={(e) => {
              setBranch(e.target.value);
              setSemester("");
            }}
            disabled={!course}
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <select
            className="form-control"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            disabled={!branch}
          >
            <option value="">Select Semester</option>
            {semesters.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 🔹 SUMMARY */}
      {/* 🔹 SUMMARY */}
      <div className="row mb-3">
        <div className="col-md-3">
          <div className="card p-2 text-center">
            <h6>Total Students</h6>
            <h4>{showData ? filteredForms.length : overallTotalStudents}</h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-2 text-center text-success">
            <h6>Paid</h6>
            <h4>{showData ? paidStudents.length : overallPaidStudents}</h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-2 text-center text-danger">
            <h6>Pending</h6>
            <h4>
              {showData ? pendingStudents.length : overallPendingStudents}
            </h4>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card p-2 text-center text-primary">
            <h6>Total Amount</h6>
            <h4>
              ₹{" "}
              {showData
                ? paidStudents.reduce((s, p) => s + p.amount, 0)
                : overallTotalAmount}
            </h4>
          </div>
        </div>
      </div>

      {/* 🔹 TABLE */}
      {showData && (
        <table className="table table-bordered table-hover">
          <thead className="table-dark">
            <tr>
              <th>App ID</th>
              <th>Name</th>
              <th>Course</th>
              <th>Branch</th>
              <th>Semester</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {tableStudents.map((s) => (
              <tr key={s.appId}>
                <td>{s.appId}</td>
                <td>{s.name}</td>
                <td>{s.course}</td>
                <td>{s.branch}</td>
                <td>{s.semester}</td>
                <td>
                  <span
                    className={`badge ${s.isPaid ? "bg-success" : "bg-danger"}`}
                  >
                    {s.isPaid ? "Paid" : "Pending"}
                  </span>
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-success"
                    disabled={s.isPaid}
                    onClick={() => addPayment(s)}
                  >
                    {s.isPaid ? "Paid" : "Add Fee"}
                  </button>
                </td>
              </tr>
            ))}

            {pendingStudents.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center">
                  ✅ No Pending Students
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ExamFeeCollection;
