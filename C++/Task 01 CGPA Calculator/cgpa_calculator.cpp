#include <iostream>
#include <vector>
#include <string>
#include <iomanip>

using namespace std;

// Structure to hold individual course information
struct Course {
    string name;
    double grade;
    int credits;
};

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
    cout << "Enter grades as numbers on a 4.0 scale (e.g., 3.22, 3.5, 4.0)\n\n";

    for (int i = 0; i < numCourses; ++i) {
        courses[i].name = "Course " + to_string(i + 1);
        cout << courses[i].name << ":\n";
        
        while (true) {
            cout << "  Grade (0.0 - 4.0): ";
            if (cin >> courses[i].grade && courses[i].grade >= 0.0 && courses[i].grade <= 4.0) {
                break;
            } else {
                cout << "  Invalid grade! Please enter a number between 0.0 and 4.0.\n";
                cin.clear();
                cin.ignore(10000, '\n');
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
        total += course.grade * course.credits;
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
void getPreviousRecord(vector<pair<double, int>>& previousSemesters, double& totalPrevGradePoints, int& totalPrevCredits) {
    cout << "\n--- Previous Academic Record ---\n";
    int numPrevSemesters;
    cout << "How many previous semesters? ";
    while (!(cin >> numPrevSemesters) || numPrevSemesters < 0) {
        cout << "Invalid input. Please enter a non-negative number: ";
        cin.clear();
        cin.ignore(10000, '\n');
    }

    totalPrevGradePoints = 0.0;
    totalPrevCredits = 0;

    for (int i = 0; i < numPrevSemesters; ++i) {
        double semGPA;
        int credits;

        cout << "\nSemester " << (i + 1) << ":\n";
        
        while (true) {
            cout << "  Previous GPA (0.0 - 4.0): ";
            if (cin >> semGPA && semGPA >= 0.0 && semGPA <= 4.0) {
                break;
            } else {
                cout << "  Invalid GPA! Please enter a number between 0.0 and 4.0.\n";
                cin.clear();
                cin.ignore(10000, '\n');
            }
        }

        while (true) {
            cout << "  Credit Hours: ";
            if (cin >> credits && credits > 0) {
                break;
            } else {
                cout << "  Invalid credit hours! Please enter a positive number.\n";
                cin.clear();
                cin.ignore(10000, '\n');
            }
        }

        previousSemesters.push_back({semGPA, credits});
        totalPrevGradePoints += semGPA * credits;
        totalPrevCredits += credits;
    }
}

// Function to print formatted final results to the console
void displayResults(const vector<Course>& courses, double semGPA, double overallCGPA) {
    cout << "\n====================================\n";
    cout << "            Final Results           \n";
    cout << "====================================\n";
    cout << "Individual Course Grades:\n";
    cout << fixed << setprecision(2);
    for (const auto& course : courses) {
        cout << "  " << course.name << ": " << course.grade << " (" << course.credits << " credits)\n";
    }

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

    // 3. Gather input for previous semesters
    vector<pair<double, int>> previousSemesters;
    double totalPrevGradePoints;
    int totalPrevCredits;
    getPreviousRecord(previousSemesters, totalPrevGradePoints, totalPrevCredits);

    // 4. Calculate overall CGPA
    int totalCredits = totalPrevCredits + semCredits;
    double totalGradePoints = totalPrevGradePoints + semGradePoints;
    double overallCGPA = calculateGPA(totalGradePoints, totalCredits);

    // 5. Display the final results
    displayResults(currentSemesterCourses, semGPA, overallCGPA);

    return 0;
}
