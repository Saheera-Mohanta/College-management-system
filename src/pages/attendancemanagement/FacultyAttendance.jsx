import React, { useEffect, useState } from "react";
import { Card, Button, Row, Col, message, Tag } from "antd";

/* ================= TIME RULES ================= */
const CHECK_IN_LIMIT = "09:10"; // after this → Late
const CHECK_OUT_TIME = "16:00"; // before this → Half Day

export default function FacultyAttendance() {
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [todayRecord, setTodayRecord] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  /* ================= HELPERS ================= */
  const getCurrentTime24 = () =>
    new Date().toTimeString().slice(0, 5); // HH:mm

  /* ================= LOAD LOGGED-IN FACULTY ================= */
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser || currentUser.role !== "teacher") {
      message.error("Unauthorized access");
      return;
    }

    setSelectedFaculty(currentUser);

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const record = attendance.find(
      (a) => a.email === currentUser.email && a.date === today
    );

    setTodayRecord(record || null);
    if (record?.checkIn && !record?.checkOut) {
      localStorage.setItem("TEACHER_ACTIVE_TODAY", "true");
    }

  }, [today]);

  /* ================= CHECK IN ================= */
  const handleCheckIn = () => {
    if (!selectedFaculty) return;

    if (todayRecord?.checkIn) {
      message.warning("Already checked in");
      return;
    }

    const currentTime = getCurrentTime24();
    const status =
      currentTime > CHECK_IN_LIMIT ? "Late" : "Present";

    const time = new Date().toLocaleTimeString();

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const record = {
      name: selectedFaculty.name,
      email: selectedFaculty.email,
      date: today,
      checkIn: time,
      checkOut: null,
      status,
    };

    attendance.push(record);
    localStorage.setItem(
      "FACULTY_ATTENDANCE",
      JSON.stringify(attendance)
    );
    localStorage.setItem("TEACHER_ACTIVE_TODAY", "true");

    setTodayRecord(record);

    message.success(
      status === "Late"
        ? "Checked in (Late)"
        : "Checked in successfully"
    );
  };

  /* ================= CHECK OUT ================= */
  const handleCheckOut = () => {
    if (!todayRecord?.checkIn) {
      message.error("Please check in first");
      return;
    }

    if (todayRecord.checkOut) {
      message.warning("Already checked out");
      return;
    }

    const currentTime = getCurrentTime24();
    let finalStatus = todayRecord.status;

    if (currentTime < CHECK_OUT_TIME) {
      finalStatus = "Half Day";
    }

    const time = new Date().toLocaleTimeString();

    const attendance =
      JSON.parse(localStorage.getItem("FACULTY_ATTENDANCE")) || [];

    const updated = attendance.map((a) =>
      a.email === selectedFaculty.email && a.date === today
        ? { ...a, checkOut: time, status: finalStatus }
        : a
    );

    localStorage.setItem(
      "FACULTY_ATTENDANCE",
      JSON.stringify(updated)
    );
    localStorage.removeItem("TEACHER_ACTIVE_TODAY");

    setTodayRecord({
      ...todayRecord,
      checkOut: time,
      status: finalStatus,
    });

    message.success(
      finalStatus === "Half Day"
        ? "Checked out (Half Day)"
        : "Checked out successfully"
    );
  };

  /* ================= STATUS TAG ================= */
  const getStatusTag = () => {
    if (!todayRecord)
      return <Tag color="red">Absent</Tag>;

    if (todayRecord.status === "Half Day")
      return <Tag color="gold">Half Day</Tag>;

    if (todayRecord.status === "Late")
      return <Tag color="orange">Late</Tag>;

    if (todayRecord.checkIn)
      return <Tag color="green">Present</Tag>;

    return <Tag color="red">Absent</Tag>;
  };

  return (
    <Card
      title="Faculty Attendance"
      style={{ maxWidth: 600, margin: "40px auto" }}
    >
      {!selectedFaculty ? (
        <Tag color="red">Unauthorized</Tag>
      ) : (
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <strong>Faculty Name:</strong>{" "}
            <Tag color="blue">{selectedFaculty.name}</Tag>
          </Col>

          <Col span={24}>
            <strong>Date:</strong> {today}
          </Col>

          <Col span={24}>
            <strong>Status:</strong> {getStatusTag()}
          </Col>

          <Col span={24}>
            <strong>Check In:</strong>{" "}
            {todayRecord?.checkIn || "--"}
          </Col>

          <Col span={24}>
            <strong>Check Out:</strong>{" "}
            {todayRecord?.checkOut || "--"}
          </Col>

          <Col span={12}>
            <Button
              type="primary"
              block
              disabled={!!todayRecord?.checkIn}
              onClick={handleCheckIn}
            >
              Check In
            </Button>
          </Col>

          <Col span={12}>
            <Button
              danger
              block
              disabled={!todayRecord?.checkIn || !!todayRecord?.checkOut}
              onClick={handleCheckOut}
            >
              Check Out
            </Button>
          </Col>
        </Row>
      )}
    </Card>
  );
}
