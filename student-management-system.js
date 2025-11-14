const fs = require('fs');
const readline = require('readline');

// Create readline interface for user input
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Student Class
class Student {
    constructor(id, name, age, grade, marks) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.grade = grade;
        this.marks = marks; // Array of marks [subject1, subject2, subject3, ...]
    }

    // Calculate average marks for this student
    calculateAverage() {
        if (this.marks.length === 0) return 0;
        const sum = this.marks.reduce((acc, mark) => acc + mark, 0);
        return (sum / this.marks.length).toFixed(2);
    }

    // Display student information
    display() {
        console.log('\n' + '='.repeat(50));
        console.log(`Student ID: ${this.id}`);
        console.log(`Name: ${this.name}`);
        console.log(`Age: ${this.age}`);
        console.log(`Grade: ${this.grade}`);
        console.log(`Marks: [${this.marks.join(', ')}]`);
        console.log(`Average Marks: ${this.calculateAverage()}`);
        console.log('='.repeat(50));
    }
}

// Student Management System Class
class StudentManagementSystem {
    constructor() {
        this.students = [];
        this.filename = 'students_data.json';
    }

    // 1. Add a new student
    addStudent(id, name, age, grade, marks) {
        // Check if student ID already exists
        const existingStudent = this.students.find(s => s.id === id);
        if (existingStudent) {
            console.log(`\n❌ Error: Student with ID ${id} already exists!`);
            return false;
        }

        const student = new Student(id, name, age, grade, marks);
        this.students.push(student);
        console.log(`\n✅ Student "${name}" added successfully!`);
        return true;
    }

    // 2. Display all students
    displayAllStudents() {
        if (this.students.length === 0) {
            console.log('\n📋 No students in the system.');
            return;
        }

        console.log('\n' + '='.repeat(50));
        console.log('ALL STUDENTS');
        console.log('='.repeat(50));
        this.students.forEach((student, index) => {
            console.log(`\n${index + 1}.`);
            student.display();
        });
    }

    // 3. Search student by ID
    searchStudent(id) {
        const student = this.students.find(s => s.id === id);
        if (student) {
            console.log('\n🔍 Student Found:');
            student.display();
            return student;
        } else {
            console.log(`\n❌ Student with ID ${id} not found.`);
            return null;
        }
    }

    // 4. Update student information
    updateStudent(id, name, age, grade, marks) {
        const student = this.students.find(s => s.id === id);
        if (student) {
            if (name) student.name = name;
            if (age) student.age = age;
            if (grade) student.grade = grade;
            if (marks) student.marks = marks;
            console.log(`\n✅ Student with ID ${id} updated successfully!`);
            student.display();
            return true;
        } else {
            console.log(`\n❌ Student with ID ${id} not found.`);
            return false;
        }
    }

    // 5. Delete student by ID
    deleteStudent(id) {
        const index = this.students.findIndex(s => s.id === id);
        if (index !== -1) {
            const deletedStudent = this.students.splice(index, 1)[0];
            console.log(`\n✅ Student "${deletedStudent.name}" (ID: ${id}) deleted successfully!`);
            return true;
        } else {
            console.log(`\n❌ Student with ID ${id} not found.`);
            return false;
        }
    }

    // 6. Calculate average marks for a specific student
    calculateStudentAverage(id) {
        const student = this.students.find(s => s.id === id);
        if (student) {
            const average = student.calculateAverage();
            console.log(`\n📊 Average marks for ${student.name} (ID: ${id}): ${average}`);
            return average;
        } else {
            console.log(`\n❌ Student with ID ${id} not found.`);
            return null;
        }
    }

    // 7. Find student with highest marks
    findHighestScorer() {
        if (this.students.length === 0) {
            console.log('\n📋 No students in the system.');
            return null;
        }

        let highestStudent = this.students[0];
        let highestAverage = parseFloat(highestStudent.calculateAverage());

        this.students.forEach(student => {
            const average = parseFloat(student.calculateAverage());
            if (average > highestAverage) {
                highestAverage = average;
                highestStudent = student;
            }
        });

        console.log('\n🏆 HIGHEST SCORER:');
        highestStudent.display();
        return highestStudent;
    }

    // 8. Save students data to file
    saveToFile() {
        try {
            const data = JSON.stringify(this.students, null, 2);
            fs.writeFileSync(this.filename, data, 'utf8');
            console.log(`\n💾 Data saved successfully to ${this.filename}`);
            return true;
        } catch (error) {
            console.log(`\n❌ Error saving data: ${error.message}`);
            return false;
        }
    }

