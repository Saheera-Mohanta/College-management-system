import React, { useState, useEffect } from "react";
import { Table, Button, Card, Typography, Space, Modal, Form, Input, message, Popconfirm,} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title } = Typography;

const HostelRoomManagement = () => {
  const navigate = useNavigate();
  const [hostels, setHostels] = useState([]);
  const [filteredHostels, setFilteredHostels] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [open, setOpen] = useState(false);
  const [editingHostel, setEditingHostel] = useState(null);
  const [form] = Form.useForm();

  // ===== LOAD FROM LOCAL STORAGE =====
  useEffect(() => {
    const savedHostels = JSON.parse(localStorage.getItem("hostels")) || [];
    setHostels(savedHostels);
    setFilteredHostels(savedHostels);
  }, []);

  // ===== SEARCH =====
  const handleSearch = () => {
    const data = hostels.filter((h) =>
      h.hostelName.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredHostels(data);
  };

  const clearSearch = () => {
    setSearchText("");
    setFilteredHostels(hostels);
  };

  // ===== ADD / UPDATE HOSTEL =====
  const submitHostel = (values) => {
    const newHostel = {
      key: editingHostel ? editingHostel.key : Date.now(),
      hostelName: values.hostelName,
      totalRooms: Number(values.totalRooms),
      bedsPerRoom: Number(values.bedsPerRoom),
      hostelFee: Number(values.hostelFee || 0),
      messFee: Number(values.messFee || 0),
    };

    let updatedHostels;

    if (editingHostel) {
      updatedHostels = hostels.map((h) =>
        h.key === editingHostel.key ? newHostel : h
      );
      message.success("Hostel updated successfully");
    } else {
      updatedHostels = [...hostels, newHostel];
      message.success("Hostel added successfully");
    }

    setHostels(updatedHostels);
    setFilteredHostels(updatedHostels);
    localStorage.setItem("hostels", JSON.stringify(updatedHostels));

    form.resetFields();
    setEditingHostel(null);
    setOpen(false);
  };

  // ===== EDIT HOSTEL =====
  const editHostel = (record) => {
    setEditingHostel(record);
    form.setFieldsValue(record);
    setOpen(true);
  };

  // ===== DELETE HOSTEL =====
  const deleteHostel = (key) => {
    const updatedHostels = hostels.filter((h) => h.key !== key);
    setHostels(updatedHostels);
    setFilteredHostels(updatedHostels);
    localStorage.setItem("hostels", JSON.stringify(updatedHostels));
    message.success("Hostel deleted successfully");
  };

  const columns = [
    {
      title: "Hostel Name",
      dataIndex: "hostelName",
    },
    {
      title: "Total Rooms",
      dataIndex: "totalRooms",
    },
    {
      title: "Beds / Room",
      dataIndex: "bedsPerRoom",
    },
    {
      title: "Hostel Fee",
      dataIndex: "hostelFee",
      render: (v) => `₹${v}`,
    },
    {
      title: "Mess Fee",
      dataIndex: "messFee",
      render: (v) => `₹${v}`,
    },
    {
      title: "Action",
      render: (_, record) => (
        <Space>
          <Button onClick={() => editHostel(record)}>Edit</Button>
          <Popconfirm
            title="Delete this hostel?"
            onConfirm={() => deleteHostel(record.key)}
          >
            <Button danger>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      {/* ===== HEADER ===== */}
      <Space
        style={{
          width: "100%",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Title level={4}>Hostel & Room Management</Title>

        <Space>
          <Input
            placeholder="Search Hostel"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
          <Button icon={<SearchOutlined />} onClick={handleSearch}>
            Search
          </Button>
          <Button onClick={clearSearch}>Clear</Button>
          <Button
            type="primary"
            onClick={() => {
              setEditingHostel(null);
              form.resetFields();
              setOpen(true);
            }}
          >
            + Add Hostel
          </Button>
                <Button
          type="primary"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/admin/dashboard")}
        >
          Back
        </Button>
        </Space>
      </Space>

      <Table
        columns={columns}
        dataSource={filteredHostels}
        pagination={false}
        locale={{ emptyText: "No hostels added yet" }}
      />

      {/* ===== MODAL ===== */}
      <Modal
        title={editingHostel ? "Update Hostel" : "Add Hostel"}
        open={open}
        onCancel={() => {
          setOpen(false);
          form.resetFields();
          setEditingHostel(null);
        }}
        footer={null}
      >
        <Form layout="vertical" form={form} onFinish={submitHostel}>
          <Form.Item
            name="hostelName"
            label="Hostel Name"
            rules={[{ required: true, message: "Enter hostel name" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="totalRooms"
            label="Total Rooms"
            rules={[{ required: true, message: "Enter total rooms" }]}
          >
            <Input type="number" min={1} />
          </Form.Item>

          <Form.Item
            name="bedsPerRoom"
            label="Beds Per Room"
            rules={[{ required: true, message: "Enter beds per room" }]}
          >
            <Input type="number" min={1} />
          </Form.Item>

          <Form.Item name="hostelFee" label="Hostel Fee (₹)">
            <Input type="number" min={0} />
          </Form.Item>

          <Form.Item name="messFee" label="Mess Fee (₹)">
            <Input type="number" min={0} />
          </Form.Item>

          <Button type="primary" htmlType="submit" block>
            {editingHostel ? "Update Hostel" : "Save Hostel"}
          </Button>
        </Form>
      </Modal>
    </Card>
  );
};

export default HostelRoomManagement;