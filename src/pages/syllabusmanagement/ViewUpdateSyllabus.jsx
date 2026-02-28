import React, { useState, useEffect } from "react";
import { Card, Typography, List, Button, Select, Row, Col, Empty, Upload, message, Modal, Switch } from "antd";
import { UploadOutlined } from "@ant-design/icons";

const { Title } = Typography;
const { Option } = Select;

export default function AdminSyllabusManager() {
    const [syllabusData, setSyllabusData] = useState([]);
    const [branch, setBranch] = useState();
    const [semester, setSemester] = useState();
    const [course, setCourse] = useState();
    const [uploading, setUploading] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [fileList, setFileList] = useState([]);

    // ===== SAME DATA AS ADMIN =====
    const branches = [
        { id: "BTech", name: "B.Tech" },
        { id: "Bsc", name: "B.Sc" },
        { id: "Mba", name: "MBA" },
    ];

    const semesters = {
        BTech: ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"],
        Bsc: ["Semester 1", "Semester 2", "Semester 3", "Semester 4"],
        Mba: ["Semester 1", "Semester 2", "Semester 3", "Semester 4"],
    };

    const coursesByBranch = {
        BTech: [
            { value: "CSE", label: "Computer Science and Engineering" },
            { value: "AI_DS", label: "Artificial Intelligence and Data Science" },
            { value: "IT", label: "Information Technology" },
            { value: "ECE", label: "Electronics and Communication Engineering" },
            { value: "MECH", label: "Mechanical Engineering" },
            { value: "CE", label: "Civil Engineering" },
            { value: "EC", label: "Electrical Engineering" },
            { value: "CHEM", label: "Chemical Engineering" },
        ],
        Bsc: [
            { value: "CS", label: "B.Sc Computer Science" },
            { value: "IT", label: "B.Sc Information Technology" },
            { value: "MATH", label: "B.Sc Mathematics" },
            { value: "PHY", label: "B.Sc Physics" },
            { value: "CHEM", label: "B.Sc Chemistry" },
            { value: "BOT", label: "B.Sc Botany" },
            { value: "ZOO", label: "B.Sc Zoology" },
            { value: "BIOTECH", label: "B.Sc Biotechnology" },
        ],
        Mba: [
            { value: "HRM", label: "Human Resource Management" },
            { value: "FIN", label: "Finance" },
            { value: "MKT", label: "Marketing" },
            { value: "OM", label: "Operations Management" },
            { value: "BA", label: "Business Analytics" },
            { value: "IT", label: "Information Technology" },
            { value: "SM", label: "Strategic Management" },
            { value: "E", label: "Entrepreneurship" },
        ],
    };

    // Load syllabus uploaded by admin
    useEffect(() => {
        const storedData = JSON.parse(localStorage.getItem("syllabusData")) || [];
        setSyllabusData(storedData);
    }, []);

    // Filtered for admin view
    const filteredSyllabus = syllabusData.filter(
        (s) =>
            (!branch || s.branch === branch) &&
            (!semester || s.semester === semester) &&
            (!course || s.course === course)
    );

    const handleFileChange = ({ file }) => {
        setFileList([file]);
    };


    const handleUpdate = () => {
        if (!currentItem) return;
        if (!fileList[0]) {
            message.error("Please select a file to update");
            return;
        }

        setUploading(true);
        const uploadedFile = fileList[0].originFileObj || fileList[0];
        const fileUrl = URL.createObjectURL(uploadedFile);

        const updatedData = syllabusData.map((s) =>
            s.id === currentItem.id
                ? { ...s, fileUrl, fileName: uploadedFile.name }
                : s
        );

        localStorage.setItem("syllabusData", JSON.stringify(updatedData));
        setSyllabusData(updatedData);
        setUploading(false);
        setCurrentItem(null);
        setFileList([]);
        message.success("Syllabus updated successfully");
    };

    const handleView = (item) => {
        window.open(item.fileUrl, "_blank");
    };

    const togglePublish = (item) => {
        const updatedData = syllabusData.map((s) =>
            s.id === item.id ? { ...s, publish: !s.publish } : s
        );
        localStorage.setItem("syllabusData", JSON.stringify(updatedData));
        setSyllabusData(updatedData);
    };

    return (
        <Card
            title={<Title level={4}>Admin: View & Update Syllabus</Title>}
            style={{
                width: "100%",
                maxWidth: 900,
                margin: "20px auto",
                borderRadius: 10,
                padding: "0 10px",
            }}
        >
            {/* Filters */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                <Col xs={24} sm={24} md={8}>
                    <Select
                        placeholder="Select Branch"
                        style={{ width: "100%" }}
                        value={branch}
                        onChange={(value) => { setBranch(value); setSemester(undefined); setCourse(undefined); }}
                        allowClear
                    >
                        {branches.map((b) => <Option key={b.id} value={b.id}>{b.name}</Option>)}
                    </Select>
                </Col>
                <Col xs={24} sm={24} md={8}>
                    <Select
                        placeholder="Select Semester"
                        style={{ width: "100%" }}
                        value={semester}
                        onChange={(value) => { setSemester(value); setCourse(undefined); }}
                        allowClear
                        disabled={!branch}
                    >
                        {branch && semesters[branch].map((sem) => <Option key={sem} value={sem}>{sem}</Option>)}
                    </Select>
                </Col>
                <Col xs={24} sm={24} md={8}>
                    <Select
                        placeholder="Select Course"
                        style={{ width: "100%" }}
                        value={course}
                        onChange={setCourse}
                        allowClear
                        disabled={!branch || !semester}
                    >
                        {branch && coursesByBranch[branch].map((c) => <Option key={c.value} value={c.value}>{c.label}</Option>)}
                    </Select>
                </Col>
            </Row>

            {/* Syllabus List */}
            {filteredSyllabus.length === 0 ? (
                <Empty description="No syllabus available" />
            ) : (
                <List
                    itemLayout="vertical"
                    dataSource={filteredSyllabus}
                    renderItem={(item) => (
                        <List.Item>
                            <Row
                                style={{ width: "100%", alignItems: "center" }}
                                gutter={[16, 16]}
                            >
                                {/* LEFT SIDE */}
                                <Col xs={24} md={14}>
                                    <div style={{ fontWeight: 600 }}>
                                        {item.courseLabel}
                                    </div>
                                    <div style={{ color: "#888" }}>
                                        {item.branch} | {item.semester}
                                    </div>
                                </Col>

                                {/* RIGHT SIDE */}
                                <Col
                                    xs={24}
                                    md={10}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "flex-end",
                                        gap: "10px",
                                        flexWrap: "wrap"
                                    }}
                                >
                                    <Button type="link" onClick={() => handleView(item)}>
                                        View
                                    </Button>

                                    <Button type="primary" onClick={() => setCurrentItem(item)}>
                                        Update
                                    </Button>

                                    <Switch
                                        checked={item.publish}
                                        onChange={() => togglePublish(item)}
                                        checkedChildren="Published"
                                        unCheckedChildren="Unpublished"
                                    />
                                </Col>
                            </Row>
                        </List.Item>
                    )}
                />
            )}

            {/* Modal for Updating File */}
            {/* Modal for Updating File */}
            <Modal
                title={`Update Syllabus - ${currentItem?.courseLabel}`}
                open={!!currentItem}
                centered
                width={520}
                style={{ top: 20 }}
                bodyStyle={{ padding: "20px 16px" }}
                onCancel={() => {
                    setCurrentItem(null);
                    setFileList([]);
                }}
                footer={null}
            >  <Upload
                beforeUpload={() => false} // prevent auto upload
                onChange={handleFileChange}
                fileList={fileList}
                maxCount={1}
            >
                    <Button icon={<UploadOutlined />}>Select New File</Button>
                </Upload>

                <div style={{ marginTop: 20, textAlign: "right" }}>
                    <Button
                        onClick={() => {
                            setCurrentItem(null);
                            setFileList([]);
                        }}
                        style={{ marginRight: 10 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="primary"
                        loading={uploading}
                        onClick={handleUpdate}
                    >
                        Update
                    </Button>
                </div>
            </Modal>

        </Card>
    );
}
