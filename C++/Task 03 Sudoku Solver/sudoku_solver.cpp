#include <windows.h>
#include <vector>
#include <string>

// =========================================================
// CORE LOGIC LAYER
// =========================================================

class SudokuSolver {
private:
    std::vector<std::vector<int>> board;

    bool isValid(int row, int col, int num) {
        // Check row
        for (int x = 0; x < 9; x++)
            if (board[row][x] == num) return false;

        // Check column
        for (int x = 0; x < 9; x++)
            if (board[x][col] == num) return false;

        // Check 3x3 subgrid
        int startRow = row - (row % 3);
        int startCol = col - (col % 3);
        for (int i = 0; i < 3; i++)
            for (int j = 0; j < 3; j++)
                if (board[i + startRow][j + startCol] == num) return false;

        return true;
    }

    bool solveRecursive() {
        int row = -1;
        int col = -1;
        bool isEmpty = true;
        
        for (int i = 0; i < 9; i++) {
            for (int j = 0; j < 9; j++) {
                if (board[i][j] == 0) {
                    row = i;
                    col = j;
                    isEmpty = false;
                    break;
                }
            }
            if (!isEmpty) break;
        }

        if (isEmpty) return true;

        for (int num = 1; num <= 9; num++) {
            if (isValid(row, col, num)) {
                board[row][col] = num;
                if (solveRecursive()) return true;
                board[row][col] = 0;
            }
        }
        return false;
    }

public:
    SudokuSolver() : board(9, std::vector<int>(9, 0)) {}

    void setBoard(const std::vector<std::vector<int>>& newBoard) {
        board = newBoard;
    }

    std::vector<std::vector<int>> getBoard() const {
        return board;
    }

    bool solve() {
        return solveRecursive();
    }
};

// =========================================================
// PRESENTATION LAYER (GUI)
// =========================================================

namespace SudokuUI {
    HWND hCells[9][9];
    HWND hSolveBtn, hClearBtn, hStatusLabel;

    void CreateGrid(HWND hwnd) {
        int startX = 20, startY = 60;
        int cellSize = 40;
        int padding = 5;

        for (int i = 0; i < 9; ++i) {
            for (int j = 0; j < 9; ++j) {
                int x = startX + j * cellSize + (j / 3) * padding;
                int y = startY + i * cellSize + (i / 3) * padding;
                
                hCells[i][j] = CreateWindowEx(
                    WS_EX_CLIENTEDGE, "EDIT", "",
                    WS_CHILD | WS_VISIBLE | ES_CENTER | ES_NUMBER,
                    x, y, cellSize - 2, cellSize - 2,
                    hwnd, NULL, GetModuleHandle(NULL), NULL
                );
            }
        }
    }

    void ClearGrid() {
        for (int i = 0; i < 9; ++i) {
            for (int j = 0; j < 9; ++j) {
                SetWindowText(hCells[i][j], "");
            }
        }
        SetWindowText(hStatusLabel, "Ready");
    }

    void HandleSolve(HWND hwnd) {
        SudokuSolver solver;
        std::vector<std::vector<int>> currentBoard(9, std::vector<int>(9, 0));

        // Read values from UI
        for (int i = 0; i < 9; ++i) {
            for (int j = 0; j < 9; ++j) {
                char buf[10];
                GetWindowText(hCells[i][j], buf, 10);
                if (buf[0] != '\0') {
                    int val = atoi(buf);
                    if (val >= 1 && val <= 9) {
                        currentBoard[i][j] = val;
                    } else {
                        SetWindowText(hStatusLabel, "Error: Invalid input. Only numbers 1-9.");
                        return;
                    }
                }
            }
        }

        solver.setBoard(currentBoard);
        
        SetWindowText(hStatusLabel, "Solving...");
        
        // Execute Algorithm
        if (solver.solve()) {
            std::vector<std::vector<int>> solvedBoard = solver.getBoard();
            for (int i = 0; i < 9; ++i) {
                for (int j = 0; j < 9; ++j) {
                    SetWindowText(hCells[i][j], std::to_string(solvedBoard[i][j]).c_str());
                }
            }
            SetWindowText(hStatusLabel, "Solved Successfully!");
        } else {
            SetWindowText(hStatusLabel, "Error: Unsolvable Puzzle!");
        }
    }

    LRESULT CALLBACK WindowProc(HWND hwnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
        switch (uMsg) {
            case WM_CREATE: {
                HWND hTitle = CreateWindow("STATIC", "Sudoku Solver", WS_VISIBLE | WS_CHILD | SS_CENTER,
                                           0, 10, 420, 40, hwnd, NULL, NULL, NULL);

                CreateGrid(hwnd);

                int btnY = 60 + 9 * 40 + 3 * 5 + 20;

                hSolveBtn = CreateWindow("BUTTON", "Solve", WS_VISIBLE | WS_CHILD | BS_PUSHBUTTON,
                                         50, btnY, 120, 40, hwnd, (HMENU)1001, GetModuleHandle(NULL), NULL);
                
                hClearBtn = CreateWindow("BUTTON", "Clear", WS_VISIBLE | WS_CHILD | BS_PUSHBUTTON,
                                         250, btnY, 120, 40, hwnd, (HMENU)1002, GetModuleHandle(NULL), NULL);

                hStatusLabel = CreateWindow("STATIC", "Ready", WS_VISIBLE | WS_CHILD | SS_CENTER,
                                            0, btnY + 60, 420, 30, hwnd, NULL, NULL, NULL);
                break;
            }
            case WM_COMMAND: {
                if (LOWORD(wParam) == 1001) {
                    HandleSolve(hwnd);
                } else if (LOWORD(wParam) == 1002) {
                    ClearGrid();
                }
                break;
            }
            case WM_DESTROY:
                PostQuitMessage(0);
                return 0;
        }
        return DefWindowProc(hwnd, uMsg, wParam, lParam);
    }
}

// =========================================================
// APPLICATION ENTRY POINT
// =========================================================
int main() {
    HINSTANCE hInstance = GetModuleHandle(NULL);
    const char* CLASS_NAME = "Sudoku_Solver_Class";
    
    WNDCLASS wc = {0};
    wc.lpfnWndProc = SudokuUI::WindowProc;
    wc.hInstance = hInstance;
    wc.lpszClassName = CLASS_NAME;
    wc.hbrBackground = (HBRUSH)(COLOR_WINDOW);
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    
    RegisterClass(&wc);
    
    int winWidth = 435;
    int winHeight = 580;

    HWND hwnd = CreateWindowEx(
        0, CLASS_NAME, "Sudoku Solver GUI",
        WS_OVERLAPPEDWINDOW ^ WS_THICKFRAME ^ WS_MAXIMIZEBOX,
        CW_USEDEFAULT, CW_USEDEFAULT, winWidth, winHeight,
        NULL, NULL, hInstance, NULL
    );
    
    if (hwnd == NULL) return 0;
    
    ShowWindow(hwnd, SW_SHOW);
    
    MSG msg = {0};
    while (GetMessage(&msg, NULL, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }
    
    return 0;
}
