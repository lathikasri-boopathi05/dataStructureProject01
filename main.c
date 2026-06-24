#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define ROWS 5
#define COLS 5
#define MAX_BOOKINGS 100
#define MAX_MOVIES 5
#define MAX_USERS 100

// ==========================
// STRUCTURES
// ==========================
typedef struct {
    int id;
    char name[50];
    char time[20];
    float price;
} Movie;

typedef struct {
    char userName[50];
    int movieId;
    int row;
    int col;
    float amount;
} Booking;

typedef struct {
    Booking data[MAX_BOOKINGS];
    int front, rear;
} Queue;

typedef struct {
    Booking data[MAX_BOOKINGS];
    int top;
} Stack;

typedef struct {
    int id;
    char name[50];
    char phone[20];
} User;

// ==========================
// GLOBAL VARIABLES
// ==========================
Movie movies[MAX_MOVIES];
int movieCount = 3;

int seats[ROWS][COLS];

Queue bookingQueue;
Stack cancelStack;

Booking allBookings[MAX_BOOKINGS];
int bookingCount = 0;

User users[MAX_USERS];
int userCount = 0;

// ==========================
// QUEUE FUNCTIONS
// ==========================
void initQueue() {
    bookingQueue.front = 0;
    bookingQueue.rear = -1;
}

int isQueueEmpty() {
    return bookingQueue.rear < bookingQueue.front;
}

void enqueue(Booking b) {
    if (bookingQueue.rear < MAX_BOOKINGS - 1) {
        bookingQueue.rear++;
        bookingQueue.data[bookingQueue.rear] = b;
    }
}

void displayQueue() {
    if (isQueueEmpty()) {
        printf("\nNo bookings in queue.\n");
        return;
    }

    printf("\n===== BOOKING QUEUE (FIFO) =====\n");
    for (int i = bookingQueue.front; i <= bookingQueue.rear; i++) {
        printf("%d. %s -> Movie ID: %d, Seat: [%d][%d]\n",
               i - bookingQueue.front + 1,
               bookingQueue.data[i].userName,
               bookingQueue.data[i].movieId,
               bookingQueue.data[i].row,
               bookingQueue.data[i].col);
    }
}

// ==========================
// STACK FUNCTIONS
// ==========================
void initStack() {
    cancelStack.top = -1;
}

int isStackEmpty() {
    return cancelStack.top == -1;
}

void push(Booking b) {
    if (cancelStack.top < MAX_BOOKINGS - 1) {
        cancelStack.top++;
        cancelStack.data[cancelStack.top] = b;
    }
}

// ==========================
// MOVIE MODULE
// ==========================
void initMovies() {
    movies[0] = (Movie){1, "Leo", "10:00 AM", 150};
    movies[1] = (Movie){2, "Jailer", "1:00 PM", 180};
    movies[2] = (Movie){3, "Vikram", "6:00 PM", 200};
}

void displayMovies() {
    printf("\n===== MOVIE LIST =====\n");
    for (int i = 0; i < movieCount; i++) {
        printf("ID: %d | Name: %s | Time: %s | Price: Rs. %.2f\n",
               movies[i].id, movies[i].name,
               movies[i].time, movies[i].price);
    }
}

// ==========================
// SEAT MODULE
// ==========================
void initSeats() {
    for (int i = 1; i < ROWS; i++)
        for (int j = 1; j < COLS; j++)
            seats[i][j] = 0;
}

void displaySeats() {
    printf("\n===== SEAT ARRANGEMENT =====\n");
    printf("0 = Available | 1 = Booked\n\n");

    for (int i = 1; i < ROWS; i++) {
        for (int j = 1; j < COLS; j++)
            printf("%d ", seats[i][j]);
        printf("\n");
    }
}

// ==========================
// USER MODULE
// ==========================
void addUser(char name[], char phone[]) {
    users[userCount].id = userCount + 1;
    strcpy(users[userCount].name, name);
    strcpy(users[userCount].phone, phone);
    userCount++;
}

// ==========================
// SEARCH MODULE
// ==========================
void searchBookingByName() {
    char name[50];
    int found = 0;

    printf("\nEnter user name: ");
    scanf(" %[^\n]", name);

    printf("\n===== SEARCH RESULT =====\n");
    for (int i = 0; i < bookingCount; i++) {
        if (strcmp(allBookings[i].userName, name) == 0) {
            printf("User: %s | Movie ID: %d | Seat: [%d][%d] | Rs. %.2f\n",
                   allBookings[i].userName,
                   allBookings[i].movieId,
                   allBookings[i].row,
                   allBookings[i].col,
                   allBookings[i].amount);
            found = 1;
        }
    }

    if (!found)
        printf("No booking found!\n");
}

// ==========================
// SORT MODULE
// ==========================
void sortBookingsByName() {
    Booking temp;
    for (int i = 0; i < bookingCount - 1; i++) {
        for (int j = 0; j < bookingCount - i - 1; j++) {
            if (strcmp(allBookings[j].userName,
                       allBookings[j + 1].userName) > 0) {
                temp = allBookings[j];
                allBookings[j] = allBookings[j + 1];
                allBookings[j + 1] = temp;
            }
        }
    }
    printf("Sorted successfully!\n");
}

