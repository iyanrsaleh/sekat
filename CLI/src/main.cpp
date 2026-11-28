#include "common.hpp"

#include <chrono>
#include <cstdio>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>
#include <thread>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#include <conio.h>
#else
#include <termios.h>
#include <unistd.h>
#endif

namespace sekat {

void help() {
    std::cout
        << "Sekat " << kVersion << "\n\n"
        << "sekat init\n"
        << "    Choose a project type, then set it up in the current folder.\n"
        << "sekat install --global\n"
        << "    Install the sekat command for this user.\n"
        << "sekat install [--version 1.0.0] [--force]\n"
        << "    Download the framework into the current folder.\n"
        << "sekat version\n"
        << "sekat info\n"
        << "    Show the CLI, OS, and installed Sekat8 runtime info.\n"
        << "sekat delete\n"
        << "    Clear the entire project folder contents.\n"
        << "sekat check\n"
        << "    Check for PHP 8.1 or newer.\n"
        << "sekat db [--host H] [--port P] [--name N] [--user U] [--pass S]\n"
        << "    Write the database .env.\n"
        << "sekat migrate\n"
        << "sekat seed\n"
        << "sekat serve [--port 8123]\n"
        << "sekat purge\n"
        << "sekat test\n"
        << "sekat update\n"
        << "    Update the globally installed sekat program.\n"
        << "sekat update --project\n"
        << "    Update the framework in this folder. Existing .env and vendor/storage are kept.\n";
}

std::filesystem::path need_project() {
    auto project = find_project(std::filesystem::current_path());
    if (project.empty()) {
        std::cerr << "This folder is not a Sekat project yet. Run sekat install in an empty folder.\n";
    }
    return project;
}

std::string project_version(const std::filesystem::path& project) {
    std::ifstream input(project / "vendor" / "config" / "app.php");
    std::string text((std::istreambuf_iterator<char>(input)), std::istreambuf_iterator<char>());
    const std::string key = "'version'";
    auto at = text.find(key);
    if (at == std::string::npos) {
        return "";
    }
    at = text.find('\'', at + key.size());
    if (at == std::string::npos) {
        return "";
    }
    auto end = text.find('\'', at + 1);
    if (end == std::string::npos) {
        return "";
    }
    return text.substr(at + 1, end - at - 1);
}

int version_command() {
    std::cout << "sekat " << kVersion << "\n";
    auto project = find_project(std::filesystem::current_path());
    if (!project.empty()) {
        auto version = project_version(project);
        std::cout << "project " << (version.empty() ? "present" : version) << "\n";
    }
    return 0;
}

int check_command() {
    std::string detail;
    int code = php_requirements(detail);
    if (code == 0) {
        std::cout << detail << "\n";
    } else {
        std::cerr << detail << "\n";
    }
    return code;
}

int script_command(const std::string& script) {
    auto project = need_project();
    if (project.empty()) {
        return 1;
    }
    return run_php_script(project, script);
}

int serve_command(const std::vector<std::string>& args) {
    auto project = need_project();
    if (project.empty()) {
        return 1;
    }
    std::string port = option(args, "--port");
    if (port.empty()) {
        port = "8123";
    }
    std::cout << "http://127.0.0.1:" << port << "\n";
    return run_php_script(project, "router.php",
        {std::filesystem::path("-S"), std::filesystem::path("127.0.0.1:" + port), std::filesystem::path("-t"), std::filesystem::path(".")});
}

std::string os_name() {
#ifdef _WIN32
    return "Windows";
#elif defined(__APPLE__)
    return "macOS";
#elif defined(__linux__)
    return "Linux";
#else
    return "unknown";
#endif
}

std::string sekat8_version() {
    std::string detail;
    int code = run_command(std::filesystem::current_path(), {"sekat8", "--version"}, &detail);
    if (code == 0) {
        while (!detail.empty() && (detail.back() == '\n' || detail.back() == '\r' || detail.back() == ' ')) {
            detail.pop_back();
        }
        return detail;
    }
    return "";
}

int info_command() {
    std::cout << "sekat (CLI) " << kVersion << "\n";
    std::cout << "OS          " << os_name() << "\n";
    std::string runtime = sekat8_version();
    std::cout << "sekat8      " << (runtime.empty() ? "not installed" : runtime) << "\n";
    auto project = find_project(std::filesystem::current_path());
    if (!project.empty()) {
        auto version = project_version(project);
        std::cout << "project     " << (version.empty() ? "present" : version) << "\n";
    }
    return 0;
}

}  // namespace sekat

