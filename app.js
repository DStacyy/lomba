/* FILE SYSTEM */
let files = {
    "main.js": "console.log('Hello from IDE SIM');"
};

let currentFile = "main.js";

/* INIT */
window.onload = () => {
    updateFileList();
    openFile("main.js");
};

/* UPDATE FILE SIDEBAR */
function updateFileList() {
    const list = document.getElementById("fileList");
    list.innerHTML = "";

    Object.keys(files).forEach(f => {
        const li = document.createElement("li");
        li.textContent = f;

        if (f === currentFile) li.classList.add("active");

        li.onclick = () => openFile(f);

        list.appendChild(li);
    });
}

/* OPEN FILE */
function openFile(name) {
    currentFile = name;
    document.getElementById("filenameBar").textContent = name;
    document.getElementById("editor").innerText = files[name];

    updateFileList();
    updateHighlight();
    updateLineNumbers();
}

/* ADD FILE */
document.getElementById("addFileBtn").onclick = () => {
    let name = prompt("File name:");
    if (!name) return;
    if (files[name]) return alert("File already exists!");

    files[name] = "";
    openFile(name);
};

/* EDITOR & HIGHLIGHT */
const editor = document.getElementById("editor");
const highlightLayer = document.getElementById("highlightLayer");
const lineNumbers = document.getElementById("lineNumbers");

/* SYNTAX HIGHLIGHTER */
function highlightCode(text) {
    return text
        .replace(/(\".*?\"|\'.*?\')/g, `<span style="color:#ce9178">$1</span>`)
        .replace(/\b(function|let|const|var|return|for|while|if|else)\b/g, `<span style="color:#569cd6">$1</span>`)
        .replace(/\b([0-9]+)\b/g, `<span style="color:#b5cea8">$1</span>`)
        .replace(/\b(console)\b/g, `<span style="color:#4fc1ff">$1</span>`);
}

function updateHighlight() {
    const text = editor.innerText;
    highlightLayer.innerHTML = highlightCode(text);
}

/* LINE NUMBERS */
function updateLineNumbers() {
    const lines = editor.innerText.split("\n").length;
    let result = "";
    for (let i = 1; i <= lines; i++) result += i + "\n";
    lineNumbers.textContent = result;
}

/* HANDLE INPUT */
editor.addEventListener("input", () => {
    files[currentFile] = editor.innerText;
    updateHighlight();
    updateLineNumbers();
});

/* SCROLL SYNC */
editor.addEventListener("scroll", () => {
    lineNumbers.scrollTop = editor.scrollTop;
    highlightLayer.scrollTop = editor.scrollTop;
});

/* AUTOCOMPLETE */
const suggestionWords = [
    "console", "log", "function", "let", "const", "var",
    "return", "for", "while", "if", "else", "true", "false"
];

const ac = document.getElementById("autocomplete");

editor.addEventListener("keyup", (e) => {
    const text = editor.innerText;
    const caretPos = window.getSelection().focusOffset;

    const word = getCurrentWord();
    if (!word) return ac.classList.add("hidden");

    const match = suggestionWords.filter(w => w.startsWith(word));
    if (!match.length) return ac.classList.add("hidden");

    showAutocomplete(match);
});

function getCurrentWord() {
    const sel = window.getSelection();
    if (!sel.rangeCount) return "";

    const range = sel.getRangeAt(0);
    const text = range.startContainer.textContent;
    if (!text) return "";

    let i = range.startOffset - 1;
    let word = "";
    while (i >= 0 && /\w/.test(text[i])) {
        word = text[i] + word;
        i--;
    }
    return word;
}

function showAutocomplete(list) {
    ac.innerHTML = "";
    list.forEach(w => {
        const div = document.createElement("div");
        div.textContent = w;
        div.onclick = () => insertWord(w);
        ac.appendChild(div);
    });
    ac.classList.remove("hidden");

    // position near cursor
    const rect = editor.getBoundingClientRect();
    ac.style.top = (rect.top + 30) + "px";
    ac.style.left = (rect.left + 60) + "px";
}

function insertWord(word) {
    const range = window.getSelection().getRangeAt(0);
    let node = range.startContainer;

    let text = node.textContent;
    let offset = range.startOffset;

    let start = offset - 1;
    while (start >= 0 && /\w/.test(text[start])) start--;

    let before = text.substring(0, start + 1);
    let after = text.substring(offset);

    node.textContent = before + word + after;

    ac.classList.add("hidden");
    updateHighlight();
    updateLineNumbers();
}

/* RUN BUTTON */
document.getElementById("runBtn").onclick = () => {
    const terminal = document.getElementById("terminal");
    terminal.textContent = "Running " + currentFile + "...\n";

    console._log = console.log;
    console.log = (...msg) => {
        terminal.textContent += msg.join(" ") + "\n";
    };

    try {
        new Function(files[currentFile])();
    } catch (err) {
        terminal.textContent += "[ERROR] " + err + "\n";
    }

    console.log = console._log;
};
