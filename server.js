// server.js
const express = require("express");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const path = require("path");
const fs = require("fs").promises;

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const USERS_FILE = "users.json";

// Simple password hashing function (for demo purposes)
const simpleHash = (password) => {
  return Buffer.from(password + "salt").toString('base64');
};

// Simple password verification function
const verifyPassword = (password, hash) => {
  return simpleHash(password) === hash;
};

// Load users from file
const loadUsers = async () => {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return default users
    return {
      "aaron": {
        password: simpleHash("password123"),
        name: "Aaron",
        department: "CSE",
        semester: "5th",
        courses: ["Internet Web Programming", "Data Structures", "Database Systems"],
        grades: {
          "Internet Web Programming": { 
            assignment: 45, 
            midterm: 42, 
            final: 88,
            total: 175,
            percentage: 87.5,
            grade: "A"
          },
          "Data Structures": { 
            assignment: 48, 
            midterm: 46, 
            final: 92,
            total: 186,
            percentage: 93.0,
            grade: "A"
          },
          "Database Systems": { 
            assignment: 43, 
            midterm: 41, 
            final: 84,
            total: 168,
            percentage: 84.0,
            grade: "B"
          }
        },
        attendance: {
          "Internet Web Programming": {
            present: 27,
            absent: 3,
            total: 30,
            percentage: 90
          },
          "Data Structures": {
            present: 29,
            absent: 1,
            total: 30,
            percentage: 97
          },
          "Database Systems": {
            present: 25,
            absent: 5,
            total: 30,
            percentage: 83
          }
        },
        gpa: 3.47,
        creditsCompleted: 18,
        profile: {
          email: "aaron@student.edu",
          phone: "+1234567890",
          address: "123 Student St, City, State",
          dateOfBirth: "2000-01-15",
          enrollmentDate: "2023-08-01"
        }
      },
      "sarah": {
        password: simpleHash("student123"),
        name: "Sarah",
        department: "AIML",
        semester: "5th",
        courses: ["Software Engineering", "Computer Networks", "ML Technologies"],
        grades: {
          "Software Engineering": { 
            assignment: 47, 
            midterm: 44, 
            final: 89,
            total: 180,
            percentage: 90.0,
            grade: "A"
          },
          "Computer Networks": { 
            assignment: 46, 
            midterm: 45, 
            final: 91,
            total: 182,
            percentage: 91.0,
            grade: "A"
          },
          "ML Technologies": { 
            assignment: 49, 
            midterm: 47, 
            final: 94,
            total: 190,
            percentage: 95.0,
            grade: "A"
          }
        },
        attendance: {
          "Software Engineering": {
            present: 26,
            absent: 4,
            total: 30,
            percentage: 87
          },
          "Computer Networks": {
            present: 28,
            absent: 2,
            total: 30,
            percentage: 93
          },
          "ML Technologies": {
            present: 24,
            absent: 6,
            total: 30,
            percentage: 80
          }
        },
        gpa: 3.73,
        creditsCompleted: 18,
        profile: {
          email: "sarah@student.edu",
          phone: "+1234567891",
          address: "456 Campus Ave, City, State",
          dateOfBirth: "2001-03-22",
          enrollmentDate: "2023-08-01"
        }
      },
      "john": {
        password: simpleHash("demo123"),
        name: "John",
        department: "CSE",
        semester: "5th",
        courses: ["Internet Web Programming", "Computer Networks", "Software Engineering"],
        grades: {
          "Internet Web Programming": { 
            assignment: 42, 
            midterm: 38, 
            final: 82,
            total: 162,
            percentage: 81.0,
            grade: "B"
          },
          "Computer Networks": { 
            assignment: 44, 
            midterm: 40, 
            final: 85,
            total: 169,
            percentage: 84.5,
            grade: "B"
          },
          "Software Engineering": { 
            assignment: 45, 
            midterm: 42, 
            final: 87,
            total: 174,
            percentage: 87.0,
            grade: "A"
          }
        },
        attendance: {
          "Internet Web Programming": {
            present: 26,
            absent: 4,
            total: 30,
            percentage: 87
          },
          "Computer Networks": {
            present: 27,
            absent: 3,
            total: 30,
            percentage: 90
          },
          "Software Engineering": {
            present: 26,
            absent: 4,
            total: 30,
            percentage: 87
          }
        },
        gpa: 3.40,
        creditsCompleted: 18,
        profile: {
          email: "john@student.edu",
          phone: "+1234567892",
          address: "789 University Blvd, City, State",
          dateOfBirth: "1999-11-08",
          enrollmentDate: "2023-08-01"
        }
      }
    };
  }
};

// Save users to file
const saveUsers = async (users) => {
  try {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
    console.log("✅ Users data saved to file");
  } catch (error) {
    console.error("❌ Error saving users data:", error);
  }
};

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname))); // serve static files (test.html)

