import React, { useState } from "react";
import { Layout, Menu, Typography, Switch, Grid } from "antd";
import {
  DashboardOutlined,
  ApartmentOutlined,
  BellOutlined,
  LogoutOutlined,
  CrownOutlined,
  FileTextOutlined,
  FileDoneOutlined,
  SwapOutlined,
  CheckCircleOutlined,
  HomeOutlined,
  TeamOutlined,
  IdcardOutlined,
  CalendarOutlined,
  SolutionOutlined,
  UserSwitchOutlined,
  DownloadOutlined,
  BarChartOutlined,
  BookOutlined,
  AuditOutlined,
  CalculatorOutlined,
} from "@ant-design/icons";
import { Outlet, useNavigate } from "react-router-dom";
import logo from "../../assets/images/logo.jpg";

const { Header, Sider, Content } = Layout;
const { Title } = Typography;
const { useBreakpoint } = Grid;

export default function AppLayout({ theme, setTheme }) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [collapsed, setCollapsed] = useState(isMobile);
  const role = localStorage.getItem("role");
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("role");
    // remove other keys if needed
    navigate("/");
  };


  const isDark = theme === "dark";

  return (
    <Layout style={{ height: "100vh", overflow: "hidden" }}>

      {/* ================= SIDEBAR ================= */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="md"
        collapsedWidth={isMobile ? 0 : 80}
        theme={isDark ? "dark" : "light"}
        style={{
          position: isMobile ? "fixed" : "relative",
          height: "100vh",
          zIndex: 1000,
          background: isDark ? "#001529" : "#001529",
        }}
      >
        {/* LOGO */}
        <div
          style={{
            height: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={logo}
            alt="MBM University"
            style={{
              width: collapsed ? 42 : 60,
              height: collapsed ? 42 : 60,
              borderRadius: "50%",
              objectFit: "cover",
              transition: "all 0.3s",
            }}
          />
        </div>

        {/* MENU */}
        <Menu
          mode="inline"
          theme={isDark ? "dark" : "light"}
          style={{ height: "calc(100vh - 80px)", overflowY: "auto", background: "transparent", }}
        >
          {/* DASHBOARD */}
          <Menu.Item
            icon={<DashboardOutlined />}
            onClick={() => {
              if (role === "admin") navigate("/admin/dashboard");
              else if (role === "teacher") navigate("/teacher/dashboard");
              else navigate("/dashboard");
              if (isMobile) setCollapsed(true);
            }}
          >
            Dashboard
          </Menu.Item>

          {/* ================= STUDENT ================= */}
          {role === "student" && (
            <>
              <Menu.SubMenu
                key="admission"
                icon={<CrownOutlined />}
                title="Admission"
              >
                <Menu.Item
                  key="/student/new-application"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate("/student/new-application")}
                >
                  New Application
                </Menu.Item>

                <Menu.Item
                  key="/student/studentpayment"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate("/student/studentpayment")}
                >
                  Student Payment
                </Menu.Item>

                <Menu.Item
                  key="/student/applicationstatus"
                  icon={<FileDoneOutlined />}
                  onClick={() => navigate("/student/applicationstatus")}
                >
                  Application Status
                </Menu.Item>
                <Menu.Item
                  key="/student/BranchAllotment"
                  icon={<ApartmentOutlined />}
                  onClick={() => navigate("/student/BranchAllotment")}
                >
                  Branch Allotment
                </Menu.Item>
                <Menu.Item
                  key="/student/notification"
                  icon={<BellOutlined />}
                  onClick={() => navigate("/student/notification")}
                >
                  Notifications
                </Menu.Item>
              </Menu.SubMenu>

              {/* Hostel Menu (Admission ke niche, andar nahi) */}
              <Menu.SubMenu
                key="hostel"
                icon={<ApartmentOutlined />}
                title="Hostel"
              >
                <Menu.Item
                  key="hostel-payment"
                  icon={<SwapOutlined />}
                  onClick={() => navigate("/student/hostel-payment")}
                >
                  Hostel Payment
                </Menu.Item>
              </Menu.SubMenu>

              {/* {--------- attendance management -------} */}
              <Menu.SubMenu
                key="attendance-management"
                icon={<CalendarOutlined />}
                title="Attendance Management"
              >
                <Menu.Item
                  key="/attendance/records"
                  icon={<FileDoneOutlined />}
                  onClick={() => navigate("/attendance/records")}
                >
                  Attendance Records
                </Menu.Item>
              </Menu.SubMenu>

              {/* {--------- id card management -------} */}
              <Menu.SubMenu
                key="id-card-enrollment"
                icon={<IdcardOutlined />}
                title="ID Card Enrollment Management"
              >
                <Menu.Item
                  key="/student/enrollment"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate("/student/enrollment")}
                >
                  ID Card Application
                </Menu.Item>
              </Menu.SubMenu>

              {/* ===== Pre-Examination =====
              <Menu.SubMenu
                key="Pre-Examination"
                icon={<IdcardOutlined />}
                title="Pre-Examination"
              >
                <Menu.Item
                  key="examform"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/student/examform")}
                >
                  Exam Form
                </Menu.Item>
              </Menu.SubMenu> */}

              {/* ===== Revaluation ===== */}
              <Menu.SubMenu
                key="Revaluation "
                icon={<IdcardOutlined />}
                title="Revaluation "
              >
                <Menu.Item
                  key="revaluation-apply"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/student/revaluation-apply")}
                >
                  Revaluation Form
                </Menu.Item>

                 <Menu.Item
                  key="revaluation-status"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/student/revaluation-status")}
                >
                  Revaluation Status
                </Menu.Item>
              </Menu.SubMenu>

            {/* ===== Syllabus-management ===== */}
              <Menu.SubMenu
                key="syllabus-management"
                icon={<FileTextOutlined />}
                title="Syllabus Management"
              >
                <Menu.Item
                  key="/student/syllabusdownload"
                  icon={<DownloadOutlined />}
                  onClick={() => navigate("/student/syllabusdownload")}
                >
                  Download Syllabus
                </Menu.Item>
              </Menu.SubMenu>
            </>
          )}

          {/* ================= ADMIN ================= */}
          {role === "admin" && (
            <>
              {/* ===== ADMISSION MENU ===== */}
              <Menu.SubMenu
                key="admission"
                icon={<CrownOutlined />}
                title="Admission"
              >
                <Menu.Item
                  key="sessionmanagement"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate("/admin/sessionmanagement")}
                >
                 Session Management
                </Menu.Item>

                <Menu.Item
                  key="applications"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate("/admin/applications")}
                >
                  Applications
                </Menu.Item>

                <Menu.Item
                  key="doc-verification"
                  icon={<FileDoneOutlined />}
                  onClick={() => navigate("/admin/documentverification")}
                >
                  Document Verification
                </Menu.Item>

                <Menu.Item
                  key="interview"
                  icon={<FileDoneOutlined />}
                  onClick={() => navigate("/admin/interviewschedule")}
                >
                  Interview Schedule
                </Menu.Item>

                <Menu.Item
                  key="merit"
                  icon={<ApartmentOutlined />}
                  onClick={() => navigate("/admin/meritlistseatallocation")}
                >
                  Merit List & Seat Allocation
                </Menu.Item>

                <Menu.Item
                  key="confirm"
                  icon={<CheckCircleOutlined />}
                  onClick={() => navigate("/admin/admissionconfirm")}
                >
                  Admission Confirm
                </Menu.Item>

                <Menu.Item
                  key="notify"
                  icon={<BellOutlined />}
                  onClick={() => navigate("/admin/notifications")}
                >
                  Notifications
                </Menu.Item>
              </Menu.SubMenu>

              {/* ===== HOSTEL MENU (SEPARATE) ===== */}
              <Menu.SubMenu key="hostel" icon={<HomeOutlined />} title="Hostel">
                <Menu.Item
                  key="hostel-management"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/hostel-management")}
                >
                  Hostel Room Management
                </Menu.Item>
                <Menu.Item
                  key="/room-allotment"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/room-allotment")}
                >
                  Hostel Allotment
                </Menu.Item>

                <Menu.Item
                  key="mess-management"
                  icon={<SwapOutlined />}
                  onClick={() => navigate("/student/mess-management")}
                >
                  Mess Management
                </Menu.Item>

                <Menu.Item
                  key="billing-refund"
                  icon={<SwapOutlined />}
                  onClick={() => navigate("/student/billing-refund")}
                >
                  Billing & Refund Management
                </Menu.Item>

                <Menu.Item
                  key="duepayment"
                  icon={<SwapOutlined />}
                  onClick={() => navigate("/student/duepayment")}
                >
                  Notification
                </Menu.Item>
              </Menu.SubMenu>

              {/* ===== Pre-Examination ===== */}

              <Menu.SubMenu
                key="Pre-Examination"
                icon={<HomeOutlined />}
                title="Pre-Examination"
              >
                <Menu.Item
                  key="studentreg"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/studentreg")}
                >
                  Registration Form Approval
                </Menu.Item>

                <Menu.Item
                  key="examformapproval"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/examformapproval")}
                >
                  Exam Form Approval
                </Menu.Item>

                <Menu.Item
                  key="examtimetable"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/examtimetable")}
                >
                  Exam Time Table
                </Menu.Item>

                <Menu.Item
                  key="exampayments"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/exampayments")}
                >
                  Admit Card Genrate
                </Menu.Item>

                <Menu.Item
                  key="question-paper"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/question-paper")}
                >
                  Create Question Paper
                </Menu.Item>

                <Menu.Item
                  key="seatingdashboard"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/seatingdashboard")}
                >
                  Seating Dashboard
                </Menu.Item>

                <Menu.Item
                  key="/admin/feereconciliation"
                  icon={<UserSwitchOutlined />}
                  onClick={() => navigate("/admin/feereconciliation")}
                >
                  Fee Reconciliation
                </Menu.Item>

                <Menu.Item
                  key="/admin/reportsdashboard"
                  icon={<BarChartOutlined />}
                  onClick={() => navigate("/admin/reportsdashboard")}
                >
                  Reports
                </Menu.Item>
              </Menu.SubMenu>

              {/* =====  Post-Examination===== */}

              <Menu.SubMenu
                key="post-exam-admin"
                icon={<IdcardOutlined />}
                title=" Post-Examination"
              >
                <Menu.Item
                  key="/admin/answerscriptreceipt"
                  icon={<CheckCircleOutlined />}
                  onClick={() => navigate("/admin/answerscriptreceipt")}
                >
                  answerscriptreceipt
                </Menu.Item>
              </Menu.SubMenu>

              {/* =====  Id Card management ===== */}

              <Menu.SubMenu
                key="idcard-admin"
                icon={<IdcardOutlined />}
                title="ID Card Enrollment Management"
              >
                <Menu.Item
                  key="/admin/id-card-verification"
                  icon={<CheckCircleOutlined />}
                  onClick={() => navigate("/admin/id-card-verification")}
                >
                  ID Card Verification
                </Menu.Item>
              </Menu.SubMenu>

              {/* {---------- Syl Management--------} */}

              <Menu.SubMenu
                key="syllabus-management"
                icon={<CalendarOutlined />}
                title="Syllabus Management"
              >
                <Menu.Item
                  key="/admin/coursewisesyllabus"
                  icon={<UserSwitchOutlined />}
                  onClick={() => navigate("/admin/coursewisesyllabus")}
                >
                  Course Wise Syllabus
                </Menu.Item>

                <Menu.Item
                  key="/admin/viewupdatesyllabus"
                  icon={<UserSwitchOutlined />}
                  onClick={() => navigate("/admin/viewupdatesyllabus")}
                >
                  View Update Syllabus
                </Menu.Item>
              </Menu.SubMenu>

               {/* ===== Revaluation ===== */}
              <Menu.SubMenu
                key="Revaluation "
                icon={<IdcardOutlined />}
                title="Revaluation "
              >
                <Menu.Item
                  key="admin-revaluation"
                  icon={<TeamOutlined />}
                  onClick={() => navigate("/admin/admin-revaluation")}
                >
                  Revaluation 
                </Menu.Item>

              </Menu.SubMenu>

              {/* {---------- Course Management--------} */}

              <Menu.Item
                key="addsubject"
                icon={<BookOutlined />}
                onClick={() => navigate("/admin/addsubject")}
              >
                Add Subject
              </Menu.Item>
            </>
          )}

          {/* ================= TEACHER ================= */}
          {role === "teacher" && (
            <>
              {/* {---------- Attendance Management--------} */}
              <Menu.SubMenu
                key="attendance-management"
                icon={<CalendarOutlined />}
                title="Attendance Management"
              >
                <Menu.Item
                  key="/teacher/studentattendance"
                  icon={<SolutionOutlined />}
                  onClick={() => navigate("/teacher/studentattendance")}
                >
                  Student Attendance
                </Menu.Item>
                <Menu.Item
                  key="/teacher/facultyattendance"
                  icon={<UserSwitchOutlined />}
                  onClick={() => navigate("/teacher/facultyattendance")}
                >
                  Faculty Attendance
                </Menu.Item>
                <Menu.Item
                  key="/teacher/attendance/report"
                  icon={<FileDoneOutlined />}
                  onClick={() => navigate("/teacher/attendance/report")}
                >
                  Attendance Report
                </Menu.Item>
                <Menu.Item
                  key="/teacher/timetable"
                  icon={<CalendarOutlined />}
                  onClick={() => navigate("/teacher/timetable")}
                >
                  Timetable
                </Menu.Item>
              </Menu.SubMenu>

              {/* ===== Pre-Examination (Limited) ===== */}
              <Menu.SubMenu
                key="teacher-pre-exam"
                icon={<HomeOutlined />}
                title="Pre-Examination"
              >
                <Menu.Item
                  key="/admin/question-paper-barcode"
                  icon={<CheckCircleOutlined />}
                  onClick={() => navigate("/admin/question-paper-barcode")}
                >
                  Question Paper
                  Question Paper
                </Menu.Item>
              </Menu.SubMenu>

              {/* ===== Post-Examination ===== */}

              <Menu.SubMenu
                key="teacher-post-exam"
                icon={<HomeOutlined />}
                title="Post-Examination"
              >
                <Menu.Item
                  key="/teacher/postexamdashboard"
                  icon={<CheckCircleOutlined />}
                  onClick={() => navigate("/teacher/postexamdashboard")}
                >
                  Post Exam Dashboard
                </Menu.Item>
              </Menu.SubMenu>

              {/* ===== Result Processing ===== */}
              <Menu.SubMenu
                key="teacher-result-processing"
                icon={< AuditOutlined />}
                title="Result Processing"
              >
                <Menu.Item
                  key="/teacher/tr-sheet"
                  icon={<FileDoneOutlined />}
                  onClick={() => navigate("/teacher/tr-sheet")}
                >
                  TR Sheet
                </Menu.Item>
                <Menu.Item
                  key="/teacher/result-processing"
                  icon={<CalculatorOutlined />}
                  onClick={() => navigate("/teacher/result-processing")}
                >
                  Result Processing
                </Menu.Item>
              </Menu.SubMenu>
            </>
          )}

          {/* LOGOUT */}
          <Menu.Item icon={<LogoutOutlined />} onClick={logout}>
            Logout
          </Menu.Item>
        </Menu>
      </Sider>

      {/* ================= MAIN ================= */}
      <Layout style={{ marginLeft: isMobile && !collapsed ? 0 : undefined }}>
        <Header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 999,
            background: isDark ? "#001529" : "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 16px",
          }}
        >
          <Title
            level={isMobile ? 5 : 4}
            style={{ margin: 0, color: isDark ? "#fff" : "#001529" }}
          >
            MBM University
          </Title>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {!isMobile && <div>👤 {role}</div>}
            <Switch
              checked={isDark}
              onChange={() => setTheme(isDark ? "light" : "dark")}
            />
          </div>
        </Header>

        <Content
          style={{
            padding: isMobile ? 12 : 24,
            background: isDark ? "#0b2231" : "#fff",
            minHeight: "calc(100vh - 64px)",
            overflowY: "auto",
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
