import tkinter as tk
from tkinter import messagebox

# ============================================
# DATA STRUCTURES
# ============================================

# Blueprint (Tuple)
blueprint = (
    ("Part A", 10, 1),
    ("Part B", 5, 2),
    ("Part C", 2, 10)
)

# Storage
questions = []
co_po_mapping = {}

# ============================================
# FUNCTIONS
# ============================================

def add_question():
    q = question_entry.get()
    section = section_var.get()
    co = co_entry.get()
    po = po_entry.get()

    if q == "" or section == "" or co == "" or po == "":
        messagebox.showwarning("Input Error", "Please fill all fields!")
        return

    question_data = {
        "question": q,
        "section": section,
        "co": co,
        "po": po
    }

    questions.append(question_data)
    co_po_mapping[q] = (co, po)

    messagebox.showinfo("Success", "Question Added!")

    # Clear inputs
    question_entry.delete(0, tk.END)
    co_entry.delete(0, tk.END)
    po_entry.delete(0, tk.END)


def view_questions():
    output_box.delete("1.0", tk.END)

    if not questions:
        output_box.insert(tk.END, "No questions added.\n")
        return

    for i, q in enumerate(questions, start=1):
        output_box.insert(tk.END, f"{i}. {q['question']}\n")
        output_box.insert(tk.END, f"   Section: {q['section']}\n")
        output_box.insert(tk.END, f"   CO: {q['co']} | PO: {q['po']}\n\n")


def validate_blueprint():
    output_box.delete("1.0", tk.END)

    total_marks = 0
    output_box.insert(tk.END, "Validating Blueprint...\n\n")

    for section in blueprint:
        name, num_q, marks = section
        section_total = num_q * marks
        total_marks += section_total

        output_box.insert(
            tk.END,
            f"{name}: {num_q} × {marks} = {section_total}\n"
        )

    output_box.insert(tk.END, f"\nTotal Marks = {total_marks}\n")

    if total_marks == 100:
        output_box.insert(tk.END, "✔ VALID Blueprint\n")
    else:
        output_box.insert(tk.END, "✘ INVALID Blueprint\n")


def generate_report():
    output_box.delete("1.0", tk.END)

    output_box.insert(tk.END, "===== QUESTION PAPER =====\n\n")

    for section in blueprint:
        name, num_q, marks = section
        output_box.insert(tk.END, f"{name} ({marks} Marks Each)\n")

        count = 0
        for q in questions:
            if q["section"].lower() == name.lower():
                output_box.insert(
                    tk.END,
                    f"Q: {q['question']} [{q['co']}, {q['po']}]\n"
                )
                count += 1
                if count == num_q:
                    break

        output_box.insert(tk.END, "\n")

    output_box.insert(tk.END, "===== END =====\n")


# ============================================
# GUI DESIGN
# ============================================

root = tk.Tk()
root.title("Exam Blueprint System")
root.geometry("700x600")

# Labels and Inputs
tk.Label(root, text="Question").pack()
question_entry = tk.Entry(root, width=60)
question_entry.pack()

tk.Label(root, text="Section").pack()
section_var = tk.StringVar()
section_menu = tk.OptionMenu(root, section_var, "Part A", "Part B", "Part C")
section_menu.pack()

tk.Label(root, text="Course Outcome (CO)").pack()
co_entry = tk.Entry(root)
co_entry.pack()

tk.Label(root, text="Program Outcome (PO)").pack()
po_entry = tk.Entry(root)
po_entry.pack()

# Buttons
tk.Button(root, text="Add Question", command=add_question, bg="lightgreen").pack(pady=5)
tk.Button(root, text="View Questions", command=view_questions).pack(pady=5)
tk.Button(root, text="Validate Blueprint", command=validate_blueprint).pack(pady=5)
tk.Button(root, text="Generate Question Paper", command=generate_report, bg="lightblue").pack(pady=5)

# Output Box
output_box = tk.Text(root, height=15, width=80)
output_box.pack(pady=10)

# Run GUI
root.mainloop()