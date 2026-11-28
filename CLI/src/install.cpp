#include "common.hpp"

#include <chrono>
#include <fstream>
#include <iostream>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#endif

namespace sekat {
namespace {

std::filesystem::path tar_program() {
#ifdef _WIN32
    if (std::filesystem::is_regular_file("C:\\Windows\\System32\\tar.exe")) {
        return "C:\\Windows\\System32\\tar.exe";
    }
#endif
    return "tar";
}

bool is_zip(const std::filesystem::path& archive) {
    std::ifstream input(archive, std::ios::binary);
    char mark[2] = {};
    input.read(mark, 2);
    return mark[0] == 'P' && mark[1] == 'K';
}

bool extract_zip(const std::filesystem::path& archive, const std::filesystem::path& directory, std::string& error) {
    std::filesystem::create_directories(directory);
    int code = 1;
    if (is_zip(archive)) {
#ifdef _WIN32
        code = run_command(directory, {tar_program(), "-xf", archive, "-C", directory}, nullptr);
#else
        if (std::system("command -v unzip >/dev/null 2>&1") == 0) {
            code = run_command(directory, {"unzip", "-q", "-o", archive, "-d", directory}, nullptr);
        } else {
            code = run_command(directory, {"python3", "-m", "zipfile", "-e", archive, directory}, nullptr);
        }
#endif
    } else {
        code = run_command(directory, {tar_program(), "-xf", archive, "-C", directory}, nullptr);
    }
    if (code != 0) {
        error = "Arsip rilis tidak bisa dibuka.";
        return false;
    }
    return true;
}

std::filesystem::path release_root(const std::filesystem::path& directory) {
    std::filesystem::path only;
    int dirs = 0;
    int files = 0;
    for (const auto& entry : std::filesystem::directory_iterator(directory)) {
        if (entry.is_directory()) {
            only = entry.path();
            ++dirs;
        } else {
            ++files;
        }
    }
    if (files == 0 && dirs == 1) {
        return only;
    }
    return directory;
}

// Dikecualikan karena ini bagian repo sumber sekat sendiri (alat & CI pengembangnya),
// bukan bagian template proyek — fetch_release() mengunduh arsip repo GitHub apa adanya,
// jadi penyaringan ini satu-satunya tempat yang memisahkan keduanya.
bool is_tool_only_path(const std::string& name) {
    static const char* const kExcluded[] = {".git", "cli", ".github"};
    for (const char* excluded : kExcluded) {
        if (name == excluded || name.rfind(std::string(excluded) + "/", 0) == 0) {
            return true;
        }
    }
    return false;
}

void copy_release(const std::filesystem::path& from, const std::filesystem::path& to) {
    for (const auto& entry : std::filesystem::recursive_directory_iterator(from)) {
        auto relative = std::filesystem::relative(entry.path(), from);
        std::string name = relative.generic_string();
        if (is_tool_only_path(name)) {
            continue;
        }
        auto destination = to / relative;
        bool keepExisting = std::filesystem::exists(destination)
            && (name == ".env" || name.rfind(".env.", 0) == 0
                || name == "vendor/storage" || name.rfind("vendor/storage/", 0) == 0);
        if (keepExisting) {
            continue;
        }
        if (entry.is_directory()) {
            std::filesystem::create_directories(destination);
        } else if (entry.is_regular_file()) {
            std::filesystem::create_directories(destination.parent_path());
            std::filesystem::copy_file(entry.path(), destination, std::filesystem::copy_options::overwrite_existing);
        }
    }
}

std::string plain_version(std::string version) {
    if (!version.empty() && (version[0] == 'v' || version[0] == 'V')) {
        version.erase(version.begin());
    }
    return version;
}

int fetch_release(const std::string& version, const std::filesystem::path& into) {
    std::string error;
    std::string tag = version.empty() ? latest_tag(error) : plain_version(version);
    if (tag.empty()) {
        std::cerr << error << "\n";
        return 1;
    }
    auto stamp = std::to_string(std::chrono::steady_clock::now().time_since_epoch().count());
    auto temp = std::filesystem::temp_directory_path() / ("sekat-unpack-" + stamp);
    std::filesystem::create_directories(temp);
    auto archive = temp / "release.zip";
    std::string url = "https://github.com/" + std::string(kRepo) + "/archive/refs/tags/v" + tag + ".zip";
    std::cout << "Mengunduh Sekat " << tag << "...\n";
    if (!download_file(url, archive, error) || !extract_zip(archive, temp / "src", error)) {
        std::cerr << (error.empty() ? "Unduhan gagal." : error) << "\n";
        std::filesystem::remove_all(temp);
        return 1;
    }
    copy_release(release_root(temp / "src"), into);
    std::filesystem::remove_all(temp);
    std::cout << "Sekat " << tag << " siap di " << into.string() << "\n";
    return 0;
}

}  // namespace

int install_global() {
    auto directory = global_dir();
    std::error_code failure;
    std::filesystem::create_directories(directory, failure);
    if (failure) {
        std::cerr << "Folder pemasang tidak bisa dibuat.\n";
        return 1;
    }
    auto source = executable_path();
    auto destination = directory / source.filename();
    if (std::filesystem::absolute(source) != std::filesystem::absolute(destination)) {
        std::filesystem::copy_file(source, destination, std::filesystem::copy_options::overwrite_existing, failure);
        if (failure) {
            std::cerr << "Program tidak bisa disalin ke " << destination.string() << "\n";
            return 1;
        }
    }
#ifndef _WIN32
    std::filesystem::permissions(destination, std::filesystem::perms::owner_all | std::filesystem::perms::group_read
        | std::filesystem::perms::group_exec | std::filesystem::perms::others_read | std::filesystem::perms::others_exec);
#endif
    auto note = directory.parent_path() / "version";
    std::ofstream version(note, std::ios::trunc);
    version << kVersion << "\n";
    if (!add_user_path(directory)) {
        std::cerr << "PATH tidak bisa diperbarui. Program ada di " << destination.string() << "\n";
        return 1;
    }
    std::cout << "sekat terpasang di " << destination.string() << "\n";
    std::cout << "Buka jendela terminal baru, lalu jalankan sekat help.\n";
    return 0;
}

int install_project(const std::vector<std::string>& args) {
    auto directory = std::filesystem::current_path();
    if (!directory_empty(directory) && !flag(args, "--force")) {
        std::cerr << "This folder is not empty. Move to an empty folder, or repeat with --force.\n";
        return 1;
    }
    return fetch_release(option(args, "--version"), directory);
}

// Install a template that lives in a subfolder of the repo (options 4-7).
// Downloads the repo zip archive once, extracts only the requested subfolder
// into `into`, then runs `npm install` when the template has a package.json.
int install_template(const std::string& subfolder, const std::filesystem::path& into) {
    std::string error;
    std::string tag = latest_tag(error);
    if (tag.empty()) {
        std::cerr << error << "\n";
        return 1;
    }
    auto stamp = std::to_string(std::chrono::steady_clock::now().time_since_epoch().count());
    auto temp = std::filesystem::temp_directory_path() / ("sekat-tpl-" + stamp);
    std::filesystem::create_directories(temp);
    auto archive = temp / "release.zip";
    std::string url = "https://github.com/" + std::string(kRepo) + "/archive/refs/tags/v" + tag + ".zip";
    std::cout << "Downloading " << subfolder << " template (Sekat " << tag << ")...\n";
    if (!download_file(url, archive, error) || !extract_zip(archive, temp / "src", error)) {
        std::cerr << (error.empty() ? "Download failed." : error) << "\n";
        std::filesystem::remove_all(temp);
        return 1;
    }

    // Locate the repo root inside the extracted archive (single top-level dir).
    auto srcRoot = release_root(temp / "src");
    auto templateRoot = srcRoot / subfolder;
    if (!std::filesystem::exists(templateRoot) || !std::filesystem::is_directory(templateRoot)) {
        std::cerr << "Template \"" << subfolder << "\" was not found in the repository archive.\n";
        std::filesystem::remove_all(temp);
        return 1;
    }

    std::filesystem::create_directories(into);
    copy_release(templateRoot, into);
    std::filesystem::remove_all(temp);
    std::cout << subfolder << " template is ready in " << into.string() << "\n";

    // Auto-run npm install when the template ships a package.json.
    if (std::filesystem::exists(into / "package.json")) {
        std::cout << "Running npm install...\n";
        std::string npmOut;
        int code = run_command(into, {"npm", "install"}, &npmOut);
        if (code != 0) {
            std::cerr << "npm install failed (exit " << code << "). Run it manually inside the project.\n";
            return 1;
        }
        std::cout << "Dependencies installed.\n";
    }
    return 0;
}

int update_tool() {
    std::string error;
    std::string tag = latest_tag(error);
    if (tag.empty()) {
        std::cerr << error << "\n";
        return 1;
    }
#ifdef _WIN32
    const char* asset = "sekat-windows-x64.zip";
#else
    const char* asset = "sekat-linux-x64.tar.gz";
#endif
    auto stamp = std::to_string(std::chrono::steady_clock::now().time_since_epoch().count());
    auto temp = std::filesystem::temp_directory_path() / ("sekat-tool-" + stamp);
    std::filesystem::create_directories(temp);
    std::string url = "https://github.com/" + std::string(kRepo) + "/releases/download/v" + tag + "/" + asset;
    if (!download_file(url, temp / asset, error)) {
        std::cerr << "Berkas " << asset << " belum ada pada rilis " << tag << ".\n";
        std::filesystem::remove_all(temp);
        return 1;
    }
    if (!extract_zip(temp / asset, temp / "src", error)) {
        std::cerr << error << "\n";
        std::filesystem::remove_all(temp);
        return 1;
    }
    std::filesystem::path binary;
    for (const auto& entry : std::filesystem::recursive_directory_iterator(temp / "src")) {
        auto name = entry.path().filename().string();
        if (entry.is_regular_file() && (name == "sekat" || name == "sekat.exe")) {
            binary = entry.path();
            break;
        }
    }
    if (binary.empty()) {
        std::cerr << "Arsip pemasang tidak berisi program sekat.\n";
        std::filesystem::remove_all(temp);
        return 1;
    }
    auto directory = global_dir();
    std::filesystem::create_directories(directory);
    std::error_code failure;
    std::filesystem::copy_file(binary, directory / binary.filename(), std::filesystem::copy_options::overwrite_existing, failure);
    std::filesystem::remove_all(temp);
    if (failure) {
        std::cerr << "Program yang sedang jalan tidak bisa ditimpa. Tutup sekat lalu ulangi sekat update.\n";
        return 1;
    }
    std::cout << "sekat diperbarui ke " << tag << "\n";
    return 0;
}

int update_project() {
    auto project = find_project(std::filesystem::current_path());
    if (project.empty()) {
        std::cerr << "Folder ini belum proyek Sekat.\n";
        return 1;
    }
    return fetch_release("", project);
}

}  // namespace sekat
