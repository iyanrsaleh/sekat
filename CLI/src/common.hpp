#pragma once

#include <filesystem>
#include <string>
#include <vector>

namespace sekat {

inline constexpr const char* kVersion = "1.3.0";
inline constexpr const char* kRepo = "iyanrsaleh/sekat";

std::string option(const std::vector<std::string>& args, const std::string& name);
bool flag(const std::vector<std::string>& args, const std::string& name);

std::filesystem::path executable_path();
std::filesystem::path global_dir();
bool add_user_path(const std::filesystem::path& directory);
std::filesystem::path find_project(std::filesystem::path start);
bool directory_empty(const std::filesystem::path& directory);
std::string folder_name(const std::filesystem::path& directory);

bool download_file(const std::string& url, const std::filesystem::path& destination, std::string& error);
bool download_text(const std::string& url, std::string& body, std::string& error);
std::string latest_tag(std::string& error);

std::filesystem::path find_php();
int run_command(const std::filesystem::path& workdir, const std::vector<std::filesystem::path>& parts, std::string* output);
int php_requirements(std::string& detail);
int write_env(const std::filesystem::path& project, const std::vector<std::string>& args);
int run_php_script(const std::filesystem::path& project, const std::string& script, const std::vector<std::filesystem::path>& extra = {});

int install_global();
int install_project(const std::vector<std::string>& args);
// Install a template that lives in a subfolder of the repo (options 4-7).
// subfolder is the path inside the repo, e.g. "electron", "reactnative", "nodejs".
int install_template(const std::string& subfolder, const std::filesystem::path& into);
int update_tool();
int update_project();

}  // namespace sekat