    // 9. Load students data from file
    loadFromFile() {
        try {
            if (fs.existsSync(this.filename)) {
                const data = fs.readFileSync(this.filename, 'utf8');
                const studentsData = JSON.parse(data);
                this.students = studentsData.map(s => new Student(s.id, s.name, s.age, s.grade, s.marks));
                console.log(`\n📂 Data loaded successfully from ${this.filename}`);
                console.log(`   Total students: ${this.students.length}`);
                return true;
            } else {
                console.log(`\n📂 No existing data file found. Starting fresh.`);
                return false;
            }
        } catch (error) {
            console.log(`\n❌ Error loading data: ${error.message}`);
            return false;
        }
    }

    // Get total number of students
    getTotalStudents() {
        return this.students.length;
    }
}

// Utility function to get user input
function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

// Display menu
function displayMenu() {
    console.log('\n' + '='.repeat(60));
    console.log('          STUDENT MANAGEMENT SYSTEM');
    console.log('='.repeat(60));
    console.log('1.  Add Student');
    console.log('2.  Display All Students');
    console.log('3.  Search Student by ID');
    console.log('4.  Update Student');
    console.log('5.  Delete Student');
    console.log('6.  Calculate Average Marks for a Student');
    console.log('7.  Find Highest Scorer');
    console.log('8.  Save Data to File');
    console.log('9.  Load Data from File');
    console.log('10. Exit');
    console.log('='.repeat(60));
}

// Main application function
async function main() {
    const sms = new StudentManagementSystem();
    
    console.log('\n🎓 Welcome to Student Management System!');
    
    // Try to load existing data
    sms.loadFromFile();

    let running = true;

    while (running) {
        displayMenu();
        const choice = await question('\nEnter your choice (1-10): ');

        switch (choice.trim()) {
            case '1': {
                // Add Student
                console.log('\n--- ADD NEW STUDENT ---');
                const id = await question('Enter Student ID: ');
                const name = await question('Enter Student Name: ');
                const age = parseInt(await question('Enter Student Age: '));
                const grade = await question('Enter Student Grade: ');
                const marksInput = await question('Enter Marks (comma-separated, e.g., 85,90,78): ');
                const marks = marksInput.split(',').map(m => parseFloat(m.trim()));
                
                sms.addStudent(id, name, age, grade, marks);
                break;
            }

            case '2': {
                // Display All Students
                sms.displayAllStudents();
                break;
            }

            case '3': {
                // Search Student
                const id = await question('\nEnter Student ID to search: ');
                sms.searchStudent(id);
                break;
            }

            case '4': {
                // Update Student
                console.log('\n--- UPDATE STUDENT ---');
                const id = await question('Enter Student ID to update: ');
                const student = sms.students.find(s => s.id === id);
                
                if (student) {
                    console.log('\nCurrent Details:');
                    student.display();
                    console.log('\nEnter new details (press Enter to keep current value):');
                    
                    const name = await question(`Name [${student.name}]: `);
                    const ageInput = await question(`Age [${student.age}]: `);
                    const grade = await question(`Grade [${student.grade}]: `);
                    const marksInput = await question(`Marks [${student.marks.join(',')}]: `);
                    
                    const age = ageInput ? parseInt(ageInput) : null;
                    const marks = marksInput ? marksInput.split(',').map(m => parseFloat(m.trim())) : null;
                    
                    sms.updateStudent(
                        id,
                        name || null,
                        age,
                        grade || null,
                        marks
                    );
                } else {
                    console.log(`\n❌ Student with ID ${id} not found.`);
                }
                break;
            }

            case '5': {
                // Delete Student
                const id = await question('\nEnter Student ID to delete: ');
                const confirm = await question(`Are you sure you want to delete student ${id}? (yes/no): `);
                if (confirm.toLowerCase() === 'yes' || confirm.toLowerCase() === 'y') {
                    sms.deleteStudent(id);
                } else {
                    console.log('\n❌ Deletion cancelled.');
                }
                break;
            }

            case '6': {
                // Calculate Average Marks
                const id = await question('\nEnter Student ID: ');
                sms.calculateStudentAverage(id);
                break;
            }

            case '7': {
                // Find Highest Scorer
                sms.findHighestScorer();
                break;
            }

            case '8': {
                // Save to File
                sms.saveToFile();
                break;
            }

            case '9': {
                // Load from File
                sms.loadFromFile();
                break;
            }

            case '10': {
                // Exit
                console.log('\n👋 Thank you for using Student Management System!');
                const save = await question('Do you want to save data before exiting? (yes/no): ');
                if (save.toLowerCase() === 'yes' || save.toLowerCase() === 'y') {
                    sms.saveToFile();
                }
                running = false;
                rl.close();
                break;
            }

            default:
                console.log('\n❌ Invalid choice! Please enter a number between 1 and 10.');
        }

        if (running) {
            await question('\nPress Enter to continue...');
        }
    }
}

// Run the application
main().catch(error => {
    console.error('An error occurred:', error);
    rl.close();
});
