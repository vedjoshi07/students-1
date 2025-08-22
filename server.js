const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000; // Define the port for the server

// Path to the students.json file
const studentsFilePath = path.join(__dirname, 'students.json');

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(bodyParser.json()); // Parse incoming request bodies in JSON format
app.use(express.static(__dirname)); // Serve static files from the current directory

// Function to load student data from students.json
const loadStudentsData = () => {
    try {
        const data = fs.readFileSync(studentsFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading students.json:', error);
        return []; // Return an empty array if file doesn't exist or is invalid JSON
    }
};

// Function to save student data to students.json
const saveStudentsData = (students) => {
    try {
        fs.writeFileSync(studentsFilePath, JSON.stringify(students, null, 2), 'utf8');
    } catch (error) {
        console.error('Error writing to students.json:', error);
    }
};

let students = loadStudentsData(); // Load initial student data when the server starts

// API Routes

// GET all students
app.get('/api/students', (req, res) => {
    res.json(students);
});

// POST a new student
app.post('/api/students', (req, res) => {
    const newStudent = {
        id: students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1, // Generate a unique ID
        ...req.body
    };
    students.push(newStudent); // Add the new student to the array
    saveStudentsData(students); // Save the updated data to the JSON file
    res.status(201).json(newStudent); // Respond with the new student and a 201 status code
});

// GET /api/students/search - Search students by various fields
app.get('/api/students/search', (req, res) => {
    const term = req.query.term ? req.query.term.toLowerCase() : ''; // Get the search term and convert to lowercase
    const results = students.filter(s =>
        (s.enrollNo && s.enrollNo.toLowerCase().includes(term)) || // Search by enrollment number
        (s.name && s.name.toLowerCase().includes(term)) ||         // Search by name
        (s.phoneNo && s.phoneNo.includes(term)) ||                 // Search by phone number
        (s.emailId && s.emailId.toLowerCase().includes(term))      // Search by email ID
    );
    res.json(results); // Respond with the filtered results
});

// DELETE a student by ID
app.delete('/api/students/:id', (req, res) => {
    const id = Number(req.params.id); // Get the student ID from the URL parameters
    const initialLength = students.length;
    students = students.filter(s => s.id !== id); // Filter out the student with the given ID

    if (students.length < initialLength) {
        saveStudentsData(students); // Save the updated data if a student was deleted
        res.status(200).json({ message: 'Student deleted successfully' }); // Respond with success message
    } else {
        res.status(404).json({ message: 'Student not found' }); // Respond with 404 if student not found
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
