import React, { useState } from "react";
import {
    Card,
    Table,
    Typography,
    Alert,
    Row,
    Col,
    Divider,
    Select,
    Button,
    message,
} from "antd";

const { Title, Text } = Typography;
const { Option } = Select;

export default function TRSheet() {
    const allMarksData =
        JSON.parse(localStorage.getItem("marksheets")) || [];

    const allCourseData =
        JSON.parse(localStorage.getItem("courses")) || [];

    const [course, setCourse] = useState("");
    const [branch, setBranch] = useState("");
    const [semester, setSemester] = useState("");
    const [marksData, setMarksData] = useState([]);

    // ✅ Unique Course List
    const uniqueCourses = [
        ...new Set(allCourseData.map((item) => item.courseName)),
    ];

    // ✅ Branches based on selected course
    const filteredBranches = allCourseData
        .filter((item) => item.courseName === course)
        .map((item) => item.branch);

    // ✅ Semesters based on selected course & branch (from marksheets)
    // ✅ Get selected course object
    const selectedCourseObj = allCourseData.find(
        (item) =>
            item.courseName === course &&
            item.branch === branch
    );

    // ✅ Get semester keys from course structure
    const filteredSemesters = selectedCourseObj
        ? Object.keys(selectedCourseObj.semesters).sort((a, b) => a - b)
        : [];

    /* ===== FILTER FUNCTION ===== */
    const handleGenerate = () => {
        if (!course || !branch || !semester) {
            message.warning("Please select Course, Branch and Semester");
            return;
        }

        const filtered = allMarksData.filter(
            (item) =>
                item.course === course &&
                item.branch === branch &&
                item.semester === semester
        );

        if (!filtered.length) {
            message.info("No result found for selected filters");
        }

        setMarksData(filtered);
    };

    /* ===== IF NO FILTERED DATA ===== */
    if (!marksData.length) {
        return (
            <div style={{ padding: 40, background: "#f4f6fa" }}>
                <Card style={{ borderRadius: 10 }}>
                    <Title level={4}>Generate TR Sheet</Title>

                    <Row gutter={16}>
                        <Col span={8}>
                            <Select
                                placeholder="Select Course"
                                style={{ width: "100%" }}
                                value={course}
                                onChange={(value) => {
                                    setCourse(value);
                                    setBranch("");
                                    setSemester("");
                                }}
                            >
                                {uniqueCourses.map((c) => (
                                    <Option key={c} value={c}>
                                        {c}
                                    </Option>
                                ))}
                            </Select>
                        </Col>

                        <Col span={8}>
                            <Select
                                placeholder="Select Branch"
                                style={{ width: "100%" }}
                                value={branch}
                                onChange={(value) => {
                                    setBranch(value);
                                    setSemester("");
                                }}
                                disabled={!course}
                            >
                                {filteredBranches.map((b) => (
                                    <Option key={b} value={b}>
                                        {b}
                                    </Option>
                                ))}
                            </Select>
                        </Col>

                        <Col span={8}>
                            <Select
                                placeholder="Select Semester"
                                style={{ width: "100%" }}
                                value={semester}
                                onChange={(value) => setSemester(value)}
                                disabled={!branch}
                            >
                                {filteredSemesters.map((sem) => (
                                    <Option key={sem} value={sem}>
                                        Semester {sem}
                                    </Option>
                                ))}
                            </Select>
                        </Col>
                    </Row>

                    <Row justify="center" style={{ marginTop: 20 }}>
                        <Button type="primary" onClick={handleGenerate}>
                            Generate TR Sheet
                        </Button>
                    </Row>
                </Card>
            </div>
        );
    }

    /* ===== LOCK STATUS ===== */
    const isLocked = marksData.every(
        (item) => item.status === "LOCKED"
    );

    const { course: c, branch: b, semester: s } = marksData[0];

    /* ===== RESULT SUMMARY ===== */
    const totalStudents = marksData.length;
    const passCount = marksData.filter(
        (student) => student.resultStatus === "PASS"
    ).length;
    const failCount = totalStudents - passCount;
    const passPercentage = (
        (passCount / totalStudents) *
        100
    ).toFixed(2);

    const handleBack = () => {
        setMarksData([]);
    };

    /* ===== SUBJECT COLUMNS ===== */
    const subjectColumns = [];

    if (marksData[0].subjects) {
        marksData[0].subjects.forEach((sub, index) => {
            subjectColumns.push({
                title: sub.subject,
                dataIndex: ["subjects", index, "total"],
                align: "center",
            });
        });
    }

    /* ===== MAIN TABLE ===== */
    const columns = [
        {
            title: "Sl. No",
            render: (_, __, index) => index + 1,
            width: 80,
            align: "center",
        },
        {
            title: "Registration No",
            dataIndex: "registrationNumber",
            align: "center",
        },
        {
            title: "Student Name",
            dataIndex: "studentName",
        },
        ...subjectColumns,
        {
            title: "Grand Total",
            dataIndex: "total",
            align: "center",
        },
        {
            title: "Division",
            align: "center",
            render: (_, record) => {
                if (record.total >= 75) return "First";
                if (record.total >= 60) return "Second";
                if (record.total >= 50) return "Third";
                return "-";
            },
        },
        {
            title: "Result",
            dataIndex: "resultStatus",
            align: "center",
            render: (status) => (
                <Text strong style={{ color: status === "PASS" ? "green" : "red" }}>
                    {status}
                </Text>
            ),
        },
    ];

    return (
        <div style={{ padding: 40, background: "#f4f6fa" }}>
            <Card style={{ borderRadius: 10, position: "relative" }}>
                <Row justify="end" style={{ marginBottom: 15 }}>
                    <Button onClick={handleBack}>
                        ← Back to Filter
                    </Button>
                </Row>
                {/* HEADER */}
                <div style={{ textAlign: "center" }}>
                    <Title level={3} style={{ marginBottom: 0 }}>
                        MBM UNIVERSITY
                    </Title>
                    <Text>Office of the Controller of Examinations</Text>
                    <Divider />
                    <Title level={4}>
                        TABULATION REGISTER (TR SHEET)
                    </Title>
                </div>

                {/* DETAILS */}
                <Row style={{ marginBottom: 20 }}>
                    <Col span={6}>
                        <Text strong>Course:</Text> {c}
                    </Col>
                    <Col span={6}>
                        <Text strong>Branch:</Text> {b}
                    </Col>
                    <Col span={6}>
                        <Text strong>Semester:</Text> {s}
                    </Col>
                    <Col span={6}>
                        <Text strong>Session:</Text> {marksData[0]?.session}
                    </Col>
                </Row>

                {/* STATUS */}
                {!isLocked ? (
                    <Alert
                        type="warning"
                        message="Provisional / Sample TR (Result Not Locked)"
                        style={{ marginBottom: 20 }}
                    />
                ) : (
                    <Alert
                        type="success"
                        message="Final Official TR (Result Locked)"
                        style={{ marginBottom: 20 }}
                    />
                )}

                {/* TABLE */}
                <Table
                    columns={columns}
                    dataSource={marksData}
                    rowKey={(record, index) => index}
                    pagination={false}
                    bordered
                    scroll={{ x: true }}
                />

                {/* SUMMARY */}
                <Divider />
                <Row>
                    <Col span={6}>
                        <Text strong>Total Students:</Text> {totalStudents}
                    </Col>
                    <Col span={6}>
                        <Text strong>Passed:</Text> {passCount}
                    </Col>
                    <Col span={6}>
                        <Text strong>Failed:</Text> {failCount}
                    </Col>
                    <Col span={6}>
                        <Text strong>Pass %:</Text> {passPercentage}%
                    </Col>
                </Row>

                {/* SIGNATURE */}
                <Divider />
                <Row style={{ marginTop: 40 }}>
                    <Col span={12}>
                        <Text>__________________________</Text>
                        <br />
                        <Text strong>Prepared By</Text>
                    </Col>
                    <Col span={12} style={{ textAlign: "right" }}>
                        <Text>__________________________</Text>
                        <br />
                        <Text strong>Controller of Examinations</Text>
                    </Col>
                </Row>

                {/* WATERMARK */}
                {!isLocked && (
                    <div
                        style={{
                            position: "absolute",
                            top: "45%",
                            left: "20%",
                            fontSize: "90px",
                            opacity: 0.04,
                            transform: "rotate(-30deg)",
                            pointerEvents: "none",
                        }}
                    >
                        PROVISIONAL
                    </div>
                )}
            </Card>
        </div>
    );
}