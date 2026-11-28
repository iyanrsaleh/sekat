#include "common.hpp"

#include <fstream>
#include <iostream>
#include <iterator>
#include <sstream>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#else
#include <sys/wait.h>
#endif

namespace sekat {
namespace {

std::wstring quote(const std::filesystem::path& part) {
    std::wstring text = part.wstring();
    return L"\"" + text + L"\"";
}

#ifdef _WIN32
std::filesystem::path search_path(const wchar_t* name) {
    wchar_t found[MAX_PATH];
    DWORD length = SearchPathW(nullptr, name, nullptr, MAX_PATH, found, nullptr);
    if (length == 0 || length >= MAX_PATH) {
        return {};
    }
    return std::filesystem::path(found);
}
#endif

}  // namespace

std::filesystem::path find_php() {
#ifdef _WIN32
    auto found = search_path(L"php.exe");
    if (!found.empty()) {
        return found;
    }
    const std::filesystem::path candidates[] = {
        L"C:\\Nxserver\\bin\\php\\php.exe",
        L"C:\\php\\php.exe",
    };
    for (const auto& candidate : candidates) {
        if (std::filesystem::is_regular_file(candidate)) {
            return candidate;
        }
    }
    return {};
#else
    if (std::system("command -v php >/dev/null 2>&1") == 0) {
        return "php";
    }
    return {};
#endif
}

int run_command(const std::filesystem::path& workdir, const std::vector<std::filesystem::path>& parts, std::string* output) {
    if (parts.empty()) {
        return 1;
    }
#ifdef _WIN32
    std::wstring command;
    for (size_t i = 0; i < parts.size(); ++i) {
        if (i) {
            command.push_back(L' ');
        }
        command += quote(parts[i]);
    }
    SECURITY_ATTRIBUTES security{};
    security.nLength = sizeof(security);
    security.bInheritHandle = TRUE;
    HANDLE readPipe = nullptr;
    HANDLE writePipe = nullptr;
    if (output && !CreatePipe(&readPipe, &writePipe, &security, 0)) {
        return 1;
    }
    if (output) {
        SetHandleInformation(readPipe, HANDLE_FLAG_INHERIT, 0);
    }
    STARTUPINFOW startup{};
    startup.cb = sizeof(startup);
    if (output) {
        startup.dwFlags = STARTF_USESTDHANDLES;
        startup.hStdOutput = writePipe;
        startup.hStdError = writePipe;
        startup.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
    }
    PROCESS_INFORMATION process{};
    std::wstring mutableCommand = command;
    std::wstring directory = workdir.wstring();
    BOOL started = CreateProcessW(nullptr, mutableCommand.data(), nullptr, nullptr, output != nullptr, 0,
        nullptr, directory.c_str(), &startup, &process);
    if (writePipe) {
        CloseHandle(writePipe);
    }
    if (!started) {
        if (readPipe) {
            CloseHandle(readPipe);
        }
        return 1;
    }
    if (output) {
        char buffer[1024];
        DWORD read = 0;
        while (ReadFile(readPipe, buffer, sizeof(buffer), &read, nullptr) && read > 0) {
            output->append(buffer, read);
        }
        CloseHandle(readPipe);
    }
    WaitForSingleObject(process.hProcess, INFINITE);
    DWORD code = 1;
    GetExitCodeProcess(process.hProcess, &code);
    CloseHandle(process.hProcess);
    CloseHandle(process.hThread);
    return static_cast<int>(code);
#else
    std::string command;
    for (size_t i = 0; i < parts.size(); ++i) {
        if (i) {
            command.push_back(' ');
        }
        command += "\"" + parts[i].string() + "\"";
    }
    if (output) {
        command += " 2>&1";
        FILE* pipe = popen(("cd \"" + workdir.string() + "\" && " + command).c_str(), "r");
        if (!pipe) {
            return 1;
        }
        char buffer[1024];
        while (fgets(buffer, sizeof(buffer), pipe)) {
            output->append(buffer);
        }
        int status = pclose(pipe);
        return WIFEXITED(status) ? WEXITSTATUS(status) : 1;
    }
    std::string full = "cd \"" + workdir.string() + "\" && " + command;
    int status = std::system(full.c_str());
    return WIFEXITED(status) ? WEXITSTATUS(status) : 1;
#endif
}

int php_requirements(std::string& detail) {
    auto php = find_php();
    if (php.empty()) {
        detail = "PHP tidak ada di PATH. Sekat membutuhkan PHP 8.1 atau lebih baru.";
        return 1;
    }
    std::string version;
    int code = run_command(std::filesystem::current_path(), {php, "-r", "echo PHP_VERSION;"}, &version);
    if (code != 0 || version.empty()) {
        detail = "PHP ditemukan tetapi versinya tidak terbaca.";
        return 1;
    }
    int major = 0;
    int minor = 0;
    char dot = 0;
    std::stringstream stream(version);
    stream >> major >> dot >> minor;
    detail = php.string() + " " + version;
    if (major < 8 || (major == 8 && minor < 1)) {
        detail += " — dibutuhkan 8.1 atau lebih baru.";
        return 1;
    }
    return 0;
}

namespace {

std::string ask(const std::string& label, const std::string& fallback, bool secret) {
    std::cout << label;
    if (!fallback.empty() && !secret) {
        std::cout << " [" << fallback << "]";
    }
    std::cout << ": " << std::flush;
#ifdef _WIN32
    HANDLE input = GetStdHandle(STD_INPUT_HANDLE);
    DWORD mode = 0;
    bool hidden = secret && GetConsoleMode(input, &mode);
    if (hidden) {
        SetConsoleMode(input, mode & ~ENABLE_ECHO_INPUT);
    }
#endif
    std::string line;
    std::getline(std::cin, line);
#ifdef _WIN32
    if (hidden) {
        SetConsoleMode(input, mode);
        std::cout << "\n";
    }
#endif
    if (!line.empty() && line.back() == '\r') {
        line.pop_back();
    }
    return line.empty() ? fallback : line;
}

void upsert(std::string& text, const std::string& key, const std::string& value) {
    std::string line = key + "=" + value;
    auto start = text.find(key + "=");
    if (start == std::string::npos) {
        if (!text.empty() && text.back() != '\n') {
            text.push_back('\n');
        }
        text += line + "\n";
        return;
    }
    auto end = text.find('\n', start);
    if (end == std::string::npos) {
        text.replace(start, std::string::npos, line);
    } else {
        text.replace(start, end - start, line);
    }
}

}  // namespace

int write_env(const std::filesystem::path& project, const std::vector<std::string>& args) {
    std::string host = option(args, "--host");
    std::string port = option(args, "--port");
    std::string name = option(args, "--name");
    std::string user = option(args, "--user");
    std::string pass = option(args, "--pass");
    if (host.empty()) host = ask("Host", "127.0.0.1", false);
    if (port.empty()) port = ask("Port", "3310", false);
    if (name.empty()) name = ask("Nama basis data", folder_name(project), false);
    if (user.empty()) user = ask("Pengguna", "root", false);
    if (pass.empty()) pass = ask("Kata sandi", "", true);
    auto file = project / ".env";
    std::string text;
    if (std::filesystem::exists(file)) {
        std::ifstream input(file);
        text.assign(std::istreambuf_iterator<char>(input), std::istreambuf_iterator<char>());
    }
    upsert(text, "DB_HOST", host);
    upsert(text, "DB_PORT", port);
    upsert(text, "DB_NAME", name);
    upsert(text, "DB_USER", user);
    upsert(text, "DB_PASS", pass);
    std::ofstream output(file, std::ios::trunc);
    if (!output) {
        std::cerr << ".env tidak bisa ditulis.\n";
        return 1;
    }
    output << text;
    std::cout << ".env ditulis di " << file.string() << "\n";
    return 0;
}

int run_php_script(const std::filesystem::path& project, const std::string& script, const std::vector<std::filesystem::path>& extra) {
    auto php = find_php();
    if (php.empty()) {
        std::cerr << "PHP tidak ada di PATH. Sekat membutuhkan PHP 8.1 atau lebih baru.\n";
        return 1;
    }
    std::vector<std::filesystem::path> parts = {php};
    parts.insert(parts.end(), extra.begin(), extra.end());
    parts.push_back(project / "vendor" / "bin" / script);
    return run_command(project, parts, nullptr);
}

}  // namespace sekat
