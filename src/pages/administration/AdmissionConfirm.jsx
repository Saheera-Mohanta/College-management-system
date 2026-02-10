import React, { useEffect, useState } from "react";
import { Card, Button, Breadcrumb, Table, Tag } from "antd";

const AdminAdmissionPreview = () => {
  const [view, setView] = useState("COURSE"); // COURSE | BRANCH | SEM | TABLE
  const [course, setCourse] = useState(null);
  const [branch, setBranch] = useState(null);
  const [semester, setSemester] = useState(null);

  const applications =
    JSON.parse(localStorage.getItem("applications")) || [];

  const seating =
    JSON.parse(localStorage.getItem("seatingArrangements")) || [];

  const examForms =
    JSON.parse(localStorage.getItem("examForms")) || [];

  /* ======================
     LEVEL 1: COURSES
  ======================= */
  const courses = [...new Set(applications.map(a => a.course))];

  const courseSummary = courses.map(c => {
    const apps = applications.filter(a => a.course === c);
    return {
      course: c,
      branches: new Set(apps.map(a => a.branch)).size,
      students: apps.length,
    };
  });

  /* ======================
     LEVEL 2: BRANCHES
  ======================= */
  const branches = applications
    .filter(a => a.course === course)
    .reduce((acc, a) => {
      if (!acc[a.branch]) acc[a.branch] = [];
      acc[a.branch].push(a);
      return acc;
    }, {});

  /* ======================
     LEVEL 3: SEMESTERS
  ======================= */
  const semesters = examForms
    .filter(f => f.course === course && f.branch === branch)
    .reduce((acc, f) => {
      acc[f.semester] = f.subjects?.length || 0;
      return acc;
    }, {});

  /* ======================
     LEVEL 4: TABLE
  ======================= */
  const students = applications.filter(
    a =>
      a.course === course &&
      a.branch === branch &&
      a.rollNo
  );

  const tableData = students.map(s => {
    const seat = seating
      .flatMap(c => c.seating || [])
      .find(x => x.studentId === s.appId);

    return {
      rollNo: s.rollNo,
      name: `${s.fullName} ${s.lastName || ""}`,
      centre: seat?.centreName || "-",
      room: seat?.roomNo || "-",
      bench: seat?.benchNo || "-",
    };
  });

  const columns = [
    { title: "Roll No", dataIndex: "rollNo" },
    { title: "Student Name", dataIndex: "name" },
    { title: "Centre", dataIndex: "centre" },
    { title: "Room", dataIndex: "room" },
    { title: "Bench", dataIndex: "bench" },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Breadcrumb style={{ marginBottom: 20 }}>
        <Breadcrumb.Item onClick={() => setView("COURSE")}>
          Courses
        </Breadcrumb.Item>
        {course && (
          <Breadcrumb.Item onClick={() => setView("BRANCH")}>
            {course}
          </Breadcrumb.Item>
        )}
        {branch && (
          <Breadcrumb.Item onClick={() => setView("SEM")}>
            {branch}
          </Breadcrumb.Item>
        )}
        {semester && <Breadcrumb.Item>{semester}</Breadcrumb.Item>}
      </Breadcrumb>

      {/* ================= COURSE VIEW ================= */}
      {view === "COURSE" && (
        <div className="row">
          {courseSummary.map(c => (
            <div className="col-md-3" key={c.course}>
              <Card title={`🎓 ${c.course}`} style={{ marginBottom: 20 }}>
                <p>Branches: {c.branches}</p>
                <p>Students: {c.students}</p>
                <Button
                  type="primary"
                  block
                  onClick={() => {
                    setCourse(c.course);
                    setView("BRANCH");
                  }}
                >
                  View
                </Button>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* ================= BRANCH VIEW ================= */}
      {view === "BRANCH" && (
        <div className="row">
          {Object.keys(branches).map(b => (
            <div className="col-md-3" key={b}>
              <Card title={`📘 ${course} (${b})`} style={{ marginBottom: 20 }}>
                <p>Semesters: {Object.keys(semesters).length}</p>
                <p>Students: {branches[b].length}</p>
                <Button
                  type="primary"
                  block
                  onClick={() => {
                    setBranch(b);
                    setView("SEM");
                  }}
                >
                  Open
                </Button>
              </Card>
            </div>
          ))}
          <Button onClick={() => setView("COURSE")}>⬅ Back</Button>
        </div>
      )}

      {/* ================= SEMESTER VIEW ================= */}
      {view === "SEM" && (
        <div className="row">
          {Object.keys(semesters).map(sem => (
            <div className="col-md-2" key={sem}>
              <Card style={{ textAlign: "center", marginBottom: 20 }}>
                <h4>{sem}</h4>
                <Tag color="blue">{students.length}</Tag>
                <br />
                <Button
                  type="primary"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    setSemester(sem);
                    setView("TABLE");
                  }}
                >
                  View
                </Button>
              </Card>
            </div>
          ))}
          <Button onClick={() => setView("BRANCH")}>⬅ Back</Button>
        </div>
      )}

      {/* ================= FINAL TABLE ================= */}
      {view === "TABLE" && (
        <>
          <Table
            rowKey="rollNo"
            columns={columns}
            dataSource={tableData}
            pagination={{ pageSize: 10 }}
            bordered
          />
          <Button onClick={() => setView("SEM")}>
            ⬅ Back to Semesters
          </Button>
        </>
      )}
    </div>
  );
};

export default AdminAdmissionPreview;
