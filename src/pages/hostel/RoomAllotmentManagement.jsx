import React, { useEffect, useState } from "react";
import {
  Table,
  Card,
  Typography,
  Select,
  Button,
  Tag,
  message,
  Space,
  DatePicker,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";


const { Title } = Typography;
const { Option } = Select;

const HOSTEL_STATUS = {
  PAYMENT_PENDING: "Payment Pending",
  FEE_PAID: "Fee Paid",
  CHECKED_IN: "Checked In",
};

const RoomAllotmentManagement = () => {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState("");
  const [selectedRooms, setSelectedRooms] = useState({});
  const [selectedSemesters, setSelectedSemesters] = useState({});
  const [selectedDates, setSelectedDates] = useState({}); // ✅ store selected From Date

  // ================= LOAD DATA =================
  useEffect(() => {
    loadStudents();
    loadHostels();
  }, []);

  const loadHostels = () => {
    const savedHostels = JSON.parse(localStorage.getItem("hostels")) || [];
    setHostels(savedHostels);
  };

  const loadStudents = () => {
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    const eligible = applications.filter(
      (a) =>
        a.hostel === "Yes" &&
        a.interviewResult === "Selected" &&
        a.seatStatus === "Allocated"
    );
    setStudents(eligible);
  };

  // ================= CURRENT HOSTEL =================
  const currentHostel = hostels.find((h) => h.hostelName === selectedHostel);

  // ================= ROOM GENERATION =================
  const generateRooms = () => {
    if (!currentHostel) return [];
    const rooms = [];
    for (let i = 1; i <= currentHostel.totalRooms; i++) {
      rooms.push(`${selectedHostel.charAt(0)}-${100 + i}`);
    }
    return rooms;
  };

  const getAllocatedRooms = () => {
    const applications = JSON.parse(localStorage.getItem("applications")) || [];
    return applications
      .filter((a) => a.hostelName === selectedHostel && a.roomNo)
      .map((a) => a.roomNo);
  };

  const getAvailableRooms = () => {
    if (!selectedHostel) return [];
    const allocated = getAllocatedRooms();
    return generateRooms().filter((r) => !allocated.includes(r));
  };

  // ================= ALLOT ROOM =================
  const allotRoom = (student) => {
    if (!selectedHostel) {
      message.error("Please select hostel first");
      return;
    }

    if (!selectedRooms[student.appId]) {
      message.error("Please select room");
      return;
    }

    if (!selectedSemesters[student.appId]) {
      message.error("Please select semester");
      return;
    }

    if (!selectedDates[student.appId]) {
      message.error("Please select From Date");
      return;
    }

    const applications = JSON.parse(localStorage.getItem("applications")) || [];

    const updatedApps = applications.map((a) =>
      a.appId === student.appId
        ? {
            ...a,
            hostelName: selectedHostel,
            roomNo: selectedRooms[student.appId],
            hostelFee: currentHostel.hostelFee,
            messFee: currentHostel.messFee,
            hostelStatus: HOSTEL_STATUS.PAYMENT_PENDING,
            allocationDate: selectedDates[student.appId].format("DD/MM/YYYY"), // ✅ Selected date
            semester: selectedSemesters[student.appId],
          }
        : a
    );

    localStorage.setItem("applications", JSON.stringify(updatedApps));

    setSelectedRooms({});
    setSelectedSemesters({});
    setSelectedDates({});
    loadStudents();
    message.success("Room allotted successfully");
  };

  // ================= STATUS TAG =================
  const renderStatus = (status) => {
    if (status === HOSTEL_STATUS.PAYMENT_PENDING)
      return <Tag color="orange">Payment Pending</Tag>;
    if (status === HOSTEL_STATUS.FEE_PAID)
      return <Tag color="green">Fee Paid</Tag>;
    if (status === HOSTEL_STATUS.CHECKED_IN)
      return <Tag color="cyan">Checked In</Tag>;
    return <Tag>-</Tag>;
  };

  // ================= TABLE COLUMNS =================
  const columns = [
    { title: "App ID", dataIndex: "appId" },
    { title: "Name", dataIndex: "fullName" },
    { title: "Course", dataIndex: "course" },
    { title: "Branch", dataIndex: "branchAllocated" },
    {
      title: "Hostel",
      render: (_, r) => r.hostelName || selectedHostel || "-",
    },
    {
      title: "Room / Sem / From",
      render: (_, r) => {
        if (r.roomNo)
          return (
            <div>
              <Tag color="blue">{r.roomNo}</Tag>{" "}
              <Tag color="purple">{r.semester || "-"}</Tag>{" "}
              <Tag color="green">{r.allocationDate || "-"}</Tag>
            </div>
          );

        return (
          <Space>
            <Select
              placeholder="Select Room"
              style={{ width: 120 }}
              value={selectedRooms[r.appId]}
              onChange={(v) =>
                setSelectedRooms((prev) => ({ ...prev, [r.appId]: v }))
              }
            >
              {getAvailableRooms().map((room) => (
                <Option key={room} value={room}>
                  {room}
                </Option>
              ))}
            </Select>

            <Select
              placeholder="Select Sem"
              style={{ width: 100 }}
              value={selectedSemesters[r.appId]}
              onChange={(v) =>
                setSelectedSemesters((prev) => ({ ...prev, [r.appId]: v }))
              }
            >
              {Array.from({ length: 8 }, (_, i) => `Sem-${i + 1}`).map(
                (sem) => (
                  <Option key={sem} value={sem}>
                    {sem}
                  </Option>
                )
              )}
            </Select>

            <DatePicker
              placeholder="From Date"
              style={{ width: 130 }}
              format="DD/MM/YYYY"
              value={selectedDates[r.appId]}
              onChange={(date) =>
                setSelectedDates((prev) => ({ ...prev, [r.appId]: date }))
              }
            />
          </Space>
        );
      },
    },
    {
      title: "Hostel Fee",
      render: (_, r) => `₹${r.hostelFee ?? currentHostel?.hostelFee ?? 0}`,
    },
    {
      title: "Mess Fee",
      render: (_, r) => `₹${r.messFee ?? currentHostel?.messFee ?? 0}`,
    },
    {
      title: "Total",
      render: (_, r) =>
        `₹${
          (r.hostelFee ?? currentHostel?.hostelFee ?? 0) +
          (r.messFee ?? currentHostel?.messFee ?? 0)
        }`,
    },
    {
      title: "Status",
      render: (_, r) => renderStatus(r.hostelStatus),
    },
    {
      title: "Action",
      render: (_, r) => {
        if (!r.roomNo) {
          return (
            <Button type="primary" onClick={() => allotRoom(r)}>
              Allot Room
            </Button>
          );
        }

        if (r.hostelStatus === HOSTEL_STATUS.PAYMENT_PENDING)
          return <Tag color="orange">Waiting for Payment</Tag>;

        if (r.hostelStatus === HOSTEL_STATUS.FEE_PAID)
          return <Tag color="green">Fee Paid</Tag>;

        if (r.hostelStatus === HOSTEL_STATUS.CHECKED_IN)
          return <Tag color="cyan">Checked In</Tag>;

        return "-";
      },
    },
  ];

  // ================= UI =================
  return (
    <Card>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Room Allotment Management
        </Title>

      <Button
               type="primary"
               icon={<ArrowLeftOutlined />}
               onClick={() => navigate("/admin/dashboard")}
             >
               Back
             </Button>
      </div>

      <Select
        placeholder="Select Hostel"
        style={{ width: 300, marginBottom: 16 }}
        value={selectedHostel}
        onChange={(v) => {
          setSelectedHostel(v);
          setSelectedRooms({});
          setSelectedSemesters({});
          setSelectedDates({});
        }}
      >
        {hostels.map((h) => (
          <Option key={h.hostelName} value={h.hostelName}>
            {h.hostelName}
          </Option>
        ))}
      </Select>

      <Table
        rowKey="appId"
        columns={columns}
        dataSource={students}
        bordered
          scroll={{ x: 900 }}
      />
    </Card>
  );
};

export default RoomAllotmentManagement;