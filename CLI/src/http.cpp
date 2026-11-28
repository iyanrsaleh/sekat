#include "common.hpp"

#include <fstream>
#include <iostream>

#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#include <winhttp.h>
#endif

namespace sekat {
namespace {

#ifdef _WIN32
std::wstring widen(const std::string& text) {
    if (text.empty()) {
        return L"";
    }
    int size = MultiByteToWideChar(CP_UTF8, 0, text.c_str(), -1, nullptr, 0);
    std::wstring wide(size > 0 ? size - 1 : 0, L'\0');
    if (size > 1) {
        MultiByteToWideChar(CP_UTF8, 0, text.c_str(), -1, wide.data(), size);
    }
    return wide;
}

std::string narrow(const std::wstring& text) {
    if (text.empty()) {
        return "";
    }
    int size = WideCharToMultiByte(CP_UTF8, 0, text.c_str(), -1, nullptr, 0, nullptr, nullptr);
    std::string out(size > 0 ? size - 1 : 0, '\0');
    if (size > 1) {
        WideCharToMultiByte(CP_UTF8, 0, text.c_str(), -1, out.data(), size, nullptr, nullptr);
    }
    return out;
}

bool crack(const std::wstring& url, std::wstring& host, std::wstring& path, INTERNET_PORT& port, bool& secure) {
    URL_COMPONENTS parts{};
    parts.dwStructSize = sizeof(parts);
    parts.dwHostNameLength = static_cast<DWORD>(-1);
    parts.dwUrlPathLength = static_cast<DWORD>(-1);
    parts.dwExtraInfoLength = static_cast<DWORD>(-1);
    if (!WinHttpCrackUrl(url.c_str(), 0, 0, &parts)) {
        return false;
    }
    host.assign(parts.lpszHostName, parts.dwHostNameLength);
    path.assign(parts.lpszUrlPath, parts.dwUrlPathLength);
    if (parts.lpszExtraInfo && parts.dwExtraInfoLength > 0) {
        path.append(parts.lpszExtraInfo, parts.dwExtraInfoLength);
    }
    if (path.empty()) {
        path = L"/";
    }
    port = parts.nPort;
    secure = parts.nScheme == INTERNET_SCHEME_HTTPS;
    return true;
}

bool receive(HINTERNET request, const std::filesystem::path* file, std::string* body, std::string& error) {
    DWORD status = 0;
    DWORD statusSize = sizeof(status);
    if (!WinHttpQueryHeaders(request, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
            WINHTTP_HEADER_NAME_BY_INDEX, &status, &statusSize, WINHTTP_NO_HEADER_INDEX)) {
        error = "Jawaban unduhan tidak lengkap.";
        return false;
    }
    if (status != 200) {
        error = "Unduhan gagal dengan status " + std::to_string(status) + ".";
        return false;
    }
    std::ofstream output;
    if (file) {
        output.open(*file, std::ios::binary);
        if (!output) {
            error = "Berkas tujuan tidak bisa ditulis.";
            return false;
        }
    }
    for (;;) {
        DWORD available = 0;
        if (!WinHttpQueryDataAvailable(request, &available)) {
            error = "Unduhan terputus.";
            return false;
        }
        if (available == 0) {
            break;
        }
        std::string chunk(available, '\0');
        DWORD read = 0;
        if (!WinHttpReadData(request, chunk.data(), available, &read)) {
            error = "Unduhan terputus.";
            return false;
        }
        chunk.resize(read);
        if (file) {
            output.write(chunk.data(), static_cast<std::streamsize>(chunk.size()));
        }
        if (body) {
            body->append(chunk);
        }
    }
    return true;
}

bool transfer(const std::string& url, const std::filesystem::path* file, std::string* body, std::string& error) {
    std::wstring current = widen(url);
    HINTERNET session = WinHttpOpen(L"sekat/1.0.0", WINHTTP_ACCESS_TYPE_DEFAULT_PROXY,
        WINHTTP_NO_PROXY_NAME, WINHTTP_NO_PROXY_BYPASS, 0);
    if (!session) {
        error = "Sambungan unduhan tidak bisa dibuka.";
        return false;
    }
    WinHttpSetTimeouts(session, 10000, 10000, 30000, 120000);
    bool ok = false;
    for (int hop = 0; hop < 6 && !ok; ++hop) {
        std::wstring host;
        std::wstring path;
        INTERNET_PORT port = 0;
        bool secure = false;
        if (!crack(current, host, path, port, secure)) {
            error = "Alamat unduhan tidak sah.";
            break;
        }
        HINTERNET connect = WinHttpConnect(session, host.c_str(), port, 0);
        if (!connect) {
            error = "Host unduhan tidak tercapai.";
            break;
        }
        DWORD flags = secure ? WINHTTP_FLAG_SECURE : 0;
        HINTERNET request = WinHttpOpenRequest(connect, L"GET", path.c_str(), nullptr,
            WINHTTP_NO_REFERER, WINHTTP_DEFAULT_ACCEPT_TYPES, flags);
        if (!request) {
            WinHttpCloseHandle(connect);
            error = "Permintaan unduhan gagal.";
            break;
        }
        const wchar_t* headers = L"User-Agent: sekat/1.0.0\r\nAccept: application/vnd.github+json\r\n";
        bool sent = WinHttpSendRequest(request, headers, static_cast<DWORD>(-1), WINHTTP_NO_REQUEST_DATA, 0, 0, 0)
            && WinHttpReceiveResponse(request, nullptr);
        DWORD status = 0;
        DWORD statusSize = sizeof(status);
        if (sent) {
            WinHttpQueryHeaders(request, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
                WINHTTP_HEADER_NAME_BY_INDEX, &status, &statusSize, WINHTTP_NO_HEADER_INDEX);
        }
        if (sent && (status == 301 || status == 302 || status == 303 || status == 307 || status == 308)) {
            wchar_t location[4096];
            DWORD locationSize = sizeof(location);
            if (!WinHttpQueryHeaders(request, WINHTTP_QUERY_LOCATION, WINHTTP_HEADER_NAME_BY_INDEX,
                    location, &locationSize, WINHTTP_NO_HEADER_INDEX)) {
                error = "Arah unduhan tidak ada.";
                WinHttpCloseHandle(request);
                WinHttpCloseHandle(connect);
                break;
            }
            std::wstring next(location);
            if (next.rfind(L"http://", 0) != 0 && next.rfind(L"https://", 0) != 0) {
                next = (secure ? L"https://" : L"http://") + host + next;
            }
            current = next;
            WinHttpCloseHandle(request);
            WinHttpCloseHandle(connect);
            continue;
        }
        if (!sent) {
            error = "Permintaan unduhan gagal.";
            WinHttpCloseHandle(request);
            WinHttpCloseHandle(connect);
            break;
        }
        ok = receive(request, file, body, error);
        WinHttpCloseHandle(request);
        WinHttpCloseHandle(connect);
    }
    WinHttpCloseHandle(session);
    return ok;
}
#else
bool transfer(const std::string& url, const std::filesystem::path* file, std::string* body, std::string& error) {
    std::filesystem::path target = file ? *file : std::filesystem::temp_directory_path() / "sekat-body.txt";
    std::string command = "curl -fsSL -A sekat/1.0.0 -o \"" + target.string() + "\" \"" + url + "\"";
    if (std::system(command.c_str()) != 0) {
        error = "Unduhan gagal.";
        return false;
    }
    if (body) {
        std::ifstream input(target, std::ios::binary);
        body->assign(std::istreambuf_iterator<char>(input), std::istreambuf_iterator<char>());
        if (!file) {
            std::filesystem::remove(target);
        }
    }
    return true;
}
#endif

std::string quoted_tag(const std::string& json) {
    const std::string key = "\"tag_name\"";
    auto at = json.find(key);
    if (at == std::string::npos) {
        return "";
    }
    at = json.find('"', at + key.size());
    if (at == std::string::npos) {
        return "";
    }
    auto end = json.find('"', at + 1);
    if (end == std::string::npos) {
        return "";
    }
    return json.substr(at + 1, end - at - 1);
}

}  // namespace

bool download_file(const std::string& url, const std::filesystem::path& destination, std::string& error) {
    std::filesystem::create_directories(destination.parent_path());
    return transfer(url, &destination, nullptr, error);
}

bool download_text(const std::string& url, std::string& body, std::string& error) {
    body.clear();
    return transfer(url, nullptr, &body, error);
}

std::string latest_tag(std::string& error) {
    std::string body;
    const std::string url = std::string("https://api.github.com/repos/") + kRepo + "/releases/latest";
    if (!download_text(url, body, error)) {
        return "";
    }
    std::string tag = quoted_tag(body);
    if (tag.empty()) {
        error = "Rilis terakhir tidak ditemukan.";
        return "";
    }
    if (!tag.empty() && tag[0] == 'v') {
        tag.erase(tag.begin());
    }
    return tag;
}

}  // namespace sekat