namespace {

void progress_bar() {
    for (int percent = 0; percent <= 100; percent += 10) {
        std::cout << "\r    Progress " << percent << "%" << std::flush;
        std::this_thread::sleep_for(std::chrono::milliseconds(80));
    }
    std::cout << "\r    Progress 100%\n";
}

enum RawKey { kKeyUp = -1, kKeyDown = -2, kKeyEnter = -3, kKeyEscape = -4 };

const char* const kTemplates[] = {
    "Aplikasi Sekat8",
    "Backend Node",
    "Backend PHP",
    "Desktop Electron",
    "Mobile React Native",
    "Website Node SSR",
    "Website Javascript",
};
constexpr int kTemplateCount = 7;

#ifdef _WIN32
int read_key() {
    HANDLE input = GetStdHandle(STD_INPUT_HANDLE);
    DWORD mode = 0;
    GetConsoleMode(input, &mode);
    SetConsoleMode(input, mode & ~(ENABLE_LINE_INPUT | ENABLE_ECHO_INPUT | ENABLE_PROCESSED_INPUT));
    int result = 0;
    for (;;) {
        INPUT_RECORD record;
        DWORD read = 0;
        if (!ReadConsoleInputA(input, &record, 1, &read) || read == 0) {
            break;
        }
        if (record.EventType != KEY_EVENT || !record.Event.KeyEvent.bKeyDown) {
            continue;
        }
        wchar_t ch = record.Event.KeyEvent.uChar.AsciiChar;
        if (ch == '\r') { result = kKeyEnter; break; }
        if (ch == 27) { result = kKeyEscape; break; }
        if (ch == 3) { result = kKeyEscape; break; }
        if (record.Event.KeyEvent.wVirtualKeyCode == VK_UP) { result = kKeyUp; break; }
        if (record.Event.KeyEvent.wVirtualKeyCode == VK_DOWN) { result = kKeyDown; break; }
    }
    SetConsoleMode(input, mode);
    return result;
}
#else
int read_key() {
    termios raw{};
    if (tcgetattr(0, &raw) != 0) {
        return kKeyEscape;
    }
    termios original = raw;
    raw.c_lflag &= ~(ICANON | ECHO);
    raw.c_cc[VMIN] = 1;
    raw.c_cc[VTIME] = 0;
    tcsetattr(0, TCSANOW, &raw);
    int result = 0;
    char c = 0;
    if (read(0, &c, 1) != 1) {
        result = kKeyEscape;
    } else if (c == '\n' || c == '\r') {
        result = kKeyEnter;
    } else if (c == 27) {
        char seq[2] = {0, 0};
        if (read(0, &seq[0], 1) == 1 && read(0, &seq[1], 1) == 1) {
            if (seq[0] == '[' && seq[1] == 'A') result = kKeyUp;
            else if (seq[0] == '[' && seq[1] == 'B') result = kKeyDown;
            else result = kKeyEscape;
        } else {
            result = kKeyEscape;
        }
    } else {
        result = static_cast<unsigned char>(c);
    }
    tcsetattr(0, TCSANOW, &original);
    return result;
}
#endif

void render_menu(int selected) {
    std::cout << "\033[" << kTemplateCount << "F";
    for (int i = 0; i < kTemplateCount; ++i) {
        std::cout << (i == selected ? " -> " : "    ")
                  << (i + 1) << ". " << kTemplates[i] << "\033[K\n";
    }
    std::cout << std::flush;
}

void render_menu_items(const std::vector<std::string>& items, int selected) {
    std::cout << "\033[" << items.size() << "F";
    for (size_t i = 0; i < items.size(); ++i) {
        std::cout << (static_cast<int>(i) == selected ? " -> " : "    ")
                  << (i + 1) << ". " << items[i] << "\033[K\n";
    }
    std::cout << std::flush;
}

// Menu arrow-key generik: kembalikan indeks terpilih, atau -1 bila dibatalkan.
int menu_select(const std::vector<std::string>& items, const std::string& title) {
    if (items.empty()) {
        return -1;
    }
    std::cout << title << "\n";
    for (size_t i = 0; i < items.size(); ++i) {
        std::cout << "    " << (i + 1) << ". " << items[i] << "\n";
    }
    std::cout << "Navigate with the up/down arrow keys, then press Enter (Esc to cancel):\n";

    int selected = 0;
    render_menu_items(items, selected);
    for (;;) {
        int key = read_key();
        if (key == kKeyUp && selected > 0) {
            --selected;
            render_menu_items(items, selected);
        } else if (key == kKeyDown && selected < static_cast<int>(items.size()) - 1) {
            ++selected;
            render_menu_items(items, selected);
        } else if (key == kKeyEscape) {
            std::cout << "Cancelled.\n";
            return -1;
        } else if (key == kKeyEnter) {
            return selected;
        }
    }
}

}  // namespace

