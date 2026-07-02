#include <iostream>
#include <fstream>
#include <string>
#include <sstream>
#include <conio.h> // For hiding password input on Windows

using namespace std;

// A simple and deterministic string hashing function (DJB2 algorithm)
// Note: In a real production environment, use a cryptographic hash like bcrypt or SHA-256.
string hashPassword(const string& password) {
    unsigned long hash = 5381;
    for (char c : password) {
        hash = ((hash << 5) + hash) + c; // hash * 33 + c
    }
    return to_string(hash);
}

// Function to securely read password from console (hides input)
string getHiddenPassword() {
    string password = "";
    char ch;
    while ((ch = _getch()) != '\r') { // Loop until Enter is pressed
        if (ch == '\b') { // Handle backspace
            if (password.length() > 0) {
                password.pop_back();
                cout << "\b \b";
            }
        } else {
            password += ch;
            cout << '*';
        }
    }
    cout << endl;
    return password;
}

// Function to check if a username already exists in the database
bool userExists(const string& username) {
    ifstream file("database.txt");
    if (!file.is_open()) return false; // If file doesn't exist, user doesn't exist

    string line;
    while (getline(file, line)) {
        stringstream ss(line);
        string storedUser;
        getline(ss, storedUser, ':');
        if (storedUser == username) {
            return true;
        }
    }
    return false;
}

// Registration function
void registerUser() {
    string username, password;
    cout << "\n--- Registration ---\n";
    cout << "Enter new username: ";
    cin >> username;

    if (userExists(username)) {
        cout << "[!] Error: Username '" << username << "' already exists. Please choose a different one.\n";
        return;
    }

    cout << "Enter new password: ";
    password = getHiddenPassword();

    if (password.length() < 6) {
        cout << "[!] Error: Password must be at least 6 characters long for security.\n";
        return;
    }

    // Append user to database
    ofstream file("database.txt", ios::app);
    if (file.is_open()) {
        file << username << ":" << hashPassword(password) << "\n";
        file.close();
        cout << "[+] Success: Registration completed successfully!\n";
    } else {
        cout << "[!] Error: Unable to open database file.\n";
    }
}

// Login function
void loginUser() {
    string username, password;
    cout << "\n--- Login ---\n";
    cout << "Enter username: ";
    cin >> username;
    cout << "Enter password: ";
    password = getHiddenPassword();

    ifstream file("database.txt");
    if (!file.is_open()) {
        cout << "[!] Error: User database not found. Please register first.\n";
        return;
    }

    string line;
    bool found = false;

    while (getline(file, line)) {
        stringstream ss(line);
        string storedUser, storedHash;
        getline(ss, storedUser, ':');
        getline(ss, storedHash);

        if (storedUser == username) {
            found = true;
            if (storedHash == hashPassword(password)) {
                cout << "[+] Success: Identity verified. Welcome, " << username << "!\n";
            } else {
                cout << "[!] Error: Invalid password.\n";
            }
            break;
        }
    }

    if (!found) {
        cout << "[!] Error: Username not found.\n";
    }
}

int main() {
    int choice;
    do {
        cout << "\n==============================\n";
        cout << " Login and Registration System \n";
        cout << "==============================\n";
        cout << "1. Register\n";
        cout << "2. Login\n";
        cout << "3. Exit\n";
        cout << "Enter your choice: ";
        
        if (!(cin >> choice)) {
            cin.clear();
            cin.ignore(10000, '\n');
            cout << "Invalid input. Please enter a number.\n";
            continue;
        }

        switch (choice) {
            case 1:
                registerUser();
                break;
            case 2:
                loginUser();
                break;
            case 3:
                cout << "Exiting program. Goodbye!\n";
                break;
            default:
                cout << "Invalid choice. Please select 1, 2, or 3.\n";
        }
    } while (choice != 3);

    return 0;
}
