import React, { useEffect, useState } from "react";
import { Card, Table, Button, Select, Tag, InputNumber, message } from "antd";

const { Option } = Select;

const PacketPreparation = () => {
  const role = localStorage.getItem("role"); // admin | teacher

  const [courses, setCourses] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [subject, setSubject] = useState("");

  const [scripts, setScripts] = useState([]);
  const [packetSize, setPacketSize] = useState(10);
  const [packets, setPackets] = useState([]);
  const [locked, setLocked] = useState(false);

  /* 🔽 Load Courses from Script Coding */
  useEffect(() => {
    const codingData = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(codingData).filter(k => codingData[k].locked);
    setCourses([...new Set(keys.map(k => k.split("|")[0]))]);
  }, []);

  /* 🔽 Cascading Filters */
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(data).filter(k => k.startsWith(course + "|"));
    setBranches([...new Set(keys.map(k => k.split("|")[1]))]);
  }, [course]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(data).filter(k => k.startsWith(`${course}|${branch}|`));
    setSemesters([...new Set(keys.map(k => k.split("|")[2]))]);
  }, [course, branch]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const keys = Object.keys(data).filter(k =>
      k.startsWith(`${course}|${branch}|${semester}|`)
    );
    setSubjects([...new Set(keys.map(k => k.split("|")[3]))]);
  }, [course, branch, semester]);

  /* 🔽 Load Scripts */
  useEffect(() => {
    if (!course || !branch || !semester || !subject) return;

    const key = `${course}|${branch}|${semester}|${subject}`;
    const codingData = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};
    const record = codingData[key];

    if (!record || !record.locked) {
      setScripts([]);
      return;
    }

    setScripts(record.scripts);
    setPackets([]);
    setLocked(false);
  }, [course, branch, semester, subject]);

  /* 🔹 Create Packets */
  const generatePackets = () => {
    if (!packetSize || packetSize <= 0) {
      message.error("Invalid packet size");
      return;
    }

    const result = [];
    let count = 1;

    for (let i = 0; i < scripts.length; i += packetSize) {
      result.push({
        packetId: `PKT-${String(count).padStart(2, "0")}`,
        scripts: scripts.slice(i, i + packetSize).map(s => s.scriptCode),
        status: "READY"
      });
      count++;
    }

    setPackets(result);
    message.success("Packets generated");
  };

  /* 🔒 Lock Packets */
  const lockPackets = () => {
    const key = `${course}|${branch}|${semester}|${subject}`;
    const data = JSON.parse(localStorage.getItem("answerScriptPackets")) || {};

    data[key] = {
      locked: true,
      packets
    };

    localStorage.setItem("answerScriptPackets", JSON.stringify(data));
    setLocked(true);
    message.success("Packets locked. Ready for examiner assignment.");
  };

  const columns = [
    { title: "Packet ID", dataIndex: "packetId" },
    {
      title: "No. of Scripts",
      render: (_, r) => r.scripts.length
    },
    {
      title: "Scripts",
      render: (_, r) => r.scripts.join(", ")
    },
    {
      title: "Status",
      render: (_, r) => <Tag color="blue">{r.status}</Tag>
    }
  ];

  return (
    <Card>
      <h3>Packet Preparation</h3>

      {/* Filters */}
      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <Select value={course} placeholder="Course" style={{ width: "100%" }}
            onChange={v => { setCourse(v); setBranch(""); setSemester(""); setSubject(""); }}>
            {courses.map(c => <Option key={c}>{c}</Option>)}
          </Select>
        </div>

        <div className="col-md-3">
          <Select value={branch} placeholder="Branch" style={{ width: "100%" }}
            disabled={!course}
            onChange={v => { setBranch(v); setSemester(""); setSubject(""); }}>
            {branches.map(b => <Option key={b}>{b}</Option>)}
          </Select>
        </div>

        <div className="col-md-2">
          <Select value={semester} placeholder="Semester" style={{ width: "100%" }}
            disabled={!branch}
            onChange={v => { setSemester(v); setSubject(""); }}>
            {semesters.map(s => <Option key={s}>{s}</Option>)}
          </Select>
        </div>

        <div className="col-md-4">
          <Select value={subject} placeholder="Subject" style={{ width: "100%" }}
            disabled={!semester}
            onChange={v => setSubject(v)}>
            {subjects.map(s => <Option key={s}>{s}</Option>)}
          </Select>
        </div>
      </div>

      {/* Packet Size */}
      {scripts.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          Packet Size:&nbsp;
          <InputNumber min={1} value={packetSize} onChange={setPacketSize} />
          <Button type="primary" style={{ marginLeft: 8 }} onClick={generatePackets}>
            Generate Packets
          </Button>
        </div>
      )}

      {/* Packet Table */}
      <Table
        columns={columns}
        dataSource={packets}
        rowKey="packetId"
        bordered
        pagination={false}
      />

      {/* Lock */}
      {packets.length > 0 && (
        <Button
          type="primary"
          danger
          style={{ marginTop: 16 }}
          disabled={locked || role !== "teacher"}
          onClick={lockPackets}
        >
          Lock Packets
        </Button>
      )}
    </Card>
  );
};

export default PacketPreparation;
