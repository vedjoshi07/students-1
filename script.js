// Ensure the DOM is fully loaded before running any scripts
document.addEventListener('DOMContentLoaded', () => {
    const studentForm = document.getElementById('studentForm');
    const studentTableBody = document.getElementById('studentTable');
    const searchInput = document.getElementById('searchInput');
    const exportBtn = document.getElementById('exportBtn');
    const successMessage = document.createElement('div'); // Create a div for success messages
    successMessage.className = 'alert alert-success mt-3';
    successMessage.style.display = 'none'; // Initially hidden
    // Append to form card, ensuring it's within the right container
    const formCard = document.querySelector('.form-card');
    if (formCard) {
        formCard.appendChild(successMessage);
    } else {
        document.body.appendChild(successMessage); // Fallback if form-card not found
    }

    // Key for storing student data in localStorage
    const LOCAL_STORAGE_KEY = 'guniStudentRecords';

    // Function to show a temporary message
    const showMessage = (message, type = 'success') => {
        successMessage.className = `alert alert-${type} mt-3`;
        successMessage.textContent = message;
        successMessage.style.display = 'block';
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 3000); // Hide after 3 seconds
    };

    // Function to load students from localStorage
    const loadStudents = () => {
        const data = localStorage.getItem(LOCAL_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    };

    // Function to save students to localStorage
    const saveStudents = (students) => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(students));
    };

    // Function to get a unique ID for a new student
    const getNextId = (students) => {
        if (students.length === 0) {
            return 1;
        }
        const maxId = Math.max(...students.map(s => s.id));
        return maxId + 1;
    };

    // Function to fetch and display students (now from localStorage)
    const fetchStudents = (searchTerm = '') => {
        let students = loadStudents();

        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            students = students.filter(s =>
                (s.enrollNo && s.enrollNo.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (s.name && s.name.toLowerCase().includes(lowerCaseSearchTerm)) ||
                (s.phoneNo && s.phoneNo.includes(lowerCaseSearchTerm)) ||
                (s.emailId && s.emailId.toLowerCase().includes(lowerCaseSearchTerm))
            );
        }
        displayStudents(students);
    };

    // Function to display students in the table
    const displayStudents = (students) => {
        studentTableBody.innerHTML = ''; // Clear existing table rows
        if (students.length === 0) {
            studentTableBody.innerHTML = '<tr><td colspan="8" class="text-center">No student records found.</td></tr>';
            return;
        }

        students.forEach(student => {
            const row = studentTableBody.insertRow();
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.enrollNo}</td>
                <td>${student.phoneNo || 'N/A'}</td>
                <td>${student.emailId || 'N/A'}</td>
                <td>${student.class || 'N/A'}</td>
                <td>${student.branch || 'N/A'}</td>
                <td>
                    <button class="btn btn-danger btn-sm delete-btn" data-id="${student.id}">Delete</button>
                </td>
            `;
        });
    };

    // Event listener for form submission
    studentForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Prevent default form submission

        // Collect form data
        const studentData = {
            name: document.getElementById('name').value,
            enrollNo: document.getElementById('enrollNo').value,
            phoneNo: document.getElementById('phoneNo').value,
            emailId: document.getElementById('emailId').value,
            class: document.getElementById('class').value,
            branch: document.getElementById('branch').value
        };

        let students = loadStudents();
        studentData.id = getNextId(students); // Assign a new unique ID
        students.push(studentData);
        saveStudents(students); // Save updated array to localStorage

        showMessage(`Student ${studentData.name} added successfully!`);
        studentForm.reset(); // Clear the form fields
        fetchStudents(); // Refresh the student list
    });

    // Event listener for search input
    searchInput.addEventListener('input', (event) => {
        const searchTerm = event.target.value;
        fetchStudents(searchTerm);
    });

    // Event listener for delete buttons (using event delegation)
    studentTableBody.addEventListener('click', (event) => {
        if (event.target.classList.contains('delete-btn')) {
            const studentId = Number(event.target.dataset.id); // Get the student ID

            let students = loadStudents();
            const initialLength = students.length;
            students = students.filter(s => s.id !== studentId); // Filter out the student
            saveStudents(students); // Save the modified array

            if (students.length < initialLength) {
                showMessage('Student deleted successfully!');
            } else {
                showMessage('Student not found.', 'danger');
            }
            fetchStudents(); // Refresh the list after deletion
        }
    });

    // Function to export table data to Excel
    exportBtn.addEventListener('click', () => {
        const table = document.getElementById('studentTable').parentNode; // Get the table element (parentNode of tbody)
        const ws = XLSX.utils.table_to_sheet(table);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Students');
        XLSX.writeFile(wb, 'student_records.xlsx');
        showMessage('Student records exported to Excel!');
    });

    // Initial fetch of students when the page loads
    fetchStudents();
});