import React, { useMemo } from "react";
import { Card, Row, Col, Divider, Typography, Table, Button } from "antd";
import { useLocation, useNavigate } from "react-router-dom";

const { Title, Text } = Typography;


const tableComponents = {
    header: {
        cell: (props) => (
            <th
                {...props}
                style={{
                    ...props.style,
                    border: "1px solid #595959", // soft dark grey
                    fontWeight: 600,
                    backgroundColor: "#fafafa",
                }}
            />
        ),
    },
    body: {
        cell: (props) => (
            <td
                {...props}
                style={{
                    ...props.style,
                    border: "1px solid #8c8c8c", // lighter than header
                }}
            />
        ),
    },
};

const getOrdinal = (num) => {
    const suffixes = ["th", "st", "nd", "rd"];
    const value = num % 100;
    return num + (suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0]);
};

const formatDate = (date) => {
    const d = new Date(date);
    const day = d.getDate();
    const month = d
        .toLocaleString("en-US", { month: "long" })
        .toUpperCase();
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
};


const MarkSheet = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { studentInfo, marks } = location.state || {};

    const issueDate = formatDate(new Date());
    const year = new Date().getFullYear();

    const resultNo = useMemo(() => {
        if (!studentInfo) return "";
        return `MBM/${studentInfo.course}/MARK/SEM-${studentInfo.semester}/${year}/${Math.floor(
            100000 + Math.random() * 900000
        )}`;
    }, [studentInfo, year]);

    if (!studentInfo) {
        return (
            <Card>
                <Title level={4}>No Marksheet Data Found</Title>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
            </Card>
        );
    }

    const columns = [
        {
            title: (
                <div style={{ textAlign: "center", fontWeight: "bold" }}>
                    [SUBJECT CODE] NAME OF THE SUBJECT
                </div>
            ),
            dataIndex: "subject",
            width: 240,
            ellipsis: true,
            render: (_, record) => (
                <span>
                    <strong>[{record.code}]</strong> {record.subject}
                </span>
            ),
        },
        {
            title: <span style={{ fontWeight: 'bold' }}>FULL MARKS   <br /> (MSE / ESE)</span>,
            dataIndex: "fullMarks",
            align: "center",
            width: 100,
            render: (_, record) => {
                if (record.subjectType === "Practical") {
                    return "25 / 25";
                }
                return "70 / 30";
            },
        },
        {
            title: <span style={{ fontWeight: 'bold' }}>MARKS OBTAINED</span>,
            dataIndex: "total",
            align: "center",
            width: 90,
            render: () => "",
        },
        {
            title: <span style={{ fontWeight: 'bold' }}>GRADE</span>,
            dataIndex: "grade",
            align: "center",
            width: 70,
            render: () => "",
        },
    ];
    const safeMarks = marks || [];
    const theorySubjects = safeMarks.filter(s => s.subjectType === "Core");
    const practicalSubjects = safeMarks.filter(s => s.subjectType === "Practical");
    const electiveSubjects = safeMarks.filter(s => s.subjectType === "Elective");

    const grandTotal = safeMarks.reduce((sum, m) => sum + m.total, 0);
    const totalFullMarks = safeMarks.reduce((sum, m) => sum + m.fullMarks, 0);
    const percentage = totalFullMarks ? (grandTotal / totalFullMarks) * 100 : 0;

    const gradePerformance = [
        { range: "90% and above", grade: "A+", performance: "Excellent" },
        { range: "80% to 89%", grade: "A", performance: "Very Good" },
        { range: "70% to 79%", grade: "B+", performance: "Good" },
        { range: "60% to 69%", grade: "B", performance: "Above Average" },
        { range: "50% to 59%", grade: "C", performance: "Average" },
        { range: "35% to 49%", grade: "D", performance: "Pass" },
        { range: "Below 35%", grade: "F", performance: "Fail" },
    ];
    return (
        <>
            <style>
                {`
 .marksheet-wrapper {
  width: 100%;
  overflow-x: auto;
}
  html, body {
  overflow-x: auto !important;
}

.ant-layout {
  overflow-x: auto !important;
}

.ant-layout-content {
  overflow-x: auto !important;
}
  @media print {
  @page {
    size: A4;
    margin: 6mm;
  }

  body {
    margin: 0;
    padding: 0;
  }

  body * {
    visibility: hidden;
  }

  #marksheet-print,
  #marksheet-print * {
    visibility: visible;
  }

  #marksheet-print {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    transform: scale(0.88);   
    transform-origin: top left;
  }

  .no-print {
    display: none !important;
  }

  table,
  tr,
  td,
  th {
    page-break-inside: avoid !important;
  }
}
`}
            </style>
            <div
                className="marksheet-wrapper"
                style={{
                    width: "100%",
                    overflowX: "auto",
                    WebkitOverflowScrolling: "touch"
                }}
            >
                <Card
                    id="marksheet-print"
                    bordered
                    style={{
                        borderRadius: 8,
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                        width: "794px", // A4 width
                        margin: "0 auto",
                        padding: "16px",
                        fontSize: 12, // slightly smaller for printing
                        backgroundColor: "#ffffff",
                        overflow: "hidden",
                        height: "auto",

                    }}
                >
                    <div style={{ width: "100%", fontFamily: "Arial, sans-serif" }}>
                        {/* BACK BUTTON (RIGHT SIDE) */}
                        <Row className="no-print" style={{ marginBottom: 6 }}>
                            <Col span={24} style={{ textAlign: "right" }}>
                                <Button
                                    size="small"
                                    onClick={() => window.print()}
                                    style={{
                                        border: "1px solid #52c41a",
                                        color: "#52c41a",
                                        fontWeight: "bold",
                                        marginRight: 8,
                                    }}
                                >
                                    🖨 Print
                                </Button>

                                <Button
                                    size="small"
                                    onClick={() => navigate(-1)}
                                    style={{
                                        border: "1px solid #1890ff",
                                        color: "#1890ff",
                                        fontWeight: "bold",
                                    }}
                                >
                                    ← Back
                                </Button>
                            </Col>
                        </Row>
                        {/* HEADER */}
                        <Row style={{ fontWeight: 700, fontSize: 12 }}>
                            <Col span={12}>
                                Issue Date: <span style={{ color: "#0050b3" }}>{issueDate}</span>
                            </Col>
                            <Col span={12} style={{ textAlign: "right" }}>
                                No: <span style={{ color: "#0050b3" }}>{resultNo}</span>
                            </Col>
                        </Row>

                        {/* TITLE */}
                        <Row justify="center" align="middle" style={{ marginTop: 12, gap: 12 }}>
                            <img
                                src="/mbm-logo.png"
                                alt="MBM University Logo"
                                style={{ width: 45, height: 45, objectFit: "contain" }}
                            />
                            <Title
                                level={3}
                                style={{ margin: 0, color: "#003a8c", fontWeight: "bold", fontSize: 16 }}
                            >
                                Mugneeram Bangur Memorial University, Jodhpur
                            </Title>
                        </Row>

                        <Text
                            align="center"
                            style={{ display: "block", fontWeight: "bold", fontSize: 14, color: "#1d39c4" }}
                        >
                            MARKS STATEMENT
                        </Text>

                        <Text
                            align="center"
                            style={{
                                display: "block",
                                fontWeight: "bold",
                                fontSize: 13,
                                color: "#1d39c4",
                                textTransform: "uppercase",
                            }}
                        >
                            {studentInfo.course} {getOrdinal(studentInfo.semester)} Semester Examination – {year}
                        </Text>

                        <Divider style={{ borderColor: "#1890ff", borderWidth: 1 }} />

                        {/* STUDENT INFO */}
                        <div
                            style={{
                                marginBottom: 8,
                                textTransform: "uppercase",
                                fontWeight: 700,
                                lineHeight: "22px",
                                fontSize: 12,
                            }}
                        >
                            <div>
                                <span style={{ display: "inline-block", width: 140 }}>REGISTRATION NO</span>
                                : {studentInfo.registrationNumber}
                            </div>
                            <div>
                                <span style={{ display: "inline-block", width: 140 }}>NAME</span>
                                : {studentInfo.name}
                            </div>
                            <div>
                                <span style={{ display: "inline-block", width: 140 }}>BRANCH NAME</span>
                                : {studentInfo.branch}
                            </div>
                            <div>
                                <span style={{ display: "inline-block", width: 140 }}>EXAM(MONTH/YEAR)</span>
                                : {new Date().toLocaleString("en-US", { month: "long", year: "numeric" }).toUpperCase()}
                            </div>
                        </div>

                        <Divider style={{ borderColor: "#1890ff" }} />

                        {/* MARKS TABLES */}
                        {theorySubjects.length > 0 && (
                            <>
                                <Title level={5} style={{ color: "#2f54eb", fontWeight: "bold", fontSize: 12 }}>
                                    THEORY PAPERS
                                </Title>
                                <Table
                                    dataSource={theorySubjects}
                                    columns={columns}
                                    pagination={false}
                                    rowKey="code"
                                    bordered
                                    size="small"
                                    components={tableComponents}
                                    style={{ marginBottom: 8 }}
                                />
                            </>
                        )}

                        {electiveSubjects.length > 0 && (
                            <>
                                <Title level={5} style={{ color: "#2f54eb", fontWeight: "bold", fontSize: 12 }}>
                                    ELECTIVE PAPERS
                                </Title>
                                <Table
                                    dataSource={electiveSubjects}
                                    columns={columns}
                                    pagination={false}
                                    rowKey="code"
                                    bordered
                                    size="small"
                                    showHeader={false}
                                    components={tableComponents}
                                    style={{ marginBottom: 8 }}
                                />
                            </>
                        )}

                        {practicalSubjects.length > 0 && (
                            <>
                                <Title level={5} style={{ color: "#2f54eb", fontWeight: "bold", fontSize: 12 }}>
                                    PRACTICAL PAPERS
                                </Title>
                                <Table
                                    dataSource={practicalSubjects}
                                    columns={columns}
                                    pagination={false}
                                    rowKey="code"
                                    bordered
                                    size="small"
                                    showHeader={false}
                                    components={tableComponents}
                                    style={{ marginBottom: 8 }}
                                />
                            </>
                        )}

                        {/* SUMMARY */}
                        <Row gutter={16} style={{ marginTop: 12 }}>
                            {/* LEFT – Grade & Performance */}
                            <Col span={14}>
                                <Text strong style={{ color: "#0050b3", fontSize: 12 }}>
                                    % of marks obtained with Letter Grade & Performance:
                                </Text>

                                <div
                                    style={{
                                        marginTop: 4,
                                        fontSize: 12,
                                        fontFamily: "monospace",
                                        fontWeight: "bold",
                                        lineHeight: "16px",
                                        whiteSpace: "pre",
                                    }}
                                >
                                    {gradePerformance.map((row, index) => (
                                        <div key={index}>
                                            {row.range.padEnd(18, " ")} :{" "}
                                            {row.grade.padEnd(4, " ")}{" "}
                                            {row.performance}
                                        </div>
                                    ))}
                                </div>

                                <div style={{ marginTop: 6, fontSize: 12, fontWeight: "bold" }}>
                                    <div>Conversion Formula:</div>
                                    <div>* Percentage of Marks = (CGPA − 0.5) × 10.0</div>

                                    <div style={{ marginTop: 4 }}>* Abbreviation:</div>
                                    <div style={{ paddingLeft: 16 }}>ESE – End Semester Examination</div>
                                    <div style={{ paddingLeft: 16 }}>MSE – Mid Semester Examination</div>
                                </div>
                            </Col>

                            {/* RIGHT – Result */}
                            <Col span={10} style={{ textAlign: "right", fontWeight: "bold" }}>
                                <div>
                                    <span>Grand Total: </span>
                                    <span style={{ color: "#2f54eb" }}>{grandTotal}</span>
                                </div>
                                <div>
                                    <span>SGPA: </span>
                                    <span style={{ color: "#2f54eb" }}>{studentInfo.sgpa || ""}</span>
                                </div>
                                <div>
                                    <span>Result: </span>
                                    <span style={{ color: percentage >= 35 ? "#52c41a" : "#f5222d" }}>
                                        {percentage >= 35 ? "PASS" : "FAIL"}
                                    </span>
                                </div>
                            </Col>
                        </Row>

                        {/* DATE OF RESULT */}
                        <Row justify="space-between" style={{ marginTop: 120, pageBreakInside: "avoid", }}>
                            <Col>
                                <Text strong>Date of Result:</Text>{" "}
                                <span>{formatDate(new Date())}</span>
                            </Col>
                            <Col>
                                <Text strong>Controller of Examination</Text>
                            </Col>
                        </Row>
                    </div>
                </Card>
            </div>
        </>
    );
};

export default MarkSheet;