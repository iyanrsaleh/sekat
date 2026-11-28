#include "common.hpp"

#include <algorithm>
#include <cctype>
#include <cstdlib>
#include <fstream>
#include <iostream>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#else
#include <unistd.h>
#include <limits.h>
#endif

namespace sekat {

std::string option(const std::vector<std::string>& args, const std::string& name) {
    for (size_t i = 0; i + 1 < args.size(); ++i) {
        if (args[i] == name) {
            return args[i + 1];
        }
    }
    const std::string prefix = name + "=";
    for (const auto& arg : args) {
        if (arg.rfind(prefix, 0) == 0) {
            return arg.substr(prefix.size());
        }
    }
    return "";
}

bool flag(const std::vector<std::string>& args, const std::string& name) {
    return std::find(args.begin(), args.end(), name) != args.end();
}

std::filesystem::path executable_path() {
#ifdef _WIN32
    std::wstring buffer(32768, L'\0');
    DWORD length = GetModuleFileNameW(nullptr, buffer.data(), static_cast<DWORD>(buffer.size()));
    buffer.resize(length);
    return std::filesystem::path(buffer);
#else
    char buffer[PATH_MAX];
    ssize_t length = readlink("/proc/self/exe", buffer, sizeof(buffer) - 1);
    if (length < 0) {
        return std::filesystem::current_path() / "sekat";
    }
    buffer[length] = '\0';
    return std::filesystem::path(buffer);
#endif
}

std::filesystem::path global_dir() {
#ifdef _WIN32
    wchar_t local[MAX_PATH];
    DWORD length = GetEnvironmentVariableW(L"LOCALAPPDATA", local, MAX_PATH);
    std::filesystem::path base = length > 0 && length < MAX_PATH
        ? std::filesystem::path(local)
        : std::filesystem::temp_directory_path();
    return base / "Sekat" / "bin";
#else
    const char* home = std::getenv("HOME");
    std::filesystem::path base = home ? std::filesystem::path(home) : std::filesystem::current_path();
    return base / ".local" / "bin";
#endif
}

#ifdef _WIN32
bool add_user_path(const std::filesystem::path& directory) {
    HKEY key = nullptr;
    if (RegOpenKeyExW(HKEY_CURRENT_USER, L"Environment", 0, KEY_QUERY_VALUE | KEY_SET_VALUE, &key) != ERROR_SUCCESS) {
        return false;
    }
    DWORD type = REG_SZ;
    DWORD size = 0;
    RegQueryValueExW(key, L"Path", nullptr, &type, nullptr, &size);
    std::wstring value(size / sizeof(wchar_t), L'\0');
    if (size > 0) {
        RegQueryValueExW(key, L"Path", nullptr, &type, reinterpret_cast<BYTE*>(value.data()), &size);
        if (!value.empty() && value.back() == L'\0') {
            value.pop_back();
        }
    }
    std::wstring dir = directory.wstring();
    while (!dir.empty() && (dir.back() == L'\\' || dir.back() == L'/')) {
        dir.pop_back();
    }
    auto contains = false;
    size_t start = 0;
    while (start <= value.size()) {
        size_t end = value.find(L';', start);
        if (end == std::wstring::npos) {
            end = value.size();
        }
        std::wstring part = value.substr(start, end - start);
        while (!part.empty() && (part.back() == L'\\' || part.back() == L'/')) {
            part.pop_back();
        }
        if (_wcsicmp(part.c_str(), dir.c_str()) == 0) {
            contains = true;
            break;
        }
        if (end == value.size()) {
            break;
        }
        start = end + 1;
    }
    if (!contains) {
        if (!value.empty() && value.back() != L';') {
            value.push_back(L';');
        }
        value += dir;
        const DWORD bytes = static_cast<DWORD>((value.size() + 1) * sizeof(wchar_t));
        if (RegSetValueExW(key, L"Path", 0, type == REG_EXPAND_SZ ? REG_EXPAND_SZ : REG_SZ,
                reinterpret_cast<const BYTE*>(value.c_str()), bytes) != ERROR_SUCCESS) {
            RegCloseKey(key);
            return false;
        }
    }
    RegCloseKey(key);
    SendMessageTimeoutW(HWND_BROADCAST, WM_SETTINGCHANGE, 0, reinterpret_cast<LPARAM>(L"Environment"),
        SMTO_ABORTIFHUNG, 200, nullptr);
    return true;
}
#else
bool add_user_path(const std::filesystem::path& directory) {
    const char* home = std::getenv("HOME");
    if (!home) {
        return false;
    }
    std::filesystem::path profile = std::filesystem::path(home) / ".profile";
    std::string marker = directory.string();
    std::string existing;
    if (std::filesystem::exists(profile)) {
        std::ifstream input(profile);
        existing.assign(std::istreambuf_iterator<char>(input), std::istreambuf_iterator<char>());
    }
    if (existing.find(marker) != std::string::npos) {
        return true;
    }
    std::ofstream output(profile, std::ios::app);
    if (!output) {
        return false;
    }
    output << "\nexport PATH=\"" << marker << ":$PATH\"\n";
    return true;
}
#endif

std::filesystem::path find_project(std::filesystem::path start) {
    start = std::filesystem::absolute(start);
    for (int hop = 0; hop < 32; ++hop) {
        if (std::filesystem::is_regular_file(start / "index.php")
            && std::filesystem::is_regular_file(start / "vendor" / "public" / "index.php")) {
            return start;
        }
        if (!start.has_parent_path() || start.parent_path() == start) {
            break;
        }
        start = start.parent_path();
    }
    return {};
}

bool directory_empty(const std::filesystem::path& directory) {
    if (!std::filesystem::exists(directory)) {
        return true;
    }
    return std::filesystem::directory_iterator(directory) == std::filesystem::directory_iterator();
}

std::string folder_name(const std::filesystem::path& directory) {
    std::string name = directory.filename().string();
    std::string clean;
    for (unsigned char ch : name) {
        if (std::isalnum(ch)) {
            clean.push_back(static_cast<char>(std::tolower(ch)));
        } else if (!clean.empty() && clean.back() != '_') {
            clean.push_back('_');
        }
    }
    while (!clean.empty() && clean.back() == '_') {
        clean.pop_back();
    }
    return clean.empty() ? "sekat" : clean;
}

}  // namespace sekat