// ==========================
// PAYMENT MODULE
// ==========================
void processPayment(float amount) {
    float paid;

    printf("\n===== PAYMENT MODULE =====\n");
    printf("Amount to Pay: Rs. %.2f\n", amount);

    while (1) {
        printf("Enter amount paid: ");
        scanf("%f", &paid);

        if (paid < amount) {
            printf("Insufficient amount! Try again.\n");
        } else {
            printf("Payment Successful!\n");
            printf("Change: Rs. %.2f\n", paid - amount);
            break;
        }
    }
}

// ==========================
// BOOK SEAT
// ==========================
void bookSeat() {
    char name[50], phone[20];
    int movieId, row, col;
    float amount = 0;
    int valid = 0;

    displayMovies();

    printf("Enter your name: ");
    scanf(" %[^\n]", name);

    printf("Enter phone: ");
    scanf(" %[^\n]", phone);

    addUser(name, phone);

    printf("Enter Movie ID: ");
    scanf("%d", &movieId);

    for (int i = 0; i < movieCount; i++) {
        if (movies[i].id == movieId) {
            amount = movies[i].price;
            valid = 1;
        }
    }

    if (!valid) {
        printf("Invalid Movie ID!\n");
        return;
    }

    displaySeats();

    printf("Enter row: ");
    scanf("%d", &row);
    printf("Enter column: ");
    scanf("%d", &col);

    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
        printf("Invalid seat!\n");
        return;
    }

    if (seats[row][col] == 1) {
        printf("Seat already booked!\n");
        return;
    }

    seats[row][col] = 1;

    Booking b;
    strcpy(b.userName, name);
    b.movieId = movieId;
    b.row = row;
    b.col = col;
    b.amount = amount;

    allBookings[bookingCount++] = b;

    enqueue(b);
    push(b);

    processPayment(amount);

    printf("\nSeat booked successfully!\n");
}

// ==========================
// CANCEL BOOKING
// ==========================
void cancelBooking() {
    char name[50];
    int row, col;
    int found = 0;

    printf("\n===== CANCEL BOOKING =====\n");

    printf("Enter your name: ");
    scanf(" %[^\n]", name);

    printf("Enter row: ");
    scanf("%d", &row);

    printf("Enter column: ");
    scanf("%d", &col);

    for (int i = 0; i < bookingCount; i++) {
        if (strcmp(allBookings[i].userName, name) == 0 &&
            allBookings[i].row == row &&
            allBookings[i].col == col) {

            seats[row][col] = 0;

            printf("\nBooking cancelled successfully!\n");
            printf("Refund Amount: Rs. %.2f\n",
                   allBookings[i].amount);

            for (int j = i; j < bookingCount - 1; j++)
                allBookings[j] = allBookings[j + 1];

            bookingCount--;
            found = 1;
            break;
        }
    }

    if (!found)
        printf("No matching booking found!\n");
}

// ==========================
// DISPLAY BOOKINGS
// ==========================
void displayAllBookings() {
    if (bookingCount == 0) {
        printf("\nNo bookings available.\n");
        return;
    }

    printf("\n===== ALL BOOKINGS =====\n");
    for (int i = 0; i < bookingCount; i++) {
        printf("%d. %s | Movie %d | [%d][%d] | Rs. %.2f\n",
               i + 1,
               allBookings[i].userName,
               allBookings[i].movieId,
               allBookings[i].row,
               allBookings[i].col,
               allBookings[i].amount);
    }
}

// ==========================
// USER DISPLAY
// ==========================
void displayUsers() {
    if (userCount == 0) {
        printf("\nNo users found.\n");
        return;
    }

    printf("\n===== USER DETAILS =====\n");
    for (int i = 0; i < userCount; i++) {
        printf("ID: %d | Name: %s | Phone: %s\n",
               users[i].id,
               users[i].name,
               users[i].phone);
    }
}

// ==========================
// MENU
// ==========================
void menu() {
    printf("\n========== MOVIE THEATRE SEATING ARRANGER ==========\n");
    printf("1. Display Movies\n");
    printf("2. Display Seat Arrangement\n");
    printf("3. Book Seat\n");
    printf("4. Display Booking Queue\n");
    printf("5. Cancel Booking\n");
    printf("6. Search Booking by User Name\n");
    printf("7. Sort Bookings by User Name\n");
    printf("8. Display All Bookings Report\n");
    printf("9. Display User Details\n");
    printf("10. Exit\n");
    printf("Enter your choice: ");
}

// ==========================
// MAIN
// ==========================
int main() {
    int choice;

    initMovies();
    initSeats();
    initQueue();
    initStack();

    while (1) {
        menu();
        scanf("%d", &choice);

        switch (choice) {
            case 1: displayMovies(); break;
            case 2: displaySeats(); break;
            case 3: bookSeat(); break;
            case 4: displayQueue(); break;
            case 5: cancelBooking(); break;
            case 6: searchBookingByName(); break;
            case 7: sortBookingsByName(); break;
            case 8: displayAllBookings(); break;
            case 9: displayUsers(); break;
            case 10:
                printf("\nThank you for using Movie Theatre System!\n");
                exit(0);
            default:
                printf("\nInvalid choice!\n");
        }
    }
}