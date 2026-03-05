import React, { useEffect, useState } from "react";
import { Card, Select, Table, Row, Col, Tag , message, Button} from "antd";

const { Option } = Select;

const ScriptStudentMapping = () => {

const [course,setCourse] = useState("");
const [branch,setBranch] = useState("");
const [batch,setBatch] = useState("");
const [semester,setSemester] = useState("");
const [subject,setSubject] = useState("");

const [courses,setCourses] = useState([]);
const [branches,setBranches] = useState([]);
const [batches,setBatches] = useState([]);
const [semesters,setSemesters] = useState([]);
const [subjects,setSubjects] = useState([]);

// const [students,setStudents] = useState([]);
const [tableData,setTableData] = useState([]);


// LOAD COURSES
useEffect(()=>{

const courseData = JSON.parse(localStorage.getItem("courses")) || [];

setCourses(courseData.map(c=>c.courseName));

},[]);


// BRANCH FILTER
useEffect(()=>{

if(!course) return;

const courseData = JSON.parse(localStorage.getItem("courses")) || [];

const filtered = courseData.filter(c=>c.courseName===course);

setBranches(filtered.map(f=>f.branch));

},[course]);


// BATCH FILTER
useEffect(()=>{

const apps = JSON.parse(localStorage.getItem("applications")) || [];

setBatches([...new Set(apps.map(a=>a.batch))]);

// setStudents(apps);

},[]);


// SEMESTER FILTER
useEffect(()=>{

if(!course || !branch) return;

const courseData = JSON.parse(localStorage.getItem("courses")) || [];

const found = courseData.find(
c=>c.courseName===course && c.branch===branch
);

if(found){

const sems = Object.keys(found.semesters);

setSemesters(sems.map(s=>"Sem-"+s));

}

},[course,branch]);



// SUBJECT FILTER
// SUBJECT FILTER (ONLY CODED SUBJECTS)
useEffect(()=>{

if(!course || !branch || !semester) return;

const coding =
JSON.parse(localStorage.getItem("answerScriptCoding")) || {};

const keys = Object.keys(coding);

const filteredSubjects = keys
.filter(k=>{

const [c,b,s] = k.split("|");

return c===course && b===branch && s===semester;

})
.map(k=>k.split("|")[3]);

setSubjects([...new Set(filteredSubjects)]);

},[course,branch,semester]);




// GENERATE TABLE
useEffect(()=>{

if(!course || !branch || !batch || !semester || !subject) return;

const apps = JSON.parse(localStorage.getItem("applications")) || [];

const coding = JSON.parse(localStorage.getItem("answerScriptCoding")) || {};

const key = `${course}|${branch}|${semester}|${subject}`;

const scripts = coding[key]?.scripts || [];

const filteredStudents = apps.filter(
s =>
s.course===course &&
s.branchAllocated===branch &&
s.batch===batch
);

const data = filteredStudents.map((s,i)=>({

key:i+1,
roll:s.rollNo || "-",
name:s.fullName+" "+s.lastName,
script:scripts[i]?.scriptCode || "Not Assigned",
centre:scripts[i]?.centre || "-"

}));

setTableData(data);

},[course,branch,batch,semester,subject]);



const columns=[

{
title:"Roll No",
dataIndex:"roll"
},

{
title:"Student Name",
dataIndex:"name"
},

{
title:"Script Code",
dataIndex:"script",
render:(t)=><Tag color="blue">{t}</Tag>
},

{
title:"Centre",
dataIndex:"centre"
}

];

// ===== Add this just above return() =====
const handleSave = () => {
  if (!tableData.length) {
    return message.warning("No data to save!");
  }

  // Get existing saved mappings
  const savedMappings = JSON.parse(localStorage.getItem("studentAnswerScripts")) || [];

  // Save current mapping
  const newMapping = {
    course,
    branch,
    batch,
    semester,
    subject,
    timestamp: new Date().toISOString(),
    // students: tableData, // full student-script details
  };

  localStorage.setItem("studentAnswerScripts", JSON.stringify([...savedMappings, newMapping]));

  message.success("Mapping saved successfully!");
};

return(

<Card title="Student Answer Script Mapping">

<Row gutter={16}>

<Col span={4}>
<Select
placeholder="Course"
style={{width:"100%"}}
onChange={setCourse}
>
{courses.map(c=>(
<Option key={c} value={c}>{c}</Option>
))}
</Select>
</Col>


<Col span={4}>
<Select
placeholder="Branch"
style={{width:"100%"}}
onChange={setBranch}
>
{branches.map(b=>(
<Option key={b} value={b}>{b}</Option>
))}
</Select>
</Col>


<Col span={4}>
<Select
placeholder="Batch"
style={{width:"100%"}}
onChange={setBatch}
>
{batches.map(b=>(
<Option key={b} value={b}>{b}</Option>
))}
</Select>
</Col>


<Col span={4}>
<Select
placeholder="Semester"
style={{width:"100%"}}
onChange={setSemester}
>
{semesters.map(s=>(
<Option key={s} value={s}>{s}</Option>
))}
</Select>
</Col>


<Col span={4}>
<Select
placeholder="Subject"
style={{width:"100%"}}
onChange={setSubject}
>
{subjects.map(s=>(
<Option key={s} value={s}>{s}</Option>
))}
</Select>
</Col>

</Row>

<br/>



<Table
columns={columns}
dataSource={tableData}  
pagination={false}
/>
<Row gutter={16} style={{ marginTop: 16 }}>
  <Col span={24}>
    <Button type="primary" onClick={handleSave}>
      Save Mapping
    </Button>
  </Col>
</Row>

</Card>


);

};

export default ScriptStudentMapping;