// CORS middleware for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Dynamic users object that loads from file
let users = {};

// Initialize users data on server start
const initializeUsers = async () => {
  users = await loadUsers();
  console.log("📁 Users data loaded from file");
};

// Available courses with details
const availableCourses = {
  "Internet Web Programming": {
    code: "CSE405",
    instructor: "Dr. Smith",
    schedule: "Mon, Wed 10:00-11:30",
    credits: 3,
    department: "CSE"
  },
  "Data Structures": {
    code: "CSE301",
    instructor: "Prof. Johnson",
    schedule: "Tue, Thu 9:00-10:30",
    credits: 3,
    department: "CSE"
  },
  "Database Systems": {
    code: "CSE320",
    instructor: "Dr. Williams",
    schedule: "Mon, Fri 14:00-15:30",
    credits: 3,
    department: "CSE"
  },
  "Software Engineering": {
    code: "CSE350",
    instructor: "Prof. Brown",
    schedule: "Tue, Thu 11:00-12:30",
    credits: 3,
    department: "CSE"
  },
  "Computer Networks": {
    code: "CSE340",
    instructor: "Dr. Davis",
    schedule: "Wed, Fri 10:00-11:30",
    credits: 3,
    department: "CSE"
  },
  "ML Technologies": {
    code: "ML410",
    instructor: "Prof. Miller",
    schedule: "Mon, Thu 15:00-16:30",
    credits: 3,
    department: "AIML"
  }
};

// JWT Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// Helper function to calculate GPA
const calculateGPA = (grades) => {
  if (!grades || Object.keys(grades).length === 0) return 0.0;
  
  let totalPoints = 0;
  let totalCourses = 0;
  
  for (const course in grades) {
    const grade = grades[course];
    if (grade.percentage >= 90) totalPoints += 4.0;
    else if (grade.percentage >= 80) totalPoints += 3.0;
    else if (grade.percentage >= 70) totalPoints += 2.0;
    else if (grade.percentage >= 60) totalPoints += 1.0;
    else totalPoints += 0.0;
    totalCourses++;
  }
  
  return totalCourses > 0 ? (totalPoints / totalCourses).toFixed(2) : 0.0;
};

// Helper function to calculate overall attendance
const calculateOverallAttendance = (attendance) => {
  if (!attendance || Object.keys(attendance).length === 0) return 0;
  
  let totalPresent = 0;
  let totalClasses = 0;
  
  for (const course in attendance) {
    const att = attendance[course];
    totalPresent += att.present;
    totalClasses += att.total;
  }
  
  return totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;
};

// Routes

// Home route - serve the HTML file
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "test.html"));
});

