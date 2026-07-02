#include <iostream>
#include <vector>
#include <string>
#include <ctime>
#include <iomanip>

using namespace std;

class Transaction {
public:
    string date;
    string type;
    double amount;
    string description;

    Transaction(string t_type, double t_amount, string t_description) {
        type = t_type;
        amount = t_amount;
        description = t_description;
        
        time_t now = time(0);
        char* dt = ctime(&now);
        string dateStr(dt);
        if(!dateStr.empty() && dateStr.back() == '\n') dateStr.pop_back();
        date = dateStr;
    }

    void display() const {
        cout << "[" << date << "] " << type << " | Amount: $" << fixed << setprecision(2) << amount 
             << " | " << description << endl;
    }
};

class Account {
private:
    int accountNumber;
    int customerID;
    double balance;
    vector<Transaction> transactionHistory;

public:
    Account(int accNum, int custID, double initialBalance = 0.0) {
        accountNumber = accNum;
        customerID = custID;
        balance = initialBalance;
        if (initialBalance > 0) {
            transactionHistory.push_back(Transaction("Deposit", initialBalance, "Initial Deposit"));
        }
    }

    int getAccountNumber() const { return accountNumber; }
    int getCustomerID() const { return customerID; }
    double getBalance() const { return balance; }

    void deposit(double amount) {
        if (amount > 0) {
            balance += amount;
            transactionHistory.push_back(Transaction("Deposit", amount, "Account Deposit"));
            cout << "Successfully deposited $" << amount << "." << endl;
        } else {
            cout << "Invalid deposit amount." << endl;
        }
    }

    bool withdraw(double amount) {
        if (amount > 0 && amount <= balance) {
            balance -= amount;
            transactionHistory.push_back(Transaction("Withdrawal", amount, "Account Withdrawal"));
            cout << "Successfully withdrew $" << amount << "." << endl;
            return true;
        } else {
            cout << "Invalid withdrawal amount or insufficient balance." << endl;
            return false;
        }
    }

    void addTransferTransaction(string type, double amount, string description) {
        if(type == "Transfer Out") {
            balance -= amount;
        } else if (type == "Transfer In") {
            balance += amount;
        }
        transactionHistory.push_back(Transaction(type, amount, description));
    }

    void displayAccountInfo() const {
        cout << "Account Number: " << accountNumber << " | Balance: $" << fixed << setprecision(2) << balance << endl;
    }

    void displayTransactionHistory() const {
        cout << "\n--- Transaction History for Account " << accountNumber << " ---" << endl;
        if (transactionHistory.empty()) {
            cout << "No transactions found." << endl;
        } else {
            for (const auto& txn : transactionHistory) {
                txn.display();
            }
        }
    }
};

class Customer {
private:
    int customerID;
    string name;
    string email;
    string phoneNumber;

public:
    Customer(int id, string n, string e, string phone) : customerID(id), name(n), email(e), phoneNumber(phone) {}

    int getCustomerID() const { return customerID; }
    string getName() const { return name; }

    void displayCustomerInfo() const {
        cout << "Customer ID: " << customerID << " | Name: " << name 
             << " | Email: " << email << " | Phone: " << phoneNumber << endl;
    }
};

class BankingSystem {
private:
    vector<Customer> customers;
    vector<Account> accounts;
    int nextCustomerID;
    int nextAccountNumber;

public:
    BankingSystem() {
        nextCustomerID = 101;
        nextAccountNumber = 10001;
    }

    void createCustomer() {
        string name, email, phone;
        cout << "\n--- Create New Customer ---" << endl;
        cout << "Enter Name: ";
        cin.ignore();
        getline(cin, name);
        cout << "Enter Email: ";
        cin >> email;
        cout << "Enter Phone: ";
        cin >> phone;

        Customer newCustomer(nextCustomerID++, name, email, phone);
        customers.push_back(newCustomer);
        cout << "Customer created successfully! Customer ID is " << newCustomer.getCustomerID() << endl;
    }

    void createAccount() {
        int custID;
        double initialDeposit;
        cout << "\n--- Create New Account ---" << endl;
        cout << "Enter Customer ID: ";
        cin >> custID;

        bool customerFound = false;
        for (const auto& c : customers) {
            if (c.getCustomerID() == custID) {
                customerFound = true;
                break;
            }
        }

        if (!customerFound) {
            cout << "Customer not found!" << endl;
            return;
        }

        cout << "Enter Initial Deposit Amount: $";
        cin >> initialDeposit;

        if (initialDeposit < 0) {
            cout << "Initial deposit cannot be negative." << endl;
            return;
        }

        Account newAccount(nextAccountNumber++, custID, initialDeposit);
        accounts.push_back(newAccount);
        cout << "Account created successfully! Account Number is " << newAccount.getAccountNumber() << endl;
    }

