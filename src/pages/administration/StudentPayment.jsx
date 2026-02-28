import React, { useEffect, useState } from "react";
import { Card, Button, message, Descriptions, Input } from "antd";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";

const StudentPayment = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [txnId, setTxnId] = useState("");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser || !currentUser.email) {
      message.error("Please login again");
      navigate("/student/login");
      return;
    }

    const apps = JSON.parse(localStorage.getItem("applications")) || [];
    const found = apps.find((a) => a.email === currentUser.email);

    if (!found) {
      message.error("Student record not found");
      navigate("/student/login");
      return;
    }

    setStudent(found);
  }, [navigate]);

  const generateRollNo = (app) => {
    const year = new Date().getFullYear().toString().slice(-2);
    const uniCode = "MBM";

    // ✅ Course Code (first 2 letters only, cleaned)
    const courseCode = app.course
      ? app.course.replace(/[^a-zA-Z]/g, "").substring(0, 2).toUpperCase()
      : "CR";

    // ✅ Branch Code (take first letter of first 2 words)
    const branchCode = app.branch
      ? app.branch.trim().includes(" ")
        ? app.branch
          .trim()
          .split(" ")
          .map(word => word[0])
          .join("")
          .substring(0, 2)
          .toUpperCase()
        : app.branch.replace(/[^a-zA-Z]/g, "").substring(0, 2).toUpperCase()
      : "BR";

    const prefix = `${uniCode}${year}${courseCode}${branchCode}`;

    const apps = JSON.parse(localStorage.getItem("applications")) || [];

    // ✅ Get same group students
    const sameGroup = apps.filter(
      (a) => a.rollNo && a.rollNo.startsWith(prefix)
    );

    // ✅ Extract last number safely
    const lastNumber = sameGroup
      .map(a => parseInt(a.rollNo.slice(-4)))
      .sort((a, b) => b - a)[0] || 0;

    const nextNumber = (lastNumber + 1).toString().padStart(4, "0");

    return `${prefix}${nextNumber}`;
  };

  const handlePayment = () => {
    if (!txnId) {
      message.error("Enter Transaction ID");
      return;
    }

    const apps = JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApps = apps.map((a) =>
      a.email === student.email
        ? {
          ...a,
          paymentStatus: "Paid",
          transactionId: txnId,
          rollNo: generateRollNo(a),
          paidAt: new Date().toISOString(), // 🔹 payment time
        }
        : a
    );

    // ✅ Save updated student data
    localStorage.setItem("applications", JSON.stringify(updatedApps));

    // ===============================
    // ✅ SAVE PAYMENT LOG SEPARATELY
    // ===============================
    const paymentLogs = JSON.parse(localStorage.getItem("paymentLogs")) || [];

    const newPayment = {
      email: student.email,
      name: student.fullName,
      course: student.course,
      amount: 25000,
      transactionId: txnId,
      status: "Paid",
      paidAt: new Date().toLocaleString(),
      adminConfirmed: false, // 🔹 admin later confirm karega
    };

    paymentLogs.push(newPayment);
    localStorage.setItem("paymentLogs", JSON.stringify(paymentLogs));

    // 🔹 Update UI
    setStudent(updatedApps.find((a) => a.email === student.email));
    message.success("Payment Successful 🎉 Waiting for admin confirmation");
  };

  const downloadAcknowledgement = () => {
    if (!student) {
      message.error("Student data not available");
      return;
    }

    const doc = new jsPDF("p", "mm", "a4");

    // 🏫 UNIVERSITY HEADER
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("M.B.M. UNIVERSITY", 105, 20, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(
      "Mugneeram Bangur Memorial University\nAir Force Area, Ratanada, Jodhpur - 342011, Rajasthan, India\nPhone: +91-94142-84352 | Email: admissions@mbm.ac.in",
      105,
      28,
      { align: "center" }
    );

    doc.setLineWidth(0.8);
    doc.line(15, 45, 195, 45);

    // 📄 TITLE
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("ADMISSION FEE PAYMENT ACKNOWLEDGEMENT SLIP", 105, 55, {
      align: "center",
    });

    doc.setLineWidth(0.5);
    doc.line(40, 58, 170, 58);

    // 👤 STUDENT DETAILS
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    let y = 70;
    const labelX = 30;
    const valueX = 95;

    doc.text("Student Full Name :", labelX, y);
    doc.text(student.fullName, valueX, y);

    y += 10;
    doc.text("Father’s Name :", labelX, y);
    doc.text(student.fatherName || "—", valueX, y);

    y += 10;
    doc.text("Course :", labelX, y);
    doc.text(student.course, valueX, y);

    y += 10;
    doc.text("Branch :", labelX, y);
    doc.text(student.branch || "—", valueX, y);

    y += 10;
    doc.text("Roll No :", labelX, y);
    doc.text(student.rollNo, valueX, y);

    y += 10;
    doc.text("Session :", labelX, y);
    doc.text(`${student.sessionStart} - ${student.sessionEnd}`, valueX, y);

    // 💰 PAYMENT SECTION
    y += 15;
    doc.setFont("helvetica", "bold");
    doc.text("Payment Details", labelX, y);
    doc.setLineWidth(0.3);
    doc.line(labelX, y + 2, 170, y + 2);

    doc.setFont("helvetica", "normal");
    y += 12;

    doc.text("Transaction ID :", labelX, y);
    doc.text(student.transactionId, valueX, y);

    y += 10;
    doc.text("Amount Paid :", labelX, y);
    doc.text("₹ 25,000 /-", valueX, y);

    y += 10;
    doc.text("Payment Date :", labelX, y);
    doc.text(new Date(student.paidAt).toLocaleString(), valueX, y);

    y += 10;
    doc.text("Status :", labelX, y);
    doc.text("PAID (Pending Admin Confirmation)", valueX, y);

    // 📌 FOOTER NOTE
    y += 20;
    doc.setFontSize(11);
    doc.text(
      "This is a system generated acknowledgement slip.\nFinal admission confirmation will be done by the university administration.",
      105,
      y,
      { align: "center" }
    );

    // ✍️ SIGNATURE LINES
    y += 28;
    doc.line(30, y, 80, y);
    doc.line(120, y, 170, y);

    doc.text("Student Signature", 35, y + 6);
    doc.text("Authorized Signatory", 125, y + 6);

    // 🔖 SAVE PDF
    doc.save(`MBM_UNI_Acknowledgement_${student.rollNo}.pdf`);
  };





  if (!student) return null;

  // 🔹 Case 1: Payment not enabled yet
  if (!student.paymentEnabled) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#0B2231",
          padding: 16,
        }}
      >
        <Card
          style={{
            width: 450,
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
            textAlign: "center",
            background: "#fff",
          }}
        >
          <h2 style={{ color: "#fa8c16" }}>⏳ Payment Not Enabled</h2>
          <p style={{ fontSize: 15, marginTop: 12 }}>
            Dear <b>{student.fullName}</b>,
          </p>
          <p style={{ color: "#555" }}>
            Your admission fee payment is <b>not enabled yet</b> by the admin.
            <br />
            Please wait for admin approval.
          </p>
          <div
            style={{
              marginTop: 16,
              padding: 12,
              background: "#fff7e6",
              borderRadius: 8,
              border: "1px solid #ffd591",
            }}
          >
            <b>Status:</b> Waiting for Admin Approval
          </div>
          <Button
            type="primary"
            ghost
            style={{ marginTop: 20 }}
            onClick={() => navigate("/student/dashboard")}
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  // 🔹 Case 2: Payment done
  // 🔹 Case 2: Payment done
  if (student.paymentStatus === "Paid") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#0B2231",
          padding: 16,
        }}
      >
        <Card
          title="Payment Status"
          style={{
            width: 450,
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          }}
        >
          <h3 style={{ color: "#52c41a" }}>🎉 Payment Successful</h3>

          <p><b>Name:</b> {student.fullName}</p>
          <p><b>Roll No:</b> {student.rollNo}</p>
          <p><b>Transaction ID:</b> {student.transactionId}</p>


          <Button
            type="primary"
            style={{ marginTop: 16, width: "100%" }}
            onClick={downloadAcknowledgement}
          >
            📄 Download Payment Acknowledgement
          </Button>

          <Button
            style={{ marginTop: 10, width: "100%" }}
            onClick={() => navigate("/student/dashboard")}
          >
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }


  // 🔹 Case 3: Payment enabled but not yet paid
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#0B2231",
        padding: 16,
      }}
    >
      <Card
        title="Admission Fee Payment"
        style={{
          width: 450,
          borderRadius: 12,
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
        }}
      >
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Name">{student.fullName}</Descriptions.Item>
          <Descriptions.Item label="Course">{student.course}</Descriptions.Item>
          <Descriptions.Item label="Amount">₹25,000</Descriptions.Item>
        </Descriptions>

        <Input
          placeholder="Enter Transaction ID"
          style={{ marginTop: 16 }}
          value={txnId}
          onChange={(e) => setTxnId(e.target.value)}
        />

        <Button
          type="primary"
          style={{ marginTop: 16, width: "100%" }}
          onClick={handlePayment}
        >
          Pay Now
        </Button>

        <p style={{ marginTop: 12, color: "#faad14", fontSize: 14, textAlign: "center" }}>
          ⚠️ Payment has been enabled by admin. Complete the payment now.
        </p>
      </Card>
    </div>
  );
};

export default StudentPayment;
