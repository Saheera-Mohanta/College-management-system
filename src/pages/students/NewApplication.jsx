import React, { useState, useEffect } from "react";

import "./NewApplication.css";

export default function NewApplication({ isLoggedIn = false }) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [appId, setAppId] = useState("");
  const [formData, setFormData] = useState({
    // Step 1: Personal
    fullName: "",
    fatherName: "",
    motherName: "",
    gender: "",
    dob: "",
    nationality: "Indian",
    religion: "",
    category: "",
    aadhaar: "",
    bloodGroup: "",
    physicallyHandicapped: "No",
    // Step 2: Contact
    mobile: "",
    altMobile: "",
    email: "",
    permHouse: "",
    permPost: "",
    permPS: "",
    permDistrict: "",
    permState: "",
    permPin: "",
    corrSame: true,
    corrHouse: "",
    corrPost: "",
    corrPS: "",
    corrDistrict: "",
    corrState: "",
    corrPin: "",
    // Step 3: Academic
    qualification: "",
    board: "",
    schoolName: "",
    passingYear: "",
    rollNo: "",
    marks: "",
    percentage: "",
    entranceExam: "",
    entranceRoll: "",
    entranceRank: "",
    // Step 4: Course
    sessionStart: "", // new
    sessionEnd: "", // new
    course: "",
    branch: "",
    admissionMode: "",
    reservation: "",
    hostel: "No",
    transport: "No",
    // Step 5: Documents
    photo: null,
    signature: null,
    aadhaarFile: null,
    markSheet10: null,
    markSheet12: null,

    // Step 6: Declaration
    studentDeclaration: false,
    parentDeclaration: false,
    place: "",
    date: "",
  });

  const [coursesData, setCoursesData] = useState([]);
  const [courseList, setCourseList] = useState([]);
  const [branchList, setBranchList] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("courses")) || [];

    setCoursesData(data);

    // unique course list
    const uniqueCourses = [...new Set(data.map((c) => c.courseName))];
    setCourseList(uniqueCourses);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    // 🔹 COURSE CHANGE → LOAD BRANCH
    if (name === "course") {
      const branches = coursesData
        .filter((c) => c.courseName === value)
        .map((c) => c.branch);

      setBranchList(branches);

      setFormData((prev) => ({
        ...prev,
        course: value,
        branch: "", // reset branch
      }));

      return; // 🔑 important
    }

    setFormData((prev) => {
      // 🔹 COPY ADDRESS
      if (name === "copyAddress") {
        if (checked) {
          return {
            ...prev,
            copyAddress: true,
            permHouse: prev.currHouse,
            permStreet: prev.currStreet,
            permCity: prev.currCity,
            permState: prev.currState,
            permPin: prev.currPin,
          };
        } else {
          return {
            ...prev,
            copyAddress: false,
            permHouse: "",
            permStreet: "",
            permCity: "",
            permState: "",
            permPin: "",
          };
        }
      }

      return {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
    });
  };

  const nextStep = () => {
    setStep(step + 1);
    window.scrollTo(0, 0);
  };
  const prevStep = () => {
    setStep(step - 1);
    window.scrollTo(0, 0);
  };

  const submitForm = () => {
    const id =
      "APP" +
      new Date().getFullYear() +
      Math.floor(1000 + Math.random() * 9000);
    setAppId(id);
    const apps = JSON.parse(localStorage.getItem("applications")) || [];
    apps.push({ ...formData, appId: id });
    localStorage.setItem("applications", JSON.stringify(apps));
    setSubmitted(true);
  };

  // ✅ YAHAN ADD KARO (return se pehle)
  const validateStep = () => {
    let requiredFields = [];

    if (step === 1) {
      requiredFields = [
        "fullName",
        "lastName",
        "fatherName",
        "motherName",
        "gender",
        "dob",
        "category",
      ];
    }

    if (step === 2) {
      requiredFields = [
        "mobile",
        "email",
        "currHouse",
        "currStreet",
        "currCity",
        "currState",
        "currPin",
        "permHouse",
        "permStreet",
        "permCity",
        "permState",
        "permPin",
      ];
    }

    if (step === 3) {
      requiredFields = [
        "lastQualification",
        "lastSchool",
        "lastBoard",
        "lastPassingYear",
        "lastPercentage",
        "matricSchool",
        "matricBoard",
        "matricPassingYear",
        "matricPercentage",
      ];
    }

    if (step === 4) {
      requiredFields = ["course", "branch", "hostel"];
    }

    if (step === 5) {
      requiredFields = ["photo", "signature", "markSheet10", "markSheet12"];
    }

    if (step === 6) {
      if (!formData.studentDeclaration) {
        alert("Please accept the declaration");
        return false;
      }
      requiredFields = ["place", "date"];
    }

    for (let field of requiredFields) {
      if (!formData[field]) {
        alert(`Please fill ${field}`);
        return false;
      }
    }

    return true;
  };

  return (
    <div className="admission-container py-5">
      <div className="container">
        <div className="card shadow-lg border-0">
          <div className="card-header bg-dark text-white text-center py-4">
            <h3 className="mb-0">ADMISSION APPLICATION FORM</h3>
            <small>Session: {formData.session}</small>
          </div>

          <div className="card-body p-4 p-md-5">
            {/* Step Progress */}
            {!submitted && (
              <div className="d-flex justify-content-center gap-3">
                <div className="d-flex justify-content-between">
                  {[1, 2, 3, 4, 5, 6].map((s) => (
                    <div
                      key={s}
                      className={`step-box ${step === s ? "active" : step > s ? "completed" : ""}`}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!submitted ? (
              <div className="form-steps-content">
                {/* STEP 1: Personal */}
                {step === 1 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 1: Personal Details
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-4">
                        <label>First Name</label>
                        <input
                          className="form-control"
                          name="fullName"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-4">
                        <label>Middle Name</label>
                        <input
                          className="form-control"
                          name="middleName"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-4">
                        <label>Last Name</label>
                        <input
                          className="form-control"
                          name="lastName"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Father's Name</label>
                        <input
                          className="form-control"
                          name="fatherName"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Mother's Name</label>
                        <input
                          className="form-control"
                          name="motherName"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Gender</label>
                        <select
                          className="form-select"
                          name="gender"
                          onChange={handleChange}
                        >
                          <option value="">Select</option>
                          <option>Male</option>
                          <option>Female</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label>DOB</label>
                        <input
                          type="date"
                          className="form-control"
                          name="dob"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Category</label>
                        <select
                          className="form-select"
                          name="category"
                          onChange={handleChange}
                        >
                          <option value="">Select</option>
                          <option>GEN</option>
                          <option>OBC</option>
                          <option>SC/ST</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Address */}
                {step === 2 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-">
                      Step 2: Contact & Address
                    </h5>

                    {/* Contact Details */}
                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <label className="form-label">Mobile No.*</label>
                        <input
                          className="form-control"
                          name="mobile"
                          maxLength={10}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Email ID*</label>
                        <input
                          className="form-control"
                          name="email"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Land Line No.</label>
                        <input
                          className="form-control"
                          name="landline"
                          placeholder="0123 1234567"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Aadhar Card No.*</label>
                        <input
                          className="form-control"
                          name="aadhaar"
                          maxLength={12}
                          placeholder="Only 12 digit number"
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    {/* Address Section */}
                    <div className="row">
                      {/* CURRENT ADDRESS */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3">CURRENT ADDRESS</h6>

                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="H.No / Qr No.*"
                            name="currHouse"
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="Street / Road No.*"
                            name="currStreet"
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="City / Village / District*"
                            name="currCity"
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="State / Union Territory*"
                            name="currState"
                            onChange={handleChange}
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            className="form-control"
                            placeholder="Pin*"
                            name="currPin"
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      {/* PERMANENT ADDRESS */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3">PERMANENT ADDRESS</h6>

                        <div className="form-check mb-3">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            name="copyAddress"
                            checked={formData.copyAddress || false}
                            onChange={handleChange}
                          />
                          <label className="form-check-label">
                            Copy Current Address to Permanent Address
                          </label>
                        </div>

                        <input
                          className="form-control"
                          name="permHouse"
                          value={formData.permHouse || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control"
                          name="permStreet"
                          value={formData.permStreet || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control"
                          name="permCity"
                          value={formData.permCity || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control"
                          name="permState"
                          value={formData.permState || ""}
                          onChange={handleChange}
                        />

                        <input
                          className="form-control"
                          name="permPin"
                          value={formData.permPin || ""}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 3: Academic Qualification
                    </h5>

                    {/* LAST QUALIFICATION */}
                    <div className="mb-5">
                      <h6 className="text-center mb-4">Last Qualification</h6>

                      <div className="row g-4">
                        <div className="col-md-6">
                          <label className="form-label">
                            Qualification Name
                          </label>
                          <select
                            className="form-select"
                            name="lastQualification"
                            onChange={handleChange}
                          >
                            <option value="">Please Select</option>
                            <option value="12th">12th</option>
                            <option value="Diploma">Diploma</option>
                            <option value="Graduation">Graduation</option>
                            <option value="Post Graduation">
                              Post Graduation
                            </option>
                          </select>
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Discipline</label>
                          <input
                            className="form-control"
                            name="lastDiscipline"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">School / College</label>
                          <input
                            className="form-control"
                            name="lastSchool"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">
                            Board / University
                          </label>
                          <input
                            className="form-control"
                            name="lastBoard"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Year of Passing</label>
                          <select
                            className="form-select"
                            name="lastPassingYear"
                            onChange={handleChange}
                          >
                            <option value="">Please Select</option>
                            {Array.from({ length: 20 }, (_, i) => (
                              <option key={i} value={2025 - i}>
                                {2025 - i}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">
                            Percentage (Convert your CGP into Percentage)
                          </label>
                          <input
                            className="form-control"
                            name="lastPercentage"
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>

                    {/* MATRIC / CLASS 10 */}
                    <div>
                      <h6 className="text-center mb-4">Matric / Class 10</h6>

                      <div className="row g-4">
                        <div className="col-md-6">
                          <label className="form-label">School / College</label>
                          <input
                            className="form-control"
                            name="matricSchool"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">
                            Board / University
                          </label>
                          <input
                            className="form-control"
                            name="matricBoard"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Year of Passing</label>
                          <select
                            className="form-select"
                            name="matricPassingYear"
                            onChange={handleChange}
                          >
                            <option value="">Please Select</option>
                            {Array.from({ length: 30 }, (_, i) => (
                              <option key={i} value={2025 - i}>
                                {2025 - i}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">
                            Percentage (Convert your CGP into Percentage)
                          </label>
                          <input
                            className="form-control"
                            name="matricPercentage"
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: Course */}
                {step === 4 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 4: Course Choice
                    </h5>

                    <div className="row g-3">
                      {/* SESSION */}
                      {/* SESSION */}
                      <div className="col-md-6">
                        <label>Session Start Year</label>
                        <input
                          type="number"
                          className="form-control"
                          name="sessionStart"
                          value={formData.sessionStart || ""}
                          onChange={handleChange}
                          min={2020}
                          max={2030}
                          placeholder="e.g. 2026"
                        />
                      </div>

                      <div className="col-md-6">
                        <label>Session End Year</label>
                        <input
                          type="number"
                          className="form-control"
                          name="sessionEnd"
                          value={formData.sessionEnd || ""}
                          onChange={handleChange}
                          min={2021}
                          max={2031}
                          placeholder="e.g. 2028"
                        />
                      </div>

                      {/* COURSE */}
                      <div className="col-md-6">
                        <label>Select Course</label>
                        <select
                          className="form-select"
                          name="course"
                          value={formData.course || ""}
                          onChange={handleChange}
                        >
                          <option value="">Select Course</option>
                          {courseList.map((course) => (
                            <option key={course} value={course}>
                              {course}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* BRANCH */}
                      <div className="col-md-6">
                        <label>Branch</label>
                        <select
                          className="form-select"
                          name="branch"
                          value={formData.branch || ""}
                          onChange={handleChange}
                          disabled={!branchList.length}
                        >
                          <option value="">Select Branch</option>
                          {branchList.map((branch) => (
                            <option key={branch} value={branch}>
                              {branch}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* HOSTEL */}
                      <div className="col-md-6">
                        <label>Hostel Required?</label>
                        <select
                          className="form-select"
                          name="hostel"
                          value={formData.hostel || "No"}
                          onChange={handleChange}
                        >
                          <option>No</option>
                          <option>Yes</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: Documents */}
                {step === 5 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 5: Document Upload
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label>Passport Photo</label>
                        <input
                          type="file"
                          className="form-control"
                          name="photo"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>Signature</label>
                        <input
                          type="file"
                          className="form-control"
                          name="signature"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>10th MarksSheet</label>
                        <input
                          type="file"
                          className="form-control"
                          name="markSheet10"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <label>12th MarksSheet</label>
                        <input
                          type="file"
                          className="form-control"
                          name="markSheet12"
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 7: Declaration */}
                {step === 6 && (
                  <div className="fade-in">
                    <h5 className="border-bottom pb-2 mb-4">
                      Step 7: Declaration
                    </h5>
                    <div className="form-check mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="studentDeclaration"
                        onChange={handleChange}
                      />
                      <label className="form-check-label">
                        I declare that all information provided is correct.
                      </label>
                    </div>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <input
                          className="form-control"
                          placeholder="Place"
                          name="place"
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-md-6">
                        <input
                          type="date"
                          className="form-control"
                          name="date"
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation */}
                <div className="mt-5 d-flex justify-content-between">
                  <button
                    className="btn btn-secondary px-4"
                    onClick={prevStep}
                    disabled={step === 1}
                  >
                    Back
                  </button>
                  {step < 6 ? (
                    <button
                      className="btn btn-primary px-4"
                      onClick={() => {
                        if (validateStep()) nextStep();
                      }}
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      className="btn btn-success px-5"
                      onClick={submitForm}
                    >
                      Submit Application
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-5">
                <h2 className="text-success">✔ Submission Successful!</h2>

                <p className="mt-3">
                  Registration ID: <strong>{appId}</strong>
                </p>

                <p className="text-primary fw-semibold mt-3">
                  👉 Application status check karne ke liye{" "}
                  <strong>Login</strong> karein.
                </p>

                <div className="mt-4">
                  <button
                    className="btn btn-primary me-3"
                    onClick={() => (window.location.href = "/login")}
                  >
                    Login
                  </button>

                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => window.location.reload()}
                  >
                    New Application
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