int init_command() {
    std::cout << "sekat init\n";
    std::cout << "Choose a template with the up/down arrow keys, then press Enter (Esc to cancel):\n";
    for (int i = 0; i < kTemplateCount; ++i) {
        std::cout << "    " << (i + 1) << ". " << kTemplates[i] << "\n";
    }

    int selected = 0;
    render_menu(selected);
    for (;;) {
        int key = read_key();
        if (key == kKeyUp && selected > 0) {
            --selected;
            render_menu(selected);
        } else if (key == kKeyDown && selected < kTemplateCount - 1) {
            ++selected;
            render_menu(selected);
        } else if (key == kKeyEscape) {
            std::cout << "Cancelled.\n";
            return 1;
        } else if (key == kKeyEnter) {
            break;
        }
    }

    int choice = selected + 1;
    switch (choice) {
        case 3: {
            std::cout << "Backend PHP: running sekat install (downloading the PHP framework)...\n";
            progress_bar();
            return sekat::install_project({});
        }
        case 4: {
            std::cout << "Desktop Electron: preparing template...\n";
            progress_bar();
            return sekat::install_template("electron", std::filesystem::current_path());
        }
        case 5: {
            std::cout << "Mobile React Native: preparing template...\n";
            progress_bar();
            return sekat::install_template("reactnative", std::filesystem::current_path());
        }
        case 6: {
            std::cout << "Website Node SSR: preparing template...\n";
            progress_bar();
            return sekat::install_template("nodejs", std::filesystem::current_path());
        }
        case 7: {
            std::cout << "Website Javascript: preparing template...\n";
            progress_bar();
            return sekat::install_template("javascript", std::filesystem::current_path());
        }
        case 1:
        case 2:
            std::cout << kTemplates[choice - 1] << ": this template is not available yet.\n";
            return 1;
        default:
            return 1;
    }
}