    Account* findAccount(int accNum) {
        for (auto& acc : accounts) {
            if (acc.getAccountNumber() == accNum) {
                return &acc;
            }
        }
        return nullptr;
    }

    void deposit() {
        int accNum;
        double amount;
        cout << "\n--- Deposit Funds ---" << endl;
        cout << "Enter Account Number: ";
        cin >> accNum;

        Account* acc = findAccount(accNum);
        if (acc) {
            cout << "Enter Amount to Deposit: $";
            cin >> amount;
            acc->deposit(amount);
        } else {
            cout << "Account not found!" << endl;
        }
    }

    void withdraw() {
        int accNum;
        double amount;
        cout << "\n--- Withdraw Funds ---" << endl;
        cout << "Enter Account Number: ";
        cin >> accNum;

        Account* acc = findAccount(accNum);
        if (acc) {
            cout << "Enter Amount to Withdraw: $";
            cin >> amount;
            acc->withdraw(amount);
        } else {
            cout << "Account not found!" << endl;
        }
    }

    void transfer() {
        int fromAccNum, toAccNum;
        double amount;
        cout << "\n--- Transfer Funds ---" << endl;
        cout << "Enter Sender Account Number: ";
        cin >> fromAccNum;
        cout << "Enter Receiver Account Number: ";
        cin >> toAccNum;

        if (fromAccNum == toAccNum) {
            cout << "Cannot transfer to the same account!" << endl;
            return;
        }

        Account* fromAcc = findAccount(fromAccNum);
        Account* toAcc = findAccount(toAccNum);

        if (fromAcc && toAcc) {
            cout << "Enter Amount to Transfer: $";
            cin >> amount;
            
            if (amount > 0 && fromAcc->getBalance() >= amount) {
                fromAcc->addTransferTransaction("Transfer Out", amount, "To A/C " + to_string(toAccNum));
                toAcc->addTransferTransaction("Transfer In", amount, "From A/C " + to_string(fromAccNum));
                cout << "Successfully transferred $" << amount << " to Account " << toAccNum << "." << endl;
            } else {
                cout << "Invalid transfer amount or insufficient balance." << endl;
            }
        } else {
            cout << "One or both accounts not found!" << endl;
        }
    }

    void viewAccountDetails() {
        int accNum;
        cout << "\n--- View Account Details ---" << endl;
        cout << "Enter Account Number: ";
        cin >> accNum;

        Account* acc = findAccount(accNum);
        if (acc) {
            acc->displayAccountInfo();
            // Find and display customer info
            for (const auto& c : customers) {
                if (c.getCustomerID() == acc->getCustomerID()) {
                    cout << "Owned by: ";
                    c.displayCustomerInfo();
                    break;
                }
            }
            acc->displayTransactionHistory();
        } else {
            cout << "Account not found!" << endl;
        }
    }

    void listAllCustomers() {
        cout << "\n--- All Customers ---" << endl;
        if (customers.empty()) {
            cout << "No customers found." << endl;
            return;
        }
        for (const auto& c : customers) {
            c.displayCustomerInfo();
        }
    }
};

int main() {
    BankingSystem bank;
    int choice;

    while (true) {
        cout << "\n===================================" << endl;
        cout << "       Banking System Menu       " << endl;
        cout << "===================================" << endl;
        cout << "1. Create New Customer" << endl;
        cout << "2. Create New Account" << endl;
        cout << "3. Deposit Funds" << endl;
        cout << "4. Withdraw Funds" << endl;
        cout << "5. Transfer Funds" << endl;
        cout << "6. View Account Details & Transactions" << endl;
        cout << "7. List All Customers" << endl;
        cout << "8. Exit" << endl;
        cout << "Enter your choice: ";
        
        if (!(cin >> choice)) {
            cout << "Invalid input. Please enter a number." << endl;
            cin.clear();
            cin.ignore(10000, '\n');
            continue;
        }

        switch (choice) {
            case 1: bank.createCustomer(); break;
            case 2: bank.createAccount(); break;
            case 3: bank.deposit(); break;
            case 4: bank.withdraw(); break;
            case 5: bank.transfer(); break;
            case 6: bank.viewAccountDetails(); break;
            case 7: bank.listAllCustomers(); break;
            case 8: 
                cout << "Exiting the system. Thank you!" << endl;
                return 0;
            default:
                cout << "Invalid choice. Please try again." << endl;
        }
    }
    return 0;
}
