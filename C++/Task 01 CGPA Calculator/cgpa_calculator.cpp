#include <iostream>
#include <vector>
#include <string>
#include <iomanip>

using namespace std;

// Structure to hold individual course information
struct Course {
    string name;
    string grade;
    int credits;
};

// Function to convert letter grade to grade points (4.0 Scale)
double getGradePoint(const string& grade) {
    if (grade == "A+" || grade == "a+") return 4.0;
    if (grade == "A"  || grade == "a")  return 4.0;
    if (grade == "A-" || grade == "a-") return 3.7;
    if (grade == "B+" || grade == "b+") return 3.3;
    if (grade == "B"  || grade == "b")  return 3.0;
    if (grade == "B-" || grade == "b-") return 2.7;
    if (grade == "C+" || grade == "c+") return 2.3;
    if (grade == "C"  || grade == "c")  return 2.0;
    if (grade == "C-" || grade == "c-") return 1.7;
    if (grade == "D"  || grade == "d")  return 1.0;
    if (grade == "F"  || grade == "f")  return 0.0;
    return -1.0; // Invalid grade
}

// Function to get the valid number of courses from the user
int getNumberOfCourses() {
    int numCourses;
    cout << "Enter the number of courses taken this semester: ";
    while (!(cin >> numCourses) || numCourses <= 0) {
        cout << "Invalid input. Please enter a positive number: ";
        cin.clear();
        cin.ignore(10000, '\n');
    }
    return numCourses;
}

// Function to safely input details for all courses
vector<Course> inputCourseDetails(int numCourses) {
    vector<Course> courses(numCourses);
    cout << "\n--- Enter details for each course ---\n";
    cout << "Valid grades: A+, A, A-, B+, B, B-, C+, C, C-, D, F\n\n";

    for (int i = 0; i < numCourses; ++i) {
        courses[i].name = "Course " + to_string(i + 1);
        cout << courses[i].name << ":\n";
        
        while (true) {
            cout << "  Grade: ";
            cin >> courses[i].grade;
            if (getGradePoint(courses[i].grade) >= 0.0) {
                break;
            } else {
                cout << "  Invalid grade! Please enter a valid letter grade.\n";
            }
        }

        while (true) {
            cout << "  Credit hours: ";
            if (cin >> courses[i].credits && courses[i].credits > 0) {
                break;
            } else {
                cout << "  Invalid credit hours! Please enter a positive number.\n";
                cin.clear();
                cin.ignore(10000, '\n');
            }
        }
        cout << endl;
    }
    return courses;
}

// Function to calculate the total grade points for a collection of courses
double calculateTotalGradePoints(const vector<Course>& courses) {
    double total = 0.0;
    for (const auto& course : courses) {
        total += getGradePoint(course.grade) * course.credits;
    }
    return total;
}

// Function to calculate the total credits for a collection of courses
int calculateTotalCredits(const vector<Course>& courses) {
    int total = 0;
    for (const auto& course : courses) {
        total += course.credits;
    }
    return total;
}

// Function to calculate GPA
double calculateGPA(double totalGradePoints, int totalCredits) {
    if (totalCredits <= 0) return 0.0;
    return totalGradePoints / totalCredits;
}

// Function to gather previous academic record information
void getPreviousRecord(double& prevCGPA, int& prevCredits) {
    cout << "--- Previous Academic Record ---\n";
    cout << "Enter previous CGPA (enter 0 if this is your first semester): ";
    while (!(cin >> prevCGPA) || prevCGPA < 0) {
        cout << "Invalid CGPA. Try again: ";
        cin.clear();
        cin.ignore(10000, '\n');
    }

    cout << "Enter previous total credits (enter 0 if this is your first semester): ";
    while (!(cin >> prevCredits) || prevCredits < 0) {
        cout << "Invalid credits. Try again: ";
        cin.clear();
        cin.ignore(10000, '\n');
    }
}

// Function to print formatted final results to the console
void displayResults(const vector<Course>& courses, double semGPA, double overallCGPA) {
    cout << "\n====================================\n";
    cout << "            Final Results           \n";
    cout << "====================================\n";
    cout << "Individual Course Grades:\n";
    for (const auto& course : courses) {
        cout << "  " << course.name << ": " << course.grade << " (" << course.credits << " credits)\n";
    }

    cout << fixed << setprecision(2);
    cout << "\nSemester GPA: " << semGPA << "\n";
    cout << "Overall CGPA: " << overallCGPA << "\n";
    cout << "====================================\n";
}

int main() {
    cout << "====================================\n";
    cout << "          CGPA Calculator           \n";
    cout << "====================================\n\n";

    // 1. Gather input for current semester
    int numCourses = getNumberOfCourses();
    vector<Course> currentSemesterCourses = inputCourseDetails(numCourses);

    // 2. Calculate current semester stats
    double semGradePoints = calculateTotalGradePoints(currentSemesterCourses);
    int semCredits = calculateTotalCredits(currentSemesterCourses);
    double semGPA = calculateGPA(semGradePoints, semCredits);

    // 3. Gather input for previous record
    double prevCGPA;
    int prevCredits;
    getPreviousRecord(prevCGPA, prevCredits);

    // 4. Calculate overall CGPA
    int totalCredits = prevCredits + semCredits;
    double totalGradePoints = (prevCGPA * prevCredits) + semGradePoints;
    double overallCGPA = calculateGPA(totalGradePoints, totalCredits);

    // 5. Display the final results
    displayResults(currentSemesterCourses, semGPA, overallCGPA);

    return 0;
}