int delete_command() {
    std::filesystem::path cwd = std::filesystem::current_path();
    std::error_code ec;

    // Pengaman: proteksi folder SOURCE framework berdasarkan nama, bukan seluruh
    // D:\SekatFramework. Proyek buatan user (mis. D:\SekatFramework\Leb) boleh dihapus.
    static const char* const kProtectedDirs[] = {
        "Sekat8", "CLI", "electron", "javascript", "nodejs", "reactnative", "Landing",
    };
    std::error_code canonEc;
    std::filesystem::path cwdCanon = std::filesystem::canonical(cwd, canonEc);
    if (canonEc) {
        std::cerr << "Cannot read this folder: " << canonEc.message() << "\n";
        return 1;
    }
    for (const auto& part : cwdCanon) {
        std::string name = part.string();
        for (const char* protectedDir : kProtectedDirs) {
            // Compare case-insensitively (Windows)
            if (name.size() == std::strlen(protectedDir)) {
                bool same = true;
                for (size_t i = 0; i < name.size(); ++i) {
                    char a = name[i], b = protectedDir[i];
                    if (a >= 'A' && a <= 'Z') a = static_cast<char>(a - 'A' + 'a');
                    if (b >= 'A' && b <= 'Z') b = static_cast<char>(b - 'A' + 'a');
                    if (a != b) { same = false; break; }
                }
                if (same) {
                    std::cerr << "Danger: \"" << name
                              << "\" is a framework source folder and cannot be deleted.\n";
                    return 1;
                }
            }
        }
    }

    if (!std::filesystem::exists(cwd) || !std::filesystem::is_directory(cwd)) {
        std::cerr << "This folder is not valid.\n";
        return 1;
    }

    // Count folder contents for the summary
    size_t files = 0, dirs = 0;
    for (const auto& entry : std::filesystem::recursive_directory_iterator(cwd)) {
        if (entry.is_directory(ec)) ++dirs; else ++files;
    }
    std::cout << "Project folder : " << cwd.string() << "\n";
    std::cout << "Contents       : " << files << " files, " << dirs << " folders\n";
    std::cout << "sekat delete will DELETE EVERYTHING INSIDE this folder (the project folder itself is kept).\n";
    std::cout << "This action cannot be undone.\n";
    std::cout << "Type \"y\" to continue: " << std::flush;

    std::string answer;
    if (!std::getline(std::cin, answer)) {
        std::cout << "Cancelled.\n";
        return 1;
    }
    if (answer != "y" && answer != "Y") {
        std::cout << "Cancelled.\n";
        return 0;
    }

    // Hapus seluruh ISI folder proyek, tetapi folder proyek itu sendiri tetap ada.
    // Cukup remove_all setiap entri di dalam cwd (tidak menghapus cwd itu sendiri).
    std::error_code removeEc;
    size_t removed = 0;
    for (const auto& entry : std::filesystem::directory_iterator(cwd)) {
        uintmax_t n = std::filesystem::remove_all(entry.path(), removeEc);
        if (!removeEc) {
            ++removed;
            (void)n;
        } else {
            std::cerr << "Failed to delete " << entry.path().filename().string()
                      << ": " << removeEc.message() << "\n";
        }
    }
    std::cout << removed << " items deleted. The project folder has been cleared; the folder itself is kept.\n";
    return 0;
}

int main(int argc, char** argv) {
    std::vector<std::string> args;
    for (int i = 1; i < argc; ++i) {
        args.emplace_back(argv[i]);
    }
    if (args.empty() || args[0] == "help" || args[0] == "--help" || args[0] == "-h") {
        sekat::help();
        return 0;
    }
    const std::string command = args[0];
    if (command == "init") {
        return init_command();
    }
    if (command == "delete") {
        return delete_command();
    }
    if (command == "version" || command == "--version") {
        return sekat::version_command();
    }
    if (command == "info") {
        return sekat::info_command();
    }
    if (command == "install" || command == "instal") {
        if (sekat::flag(args, "--global")) {
            return sekat::install_global();
        }
        return sekat::install_project(args);
    }
    if (command == "check") {
        return sekat::check_command();
    }
    if (command == "db") {
        auto project = sekat::need_project();
        return project.empty() ? 1 : sekat::write_env(project, args);
    }
    if (command == "migrate") {
        return sekat::script_command("migrate.php");
    }
    if (command == "seed") {
        return sekat::script_command("seed.php");
    }
    if (command == "serve") {
        return sekat::serve_command(args);
    }
    if (command == "purge") {
        return sekat::script_command("purge.php");
    }
    if (command == "test") {
        return sekat::script_command("test.php");
    }
    if (command == "update") {
        if (sekat::flag(args, "--project")) {
            return sekat::update_project();
        }
        return sekat::update_tool();
    }
    std::cerr << "Unknown command. Run sekat help.\n";
    return 1;
}
