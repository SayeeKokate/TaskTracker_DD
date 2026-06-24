let tasks = JSON.parse(
    localStorage.getItem("tasks")
) || [];

let filter = "all";

let draggedTaskId = null;
let touchDraggedId = null;

const form =
    document.getElementById("task-form");

const input =
    document.getElementById("task-title");

const list =
    document.getElementById("task-list");

form.addEventListener("submit", (e) => {

    e.preventDefault();

    if (!input.value.trim()) return;

    tasks.push({
        id: Date.now().toString(),
        title: input.value.trim(),
        completed: false
    });

    input.value = "";

    sync();
});

function sync() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

    render();
}

function render() {

    list.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        if (filter === "pending") {
            return !task.completed;
        }

        if (filter === "completed") {
            return task.completed;
        }

        return true;
    });

    filteredTasks.forEach(task => {

        const row =
            document.createElement("div");

        row.className =
            `task-item ${task.completed ? "completed" : ""}`;

        row.draggable = true;

        row.dataset.id = task.id;

        row.innerHTML = `
            <div class="task-left">
                <input
                    type="checkbox"
                    ${task.completed ? "checked" : ""}
                >
                <span>${task.title}</span>
            </div>

            <button class="delete-btn">
                Delete
            </button>
        `;

        const checkbox =
            row.querySelector("input");

        checkbox.onclick = () => {

            task.completed =
                !task.completed;

            sync();
        };

        const deleteBtn =
            row.querySelector(".delete-btn");

        deleteBtn.onclick = () => {

            tasks = tasks.filter(
                t => t.id !== task.id
            );

            sync();
        };

        row.addEventListener(
            "dragstart",
            () => {

                draggedTaskId =
                    task.id;

                row.classList.add(
                    "dragging"
                );
            }
        );

        row.addEventListener(
            "dragend",
            () => {

                row.classList.remove(
                    "dragging"
                );
            }
        );

        row.addEventListener(
            "dragover",
            (e) => {

                e.preventDefault();

                row.classList.add(
                    "drag-over"
                );
            }
        );

        row.addEventListener(
            "dragleave",
            () => {

                row.classList.remove(
                    "drag-over"
                );
            }
        );

        row.addEventListener(
            "drop",
            (e) => {

                e.preventDefault();

                row.classList.remove(
                    "drag-over"
                );

                if (
                    draggedTaskId === null ||
                    draggedTaskId === task.id
                ) {
                    return;
                }

                const draggedIndex =
                    tasks.findIndex(
                        t =>
                            t.id ===
                            draggedTaskId
                    );

                const targetIndex =
                    tasks.findIndex(
                        t =>
                            t.id ===
                            task.id
                    );

                const movedTask =
                    tasks.splice(
                        draggedIndex,
                        1
                    )[0];

                tasks.splice(
                    targetIndex,
                    0,
                    movedTask
                );

                sync();
            }
        );

        row.addEventListener(
            "touchstart",
            () => {

                touchDraggedId =
                    task.id;
            }
        );

        row.addEventListener(
            "touchend",
            (e) => {

                const touch =
                    e.changedTouches[0];

                const target =
                    document.elementFromPoint(
                        touch.clientX,
                        touch.clientY
                    );

                const targetRow =
                    target?.closest(
                        ".task-item"
                    );

                if (
                    !targetRow ||
                    !touchDraggedId
                ) {
                    return;
                }

                const sourceIndex =
                    tasks.findIndex(
                        t =>
                            t.id ===
                            touchDraggedId
                    );

                const targetIndex =
                    tasks.findIndex(
                        t =>
                            t.id ===
                            targetRow.dataset.id
                    );

                if (
                    sourceIndex ===
                    targetIndex
                ) {
                    return;
                }

                const movedTask =
                    tasks.splice(
                        sourceIndex,
                        1
                    )[0];

                tasks.splice(
                    targetIndex,
                    0,
                    movedTask
                );

                sync();

                touchDraggedId =
                    null;
            }
        );

        list.appendChild(row);
    });
}

document
    .querySelectorAll(".filter-btn")
    .forEach(btn => {

        btn.onclick = (e) => {

            document
                .querySelectorAll(
                    ".filter-btn"
                )
                .forEach(button => {

                    button.classList.remove(
                        "active"
                    );
                });

            e.target.classList.add(
                "active"
            );

            filter =
                e.target.dataset.filter;

            render();
        };
    });

render();