// Register route
app.post("/api/register", async (req, res) => {
  try {
    const { name, username, password, department, courses } = req.body;

    // Validation
    if (!name || !username || !password || !department || !courses?.length) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (users[username]) {
      return res.status(400).json({ error: "Username already exists" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    // Hash password
    const hashedPassword = simpleHash(password);

    // Create new user with complete structure
    users[username] = {
      password: hashedPassword,
      name,
      department,
      semester: "5th",
      courses,
      grades: {},
      attendance: {},
      gpa: 0.0,
      creditsCompleted: 0,
      profile: {
        email: `${username}@student.edu`,
        phone: "",
        address: "",
        dateOfBirth: "",
        enrollmentDate: new Date().toISOString().split('T')[0]
      }
    };

    // Initialize grades and attendance for each course
    courses.forEach(course => {
      users[username].grades[course] = {
        assignment: 0,
        midterm: 0,
        final: 0,
        total: 0,
        percentage: 0,
        grade: "N/A"
      };
      users[username].attendance[course] = {
        present: 0,
        absent: 0,
        total: 30,
        percentage: 0
      };
    });

    // Save users data to file
    await saveUsers(users);

    res.json({ message: "Registration successful" });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Login route
app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }

    const user = users[username];
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Verify password using our simple hash function
    const isValidPassword = verifyPassword(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { username: username, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({
      message: "Login successful",
      token,
      user: {
        username,
        ...userWithoutPassword
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user profile
app.get("/api/profile", authenticateToken, (req, res) => {
  const user = users[req.user.username];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const { password, ...userWithoutPassword } = user;
  res.json({
    username: req.user.username,
    ...userWithoutPassword
  });
});

// Update user profile
app.put("/api/profile", authenticateToken, async (req, res) => {
  const user = users[req.user.username];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const { name, email, phone, address, dateOfBirth } = req.body;

  if (name) user.name = name;
  if (email) user.profile.email = email;
  if (phone) user.profile.phone = phone;
  if (address) user.profile.address = address;
  if (dateOfBirth) user.profile.dateOfBirth = dateOfBirth;

  // Save updated user data to file
  await saveUsers(users);

  const { password, ...userWithoutPassword } = user;
  res.json({
    message: "Profile updated successfully",
    user: { username: req.user.username, ...userWithoutPassword }
  });
});

// Get courses
app.get("/api/courses", authenticateToken, (req, res) => {
  const user = users[req.user.username];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const userCourses = user.courses.map(courseName => ({
    name: courseName,
    ...availableCourses[courseName]
  }));

  res.json({ courses: userCourses });
});

// Get all available courses
app.get("/api/courses/available", (req, res) => {
  res.json({ courses: availableCourses });
});

// Get grades
app.get("/api/grades", authenticateToken, (req, res) => {
  const user = users[req.user.username];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const gradesWithCourseInfo = {};
  for (const [courseName, grade] of Object.entries(user.grades)) {
    gradesWithCourseInfo[courseName] = {
      ...grade,
      courseInfo: availableCourses[courseName]
    };
  }

  res.json({
    grades: gradesWithCourseInfo,
    gpa: user.gpa,
    creditsCompleted: user.creditsCompleted
  });
});

// Update grades (for instructors/admin)
app.put("/api/grades/:course", authenticateToken, async (req, res) => {
  const user = users[req.user.username];
  const courseName = decodeURIComponent(req.params.course);
  
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (!user.grades[courseName]) {
    return res.status(404).json({ error: "Course not found for this user" });
  }

  const { assignment, midterm, final } = req.body;

  if (assignment !== undefined) user.grades[courseName].assignment = assignment;
  if (midterm !== undefined) user.grades[courseName].midterm = midterm;
  if (final !== undefined) user.grades[courseName].final = final;

  // Recalculate totals and percentage
  const grade = user.grades[courseName];
  grade.total = grade.assignment + grade.midterm + grade.final;
  grade.percentage = (grade.total / 200) * 100;

  // Determine letter grade
  if (grade.percentage >= 90) grade.grade = "A";
  else if (grade.percentage >= 80) grade.grade = "B";
  else if (grade.percentage >= 70) grade.grade = "C";
  else if (grade.percentage >= 60) grade.grade = "D";
  else grade.grade = "F";

  // Recalculate GPA
  user.gpa = parseFloat(calculateGPA(user.grades));

  // Save updated user data to file
  await saveUsers(users);

  res.json({
    message: "Grades updated successfully",
    grade: user.grades[courseName],
    newGPA: user.gpa
  });
});

// Get attendance
app.get("/api/attendance", authenticateToken, (req, res) => {
  const user = users[req.user.username];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const attendanceWithCourseInfo = {};
  for (const [courseName, attendance] of Object.entries(user.attendance)) {
    attendanceWithCourseInfo[courseName] = {
      ...attendance,
      courseInfo: availableCourses[courseName]
    };
  }

  const overallAttendance = calculateOverallAttendance(user.attendance);

  res.json({
    attendance: attendanceWithCourseInfo,
    overallAttendance
  });
});

// Update attendance
app.put("/api/attendance/:course", authenticateToken, async (req, res) => {
  const user = users[req.user.username];
  const courseName = decodeURIComponent(req.params.course);
  
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (!user.attendance[courseName]) {
    return res.status(404).json({ error: "Course not found for this user" });
  }

  const { present, absent, total } = req.body;

  if (present !== undefined) user.attendance[courseName].present = present;
  if (absent !== undefined) user.attendance[courseName].absent = absent;
  if (total !== undefined) user.attendance[courseName].total = total;

  // Recalculate percentage
  const att = user.attendance[courseName];
  att.percentage = att.total > 0 ? Math.round((att.present / att.total) * 100) : 0;

  const overallAttendance = calculateOverallAttendance(user.attendance);

  // Save updated user data to file
  await saveUsers(users);

  res.json({
    message: "Attendance updated successfully",
    attendance: user.attendance[courseName],
    overallAttendance
  });
});

// Dashboard stats
app.get("/api/dashboard", authenticateToken, (req, res) => {
  const user = users[req.user.username];
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const stats = {
    totalCourses: user.courses.length,
    gpa: user.gpa,
    creditsCompleted: user.creditsCompleted,
    overallAttendance: calculateOverallAttendance(user.attendance),
    upcomingEvents: [
      { title: "Orientation Session", time: "Tomorrow, 10:00 AM", type: "info" },
      { title: "Department Meeting", time: "Friday, 2:00 PM", type: "meeting" },
      { title: "Library Workshop", time: "Next Monday, 11:00 AM", type: "workshop" }
    ]
  };

  res.json(stats);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Start server
app.listen(PORT, async () => {
  await initializeUsers();
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 Student Portal Backend ready`);
  console.log(`🔐 Demo accounts: aaron/password123, sarah/student123, john/demo123`);
  console.log(`💾 Data persistence: File-based storage enabled`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down server gracefully...');
  process.exit(0);
});