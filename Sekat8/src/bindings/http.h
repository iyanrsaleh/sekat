#pragma once
// sekat8/src/bindings/http.h
// Minimal Node.js-compatible HTTP server built on libuv TCP.
//
// Exposed surface (subset of Node's http module):
//   http.createServer([requestListener]) -> Server
//     Server extends EventEmitter.
//     Server.listen(port[, host][, cb])   -> this
//     Server.close([cb])                 -> this
//     Server.on('request', fn)           -> fn(req, res)
//     Server.on('listening', cb)
//     Server.on('close', cb)
//     Server.on('connection', cb)        -> cb(socket)
//     Server.on('error', cb)
//
//   http.STATUS_CODES -> object
//   http.Server        -> Server constructor (for instanceof checks)
//
// Request object (EventEmitter-ish, simplified):
//   req.method, req.url, req.httpVersion, req.remoteAddress
//   req.headers  -> object
//   req.on('data', fn)   / req.on('end', fn)
//
// Response object:
//   res.statusCode (default 200)
//   res.setHeader(name, value)
//   res.getHeader(name)
//   res.write(chunk)
//   res.end([chunk][, cb])   -> sends response + closes connection
//   res.writeHead(statusCode[, statusMessage][, headers])

#include <v8.h>
#include <uv.h>
#ifdef _WIN32
#include <windows.h>
#else
#include <unistd.h>
#endif

#include <algorithm>
#include <atomic>
#include <cctype>
#include <cstddef>
#include <mutex>
#include <thread>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <map>
#include <memory>
#include <string>
#include <vector>

#include "../runtime.h"
#include "../utils.h"
#include "events.h"
#include "partials.h"
#include "crypto.h"
#include "tls.h"
#include "buffer.h"
#include "static.h"
#include "manifest.h"

#include <zlib.h>

namespace sekat8 {
namespace bindings {

// Embedder data tag used for our native-pointer internal fields.
#define SEKAT8_FIELD_TAG v8::kEmbedderDataTypeTagDefault

// ---------------------------------------------------------------------------
// Forward declarations
// ---------------------------------------------------------------------------
static void OnConnection(uv_stream_t* server, int status);
static bool HttpHeader(const std::map<std::string, std::string>& headers,
                       const std::string& name, std::string& out);

// Per-server state.
struct HttpServer {
  uv_tcp_t                 handle;
  v8::Global<v8::Object>   js_server;     // the JS Server object
  std::atomic<int>         conn_count{0};
  bool                     closing   = false;
  v8::Global<v8::Function> request_listener;  // default request listener (if any)
  v8::Isolate*             isolate   = nullptr;
  // TLS material for https.createServer. tls_state is owned here.
  bool                     tls = false;
  std::string              tls_cert;
  std::string              tls_key;
  std::string              tls_pfx;
  std::string              tls_pass;
  void*                    tls_state = nullptr;
};

// Per-connection state.
struct HttpConn {
  uv_tcp_t                 handle;
  uv_write_t               write_req;
  uv_shutdown_t            shutdown_req;
  std::shared_ptr<uv_buf_t> write_buf;  // keep buffer alive during write
  std::string              read_buf;
  bool                     headers_sent = false;
  bool                     keep_alive   = false;  // HTTP/1.0 closes by default
  // JS-side objects (kept alive until connection closes)
  v8::Global<v8::Object>   req_obj;
  v8::Global<v8::Object>   res_obj;
  v8::Global<v8::Object>   socket_obj;
  // pending chunks accumulated on req 'data'
  std::string              body;
  bool                     request_emitted = false;
  std::string              request_url;
  // Long-poll for `sekat8 dev`: the page waits on one request until a file changes.
  bool                     dev_waiting = false;
  // SPA slot fetch. Document-level scripts must not be injected into it.
  bool                     spa_fragment = false;
  std::string              spa_rest;
  bool                     allow_gzip = false;
  bool                     drop_body = false;
  int                      public_status = 200;
  bool                     dev_replying = false;

  // WebSocket state (set after a successful upgrade handshake).
  bool                     ws_mode = false;
  v8::Global<v8::Object>   ws_obj;
  // Built-in page terminal (/__sekat8_terminal). Not a JS websocket object.
  void*                    term = nullptr;
  bool                     term_wait = false;
  std::string              term_keys;

  // Owning server (back-pointer; handle.data points to this conn).
  HttpServer*              server = nullptr;

  // TLS + HTTP/2. sec is owned here and freed when the connection is deleted.
  bool                     use_tls = false;
  bool                     tls_ready = false;
  bool                     alpn_h2 = false;
  bool                     h2 = false;
  bool                     h2_replied = false;
  bool                     h2_settings_sent = false;
  int                      h2_stream = 0;
  std::string              h2_in;
  std::string              h2_block;
  std::string              h2_body;
  std::string              h2_method;
  std::string              h2_path;
  std::string              h2_authority;
  std::map<std::string, std::string> h2_headers;
  void*                    sec = nullptr;
  ~HttpConn();
};

static void Sekat8SecFree(void* sec);
static void Sekat8H2Forget(HttpConn* conn);
inline HttpConn::~HttpConn() {
  Sekat8H2Forget(this);
  Sekat8SecFree(sec);
  sec = nullptr;
}

static void Sekat8H2Reply(HttpConn* conn, int status,
                        const std::map<std::string, std::string>& headers,
                        const std::string& body);
static std::string Sekat8TlsSeal(HttpConn* conn, const std::string& plain);
static bool Sekat8TlsPrepare(HttpServer* srv, std::string* err);
static void Sekat8TlsFree(HttpServer* srv);
static bool Sekat8TlsConsume(HttpConn* conn, const char* data, size_t n);
static void Sekat8H2Feed(HttpConn* conn, const std::string& chunk);
static bool Sekat8TakeH2(HttpConn* conn);
static void HttpWriteRaw(HttpConn* conn, const std::string& data,
                         bool shutdown_after = false);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
static HttpServer* HttpServerFromObject(v8::Local<v8::Object> obj) {
  auto ext = obj->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG);
  return reinterpret_cast<HttpServer*>(ext);
}

static std::string HttpTrim(const std::string& s) {
  size_t b = s.find_first_not_of(" \t\r\n");
  size_t e = s.find_last_not_of(" \t\r\n");
  if (b == std::string::npos) return "";
  return s.substr(b, e - b + 1);
}

#ifndef SEKAT8_CALL_IGNORE_DEFINED
#define SEKAT8_CALL_IGNORE_DEFINED
// Call a JS function, discarding the result but satisfying warn_unused_result.
static inline void Sekat8CallIgnore(v8::Local<v8::Function> fn,
                                  v8::Local<v8::Context> ctx,
                                  v8::Local<v8::Value> recv,
                                  int argc,
                                  v8::Local<v8::Value>* argv) {
  v8::Local<v8::Value> ignored;
  (void)fn->Call(ctx, recv, argc, argv).ToLocal(&ignored);
}
#endif

// Parse a single raw HTTP request into (method, url, version, headers, body).
static bool HttpParseRequest(const std::string& raw,
                             std::string& method, std::string& url,
                             std::string& version,
                             std::map<std::string, std::string>& headers,
                             std::string& body) {
  if (raw.size() > 8u * 1024u * 1024u + 64u) return false;
  size_t header_end = raw.find("\r\n\r\n");
  if (header_end == std::string::npos) header_end = raw.find("\n\n");
  if (header_end == std::string::npos) return false;

  std::string header_block = raw.substr(0, header_end);
  body = raw.substr(header_end + (raw[header_end] == '\r' ? 4 : 2));

  // Split header block into lines.
  std::vector<std::string> lines;
  size_t pos = 0;
  while (true) {
    size_t nl = header_block.find('\n', pos);
    std::string line = header_block.substr(pos, nl == std::string::npos ? nl : nl - pos);
    if (!line.empty() && line.back() == '\r') line.pop_back();
    if (nl == std::string::npos) { if (!line.empty()) lines.push_back(line); break; }
    pos = nl + 1;
    if (!line.empty()) lines.push_back(line);
  }
  if (lines.empty()) return false;

  // Request line: METHOD URL VERSION
  size_t sp1 = lines[0].find(' ');
  size_t sp2 = lines[0].find(' ', sp1 + 1);
  if (sp1 == std::string::npos || sp2 == std::string::npos) return false;
  method  = lines[0].substr(0, sp1);
  url     = lines[0].substr(sp1 + 1, sp2 - sp1 - 1);
  version = lines[0].substr(sp2 + 1);

  for (size_t i = 1; i < lines.size(); ++i) {
    size_t colon = lines[i].find(':');
    if (colon == std::string::npos) continue;
    std::string key   = HttpTrim(lines[i].substr(0, colon));
    std::string value = HttpTrim(lines[i].substr(colon + 1));
    if (!key.empty()) headers[key] = value;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Response object
// ---------------------------------------------------------------------------
struct ResState {
  HttpConn*                conn = nullptr;
  int                      status_code = 200;
  std::string              status_message = "OK";
  std::map<std::string, std::string> headers;
  std::vector<std::string> cookies;
};

static const char* HttpReasonPhrase(int code) {
  switch (code) {
    case 200: return "OK";
    case 201: return "Created";
    case 204: return "No Content";
    case 301: return "Moved Permanently";
    case 302: return "Found";
    case 307: return "Temporary Redirect";
    case 304: return "Not Modified";
    case 400: return "Bad Request";
    case 401: return "Unauthorized";
    case 403: return "Forbidden";
    case 404: return "Not Found";
    case 413: return "Payload Too Large";
    case 416: return "Range Not Satisfiable";
    case 500: return "Internal Server Error";
    default:  return "";
  }
}

static void HttpApplyStatus(ResState* st, int code) {
  st->status_code = code;
  const char* phrase = HttpReasonPhrase(code);
  st->status_message = (phrase && phrase[0]) ? phrase : (code >= 400 ? "Error" : "OK");
}

static void ResWriteHead(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  auto ext = args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG);
  auto* st = reinterpret_cast<ResState*>(ext);

  if (args.Length() < 1) return;
  HttpApplyStatus(st, args[0]->Int32Value(ctx).FromMaybe(200));

  int header_arg = 1;
  if (args.Length() >= 2 && args[1]->IsString()) {
    v8::String::Utf8Value msg(isolate, args[1]);
    st->status_message = *msg ? *msg : "OK";
    header_arg = 2;
  }
  if (args.Length() > header_arg && args[header_arg]->IsObject()) {
    auto obj = args[header_arg].As<v8::Object>();
    auto names = obj->GetPropertyNames(ctx).ToLocalChecked();
    for (int i = 0; i < (int)names->Length(); ++i) {
      auto k = names->Get(ctx, i).ToLocalChecked();
      auto v = obj->Get(ctx, k).ToLocalChecked();
      v8::String::Utf8Value ks(isolate, k);
      v8::String::Utf8Value vs(isolate, v);
      st->headers[*ks ? std::string(*ks) : ""] = *vs ? std::string(*vs) : "";
    }
  }
}

static void ResSetHeader(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  if (args.Length() < 2) return;
  auto ext = args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG);
  auto* st = reinterpret_cast<ResState*>(ext);
  v8::String::Utf8Value name(isolate, args[0]);
  v8::String::Utf8Value value(isolate, args[1]);
  st->headers[*name ? std::string(*name) : ""] = *value ? std::string(*value) : "";
}

static void ResCookie(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  if (args.Length() < 2) return;
  auto* st = reinterpret_cast<ResState*>(
      args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG));
  v8::String::Utf8Value name(isolate, args[0]);
  v8::String::Utf8Value value(isolate, args[1]);
  if (!*name) return;
  std::string line = std::string(*name) + "=" + (*value ? *value : "");
  std::string path = "/";
  if (args.Length() >= 3 && args[2]->IsObject()) {
    v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
    auto opt = args[2].As<v8::Object>();
    auto get = [&](const char* k) -> std::string {
      auto v = opt->Get(ctx, v8::String::NewFromUtf8(isolate, k).ToLocalChecked()).ToLocalChecked();
      if (v->IsUndefined() || v->IsNull()) return "";
      v8::String::Utf8Value s(isolate, v);
      return *s ? std::string(*s) : "";
    };
    std::string p = get("path");
    if (!p.empty()) path = p;
    std::string max_age = get("maxAge");
    if (!max_age.empty()) line += "; Max-Age=" + max_age;
    if (opt->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "httpOnly")).ToLocalChecked()->IsTrue())
      line += "; HttpOnly";
    if (opt->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "secure")).ToLocalChecked()->IsTrue())
      line += "; Secure";
    std::string same = get("sameSite");
    if (!same.empty()) line += "; SameSite=" + same;
  }
  line += "; Path=" + path;
  st->cookies.push_back(line);
}

static void ResGetHeader(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  if (args.Length() < 1) { args.GetReturnValue().Set(v8::Undefined(isolate)); return; }
  auto ext = args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG);
  auto* st = reinterpret_cast<ResState*>(ext);
  v8::String::Utf8Value name(isolate, args[0]);
  auto it = st->headers.find(*name ? std::string(*name) : "");
  if (it == st->headers.end()) {
    args.GetReturnValue().Set(v8::Undefined(isolate));
  } else {
    args.GetReturnValue().Set(
      v8::String::NewFromUtf8(isolate, it->second.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked());
  }
}

// Copy a response chunk without stopping at the first 0x00. A Buffer keeps
// every byte; a string is UTF-8 with its full length.
static std::string HttpChunkBytes(v8::Isolate* isolate, v8::Local<v8::Value> v,
                                  bool* ok) {
  if (ok) *ok = false;
  if (v.IsEmpty() || v->IsNullOrUndefined() || v->IsFunction()) return "";
  if (v->IsUint8Array()) {
    size_t n = 0;
    uint8_t* p = BufBytes(isolate, v, &n);
    if (ok) *ok = true;
    if (!p || n == 0) return "";
    return std::string(reinterpret_cast<const char*>(p), n);
  }
  if (v->IsString()) {
    if (ok) *ok = true;
    v8::String::Utf8Value s(isolate, v);
    if (!*s) return "";
    return std::string(*s, static_cast<size_t>(s.length()));
  }
  return "";
}

static void ResWrite(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  auto ext = args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG);
  auto* st = reinterpret_cast<ResState*>(ext);
  if (args.Length() < 1) return;
  bool got = false;
  std::string body = HttpChunkBytes(isolate, args[0], &got);
  if (got && !body.empty()) {
    // Buffer writes; flushed on end() (no streaming chunked encoding).
    st->conn->body.append(body);
  }
}

static std::string Sekat8TerminalJs();

static fs::path Sekat8ProjectBase() {
  fs::path base = ".";
  if (sekat8::g_runtime && !sekat8::g_runtime->script_dir.empty())
    base = sekat8::g_runtime->script_dir;
  return base;
}

static bool Sekat8ExtractObjectAt(const std::string& json, size_t key_pos, std::string* out) {
  size_t colon = json.find(':', key_pos);
  if (colon == std::string::npos) return false;
  size_t brace = json.find('{', colon + 1);
  if (brace == std::string::npos) return false;
  for (size_t i = colon + 1; i < brace; ++i) {
    char c = json[i];
    if (c != ' ' && c != '\t' && c != '\n' && c != '\r') return false;
  }
  int depth = 0;
  bool in_str = false;
  for (size_t i = brace; i < json.size(); ++i) {
    char c = json[i];
    if (in_str) {
      if (c == '\\' && i + 1 < json.size()) { ++i; continue; }
      if (c == '"') in_str = false;
      continue;
    }
    if (c == '"') { in_str = true; continue; }
    if (c == '{') ++depth;
    else if (c == '}') {
      --depth;
      if (depth == 0) {
        *out = json.substr(brace, i - brace + 1);
        return true;
      }
    }
  }
  return false;
}

// The website block next to the project name. A website object nested under
// sekat8 is used only when the top-level one is absent.
static bool Sekat8WebsiteBody(std::string* out) {
  std::string json = ReadManifestFile(Sekat8ProjectBase() / "project.json");
  int depth = 0;
  bool in_str = false;
  for (size_t i = 0; i < json.size(); ++i) {
    char c = json[i];
    if (in_str) {
      if (c == '\\' && i + 1 < json.size()) { ++i; continue; }
      if (c == '"') in_str = false;
      continue;
    }
    if (c == '"') {
      if (depth == 1 && json.compare(i, 9, "\"website\"") == 0 &&
          Sekat8ExtractObjectAt(json, i, out))
        return true;
      in_str = true;
      continue;
    }
    if (c == '{' || c == '[') ++depth;
    else if ((c == '}' || c == ']') && depth) --depth;
  }
  return JsonFindObjectBody(json, "website", *out);
}

static bool Sekat8WebsiteFlag(const char* key) {
  std::string website;
  if (!Sekat8WebsiteBody(&website)) return false;
  bool on = false;
  return JsonFindBool(website, key, on) && on;
}

static bool Sekat8WebsiteSpa() { return Sekat8WebsiteFlag("SPA"); }

static std::string Sekat8SiteStr(const char* key, const std::string& fallback) {
  std::string website, value;
  if (!Sekat8WebsiteBody(&website) || !JsonFindString(website, key, value) || value.empty())
    return fallback;
  return value;
}

static std::string Sekat8PwaCacheName() {
  std::string json = ReadManifestFile(Sekat8ProjectBase() / "project.json");
  std::string ver = "0";
  JsonFindString(json, "version", ver);
  std::string out = "sekat8-pwa-";
  for (unsigned char c : ver) {
    if (std::isalnum(c) || c == '.' || c == '-' || c == '_') out.push_back((char)c);
  }
  if (out.size() == 9) out += "0";
  return out;
}

static std::string Sekat8JsonEscape(const std::string& s) {
  std::string o;
  for (unsigned char c : s) {
    if (c == '"' || c == '\\') { o.push_back('\\'); o.push_back((char)c); }
    else if (c == '\n') o += "\\n";
    else if (c == '\r') o += "\\r";
    else if (c >= 32) o.push_back((char)c);
  }
  return o;
}

static uint32_t Sekat8Be32(const unsigned char* p) {
  return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) |
         ((uint32_t)p[2] << 8) | (uint32_t)p[3];
}

static void Sekat8PngChunk(std::string* out, const char* type, const std::string& data) {
  uint32_t len = (uint32_t)data.size();
  out->push_back((char)((len >> 24) & 255));
  out->push_back((char)((len >> 16) & 255));
  out->push_back((char)((len >> 8) & 255));
  out->push_back((char)(len & 255));
  std::string crc_src(type, 4);
  crc_src += data;
  out->append(crc_src);
  uint32_t crc = (uint32_t)::crc32(0, reinterpret_cast<const Bytef*>(crc_src.data()),
                                    (uInt)crc_src.size());
  out->push_back((char)((crc >> 24) & 255));
  out->push_back((char)((crc >> 16) & 255));
  out->push_back((char)((crc >> 8) & 255));
  out->push_back((char)(crc & 255));
}

static std::string Sekat8EncodePng(const std::string& rgba, int w, int h) {
  std::string raw;
  raw.reserve((size_t)(w * 4 + 1) * (size_t)h);
  for (int y = 0; y < h; ++y) {
    raw.push_back(0);
    raw.append(rgba, (size_t)y * (size_t)w * 4, (size_t)w * 4);
  }
  uLongf bound = ::compressBound((uLong)raw.size());
  std::string z(bound, '\0');
  if (::compress2(reinterpret_cast<Bytef*>(&z[0]), &bound,
                  reinterpret_cast<const Bytef*>(raw.data()), (uLong)raw.size(),
                  6) != Z_OK)
    return "";
  z.resize(bound);
  std::string png = "\x89PNG\r\n\x1a\n";
  std::string ihdr(13, '\0');
  ihdr[0] = (char)((w >> 24) & 255);
  ihdr[1] = (char)((w >> 16) & 255);
  ihdr[2] = (char)((w >> 8) & 255);
  ihdr[3] = (char)(w & 255);
  ihdr[4] = (char)((h >> 24) & 255);
  ihdr[5] = (char)((h >> 16) & 255);
  ihdr[6] = (char)((h >> 8) & 255);
  ihdr[7] = (char)(h & 255);
  ihdr[8] = 8;
  ihdr[9] = 6;
  Sekat8PngChunk(&png, "IHDR", ihdr);
  Sekat8PngChunk(&png, "IDAT", z);
  Sekat8PngChunk(&png, "IEND", "");
  return png;
}

static int Sekat8Paeth(int a, int b, int c) {
  int p = a + b - c;
  int pa = std::abs(p - a), pb = std::abs(p - b), pc = std::abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

// 8-bit RGB or RGBA, not interlaced. Empty when the file is a different PNG.
static std::string Sekat8DecodePngRgba(const std::string& file, int* w, int* h) {
  const unsigned char sig[] = {137, 80, 78, 71, 13, 10, 26, 10};
  if (file.size() < 8 || std::memcmp(file.data(), sig, 8) != 0) return "";
  std::string idat;
  int width = 0, height = 0, color = -1;
  size_t i = 8;
  while (i + 12 <= file.size()) {
    uint32_t len = Sekat8Be32(reinterpret_cast<const unsigned char*>(file.data() + i));
    if (i + 12 + len > file.size()) return "";
    std::string type = file.substr(i + 4, 4);
    std::string data = file.substr(i + 8, len);
    i += 12 + len;
    if (type == "IHDR" && data.size() >= 13) {
      width = (int)Sekat8Be32(reinterpret_cast<const unsigned char*>(data.data()));
      height = (int)Sekat8Be32(reinterpret_cast<const unsigned char*>(data.data() + 4));
      if (data[8] != 8 || data[12] != 0) return "";
      color = (unsigned char)data[9];
    } else if (type == "IDAT") {
      idat += data;
    } else if (type == "IEND") {
      break;
    }
  }
  if (width <= 0 || height <= 0 || width > 4096 || height > 4096) return "";
  int bpp = color == 6 ? 4 : color == 2 ? 3 : 0;
  if (!bpp) return "";
  z_stream strm;
  std::memset(&strm, 0, sizeof(strm));
  if (::inflateInit(&strm) != Z_OK) return "";
  strm.next_in = reinterpret_cast<Bytef*>(const_cast<char*>(idat.data()));
  strm.avail_in = (uInt)idat.size();
  std::string inflated;
  int rc = Z_OK;
  while (rc != Z_STREAM_END) {
    size_t old = inflated.size();
    inflated.resize(old + 65536);
    strm.next_out = reinterpret_cast<Bytef*>(&inflated[old]);
    strm.avail_out = 65536;
    rc = ::inflate(&strm, Z_NO_FLUSH);
    if (rc != Z_OK && rc != Z_STREAM_END) {
      ::inflateEnd(&strm);
      return "";
    }
    inflated.resize(old + (65536 - strm.avail_out));
  }
  ::inflateEnd(&strm);
  size_t stride = (size_t)width * (size_t)bpp;
  if (inflated.size() < (stride + 1) * (size_t)height) return "";
  std::string prev(stride, 0), cur(stride, 0), rgba((size_t)width * (size_t)height * 4, '\0');
  size_t at = 0;
  for (int y = 0; y < height; ++y) {
    int filter = (unsigned char)inflated[at++];
    std::string filt = inflated.substr(at, stride);
    at += stride;
    for (size_t x = 0; x < stride; ++x) {
      int f = (unsigned char)filt[x];
      int a = x >= (size_t)bpp ? (unsigned char)cur[x - bpp] : 0;
      int b = (unsigned char)prev[x];
      int c = x >= (size_t)bpp ? (unsigned char)prev[x - bpp] : 0;
      int v = f;
      if (filter == 1) v += a;
      else if (filter == 2) v += b;
      else if (filter == 3) v += (a + b) / 2;
      else if (filter == 4) v += Sekat8Paeth(a, b, c);
      cur[x] = (char)(v & 255);
    }
    for (int x = 0; x < width; ++x) {
      size_t s = (size_t)x * (size_t)bpp;
      size_t d = ((size_t)y * (size_t)width + (size_t)x) * 4;
      rgba[d] = cur[s];
      rgba[d + 1] = cur[s + 1];
      rgba[d + 2] = cur[s + 2];
      rgba[d + 3] = bpp == 4 ? cur[s + 3] : (char)255;
    }
    prev.swap(cur);
  }
  *w = width;
  *h = height;
  return rgba;
}

static std::string Sekat8ScaleRgba(const std::string& src, int sw, int sh, int size) {
  std::string dst((size_t)size * (size_t)size * 4, '\0');
  for (int y = 0; y < size; ++y) {
    int sy = y * sh / size;
    if (sy >= sh) sy = sh - 1;
    for (int x = 0; x < size; ++x) {
      int sx = x * sw / size;
      if (sx >= sw) sx = sw - 1;
      size_t s = ((size_t)sy * (size_t)sw + (size_t)sx) * 4;
      size_t d = ((size_t)y * (size_t)size + (size_t)x) * 4;
      std::memcpy(&dst[d], &src[s], 4);
    }
  }
  return dst;
}

static std::string Sekat8PwaIcon(int size) {
  fs::path base = Sekat8ProjectBase();
  const char* rels[] = {"public/assets/images/32x32.png", "public/images/32x32.png",
                        "public/assets/images/icon.png", "public/icon.png"};
  for (const char* rel : rels) {
    std::ifstream in(base / rel, std::ios::binary);
    if (!in) continue;
    std::string file((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
    int w = 0, h = 0;
    std::string rgba = Sekat8DecodePngRgba(file, &w, &h);
    if (!rgba.empty()) return Sekat8EncodePng(Sekat8ScaleRgba(rgba, w, h, size), size, size);
  }
  std::string solid((size_t)size * (size_t)size * 4, '\xff');
  for (size_t i = 0; i < solid.size(); i += 4) {
    solid[i] = (char)0x3b;
    solid[i + 1] = (char)0x82;
    solid[i + 2] = (char)0xf6;
  }
  return Sekat8EncodePng(solid, size, size);
}

static std::string Sekat8PwaManifest() {
  std::string json = ReadManifestFile(Sekat8ProjectBase() / "project.json");
  std::string name = "sekat8";
  std::string description;
  JsonFindString(json, "name", name);
  JsonFindString(json, "description", description);
  if (name.empty()) name = "sekat8";
  std::string start = Sekat8SiteStr("start_url", "/");
  std::string display = Sekat8SiteStr("display", "standalone");
  std::string background = Sekat8SiteStr("background_color", "#ffffff");
  std::string theme = Sekat8SiteStr("theme_color", "#3b82f6");
  return std::string("{\"name\":\"") + Sekat8JsonEscape(name) +
         "\",\"short_name\":\"" + Sekat8JsonEscape(name) +
         "\",\"description\":\"" + Sekat8JsonEscape(description) +
         "\",\"start_url\":\"" + Sekat8JsonEscape(start) +
         "\",\"scope\":\"/\",\"display\":\"" + Sekat8JsonEscape(display) +
         "\",\"background_color\":\"" + Sekat8JsonEscape(background) +
         "\",\"theme_color\":\"" + Sekat8JsonEscape(theme) +
         "\",\"icons\":["
         "{\"src\":\"/sekat8-icon-192.png\",\"sizes\":\"192x192\",\"type\":\"image/png\",\"purpose\":\"any\"},"
         "{\"src\":\"/sekat8-icon-512.png\",\"sizes\":\"512x512\",\"type\":\"image/png\",\"purpose\":\"any\"}"
         "]}";
}

static std::string Sekat8PwaSw() {
  std::string cache = Sekat8PwaCacheName();
  return
      "/*__sekat8_pwa_sw*/"
      "var CACHE='" + cache + "';"
      "self.addEventListener('install',function(e){"
      "self.skipWaiting();"
      "e.waitUntil(caches.open(CACHE).then(function(c){"
      "return c.addAll(['/manifest.webmanifest','/sekat8-icon-192.png','/sekat8-icon-512.png']);"
      "}).catch(function(){}));"
      "});"
      "self.addEventListener('activate',function(e){"
      "e.waitUntil(caches.keys().then(function(keys){"
      "return Promise.all(keys.filter(function(k){return k.indexOf('sekat8-pwa-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));"
      "}).then(function(){return self.clients.claim();}));"
      "});"
      "function skip(url,req){"
      "if(req.method!=='GET')return true;"
      "var p=url.pathname;"
      "if(p==='/__sekat8_dev'||p==='/__sekat8_terminal'||p==='/sekat8-sw.js')return true;"
      "if(p==='/api'||p.indexOf('/api/')===0||p==='/middleware'||p.indexOf('/middleware/')===0)return true;"
      "if(req.cache==='no-store')return true;"
      "if(req.headers.get('X-Sekat8-Fragment'))return true;"
      "return false;"
      "}"
      "function keyOf(req){"
      "var u=new URL(req.url);"
      "if(req.headers.get('X-Sekat8-Fragment'))u.searchParams.set('__sekat8_fragment','1');"
      "return new Request(u.toString());"
      "}"
      "self.addEventListener('fetch',function(e){"
      "var url;try{url=new URL(e.request.url);}catch(err){return;}"
      "if(url.origin!==self.location.origin||skip(url,e.request))return;"
      "e.respondWith(fetch(e.request,{cache:'no-store'}).then(function(res){"
      "if(res&&res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(keyOf(e.request),copy);});}"
      "return res;"
      "}).catch(function(){"
      "return caches.match(keyOf(e.request)).then(function(hit){"
      "if(hit)return hit;"
      "if(e.request.mode==='navigate')return caches.match('/');"
      "return Promise.reject();"
      "});"
      "}));"
      "});";
}

// Clicks on same-origin pages fill <sekat8-spa> and leave the current document
// in place. The tag can sit anywhere in that document.
static std::string Sekat8SpaJs() {
  return
      "(function(){"
      "function start(){"
      "var slots=document.querySelectorAll('sekat8-spa');"
      "if(!slots.length)return;"
      "var slot=slots[0];"
      "slots.forEach(function(s){s.style.display='block';});"
      "if(!document.getElementById('sekat8-spa-style')){"
      "var css=document.createElement('style');css.id='sekat8-spa-style';"
      "css.textContent='a[aria-current=\"page\"]{font-weight:700}';"
      "(document.head||document.documentElement).appendChild(css);"
      "}"
      "var shellTitle=slot.getAttribute('data-shell-title')||document.title;"
      "var spin=null,round=0,done=0,mod=null,flight=null,spinTimer=null;"
      "function quiet(){if(spinTimer){clearTimeout(spinTimer);spinTimer=null;}if(spin){spin.destroy();spin=null;}}"
      "function cancel(){if(flight){flight.abort();flight=null;}}"
      "function loadMod(){"
      "if(!mod)mod=import('/spinner').catch(function(){mod=null;return null;});"
      "return mod;"
      "}"
      "loadMod();"
      "function arm(mine){"
      "if(spinTimer)clearTimeout(spinTimer);"
      "spinTimer=setTimeout(function(){"
      "spinTimer=null;"
      "loadMod().then(function(m){"
      "if(!m||mine!==round||mine<=done)return;"
      "if(!spin){"
      "var o={target:slot,type:slot.getAttribute('type')||'inline'};"
      "var msg=slot.getAttribute('message');"
      "o.message=msg===null?'Memuat...':msg;"
      "['size','color','position'].forEach(function(k){var v=slot.getAttribute(k);if(v)o[k]=v;});"
      "spin=m.spinner(o);"
      "}"
      "spin.show();"
      "});"
      "},160);"
      "}"
      "function settle(mine,fn){"
      "if(mine!==round)return;"
      "done=mine;quiet();fn();"
      "}"
      "function runScript(n,host){"
      "var s=document.createElement('script');"
      "for(var i=0;i<n.attributes.length;i++){var a=n.attributes[i];s.setAttribute(a.name,a.value);}"
      "if(!n.src)s.text=n.textContent;"
      "host.appendChild(s);"
      "}"
      "function mark(){"
      "var path=location.pathname;"
      "document.querySelectorAll('a[href]').forEach(function(a){"
      "var u;try{u=new URL(a.href,location.href);}catch(e){return;}"
      "if(u.origin===location.origin&&u.pathname===path)a.setAttribute('aria-current','page');"
      "else a.removeAttribute('aria-current');"
      "});"
      "}"
      "function place(path,search,rest){"
      "var full=path+(search||'');"
      "slots.forEach(function(s){s.setAttribute('data-path',full);s.setAttribute('data-rest',rest||'');});"
      "document.dispatchEvent(new CustomEvent('sekat8-route',{detail:{path:path,search:search||'',rest:rest||'',hash:location.hash}}));"
      "mark();"
      "}"
      "function goScroll(hash,y){"
      "if(hash){var id=decodeURIComponent(hash.charAt(0)==='#'?hash.slice(1):hash);"
      "var el=id&&document.getElementById(id);if(el){el.scrollIntoView();return;}}"
      "window.scrollTo(0,typeof y==='number'?y:0);"
      "}"
      "function fragUrl(path,search){"
      "return path+(search||'')+((search&&search.charAt(0)==='?')?'&':'?')+'__sekat8_fragment=1';"
      "}"
      "function remember(path,search,html){"
      "if(!window.caches)return;"
      "caches.open('sekat8-spa').then(function(c){"
      "c.put(fragUrl(path,search),new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));"
      "}).catch(function(){});"
      "}"
      "function recall(path,search){"
      "if(!window.caches)return Promise.reject();"
      "return caches.match(fragUrl(path,search)).then(function(r){if(!r)throw new Error('miss');return r.text();});"
      "}"
      "function fill(html,mine){"
      "var doc=new DOMParser().parseFromString(html,'text/html');"
      "var t=doc.querySelector('title');"
      "if(t&&t.textContent)document.title=t.textContent;"
      "var page=doc.querySelector('sekat8-page');"
      "var root=page||doc.body;"
      "if(!root)return;"
      "if(!page&&doc.querySelector('sekat8-spa'))return;"
      "var nodes=[];var guard=0;"
      "while(root.firstChild&&guard++<10000)nodes.push(root.removeChild(root.firstChild));"
      "slots.forEach(function(host,idx){"
      "if(mine!==round)return;"
      "host.replaceChildren();"
      "var scripts=[];"
      "for(var i=0;i<nodes.length;i++){"
      "var n=idx?nodes[i].cloneNode(true):nodes[i];"
      "if(n.nodeType===1&&n.tagName==='SCRIPT'){scripts.push(n);continue;}"
      "host.appendChild(n);"
      "}"
      "if(mine!==round)return;"
      "for(var j=0;j<scripts.length;j++){if(mine!==round)return;try{runScript(scripts[j],host);}catch(e){}}"
      "});"
      "}"
      "function showError(mine){"
      "settle(mine,function(){slots.forEach(function(s){s.textContent='Gagal memuat halaman.';});});"
      "}"
      "function openPath(path,search,hash,push){"
      "var next=path+(search||'')+(hash||'');"
      "if(path===location.pathname&&(search||'')===location.search&&hash){"
      "if(push&&next!==location.pathname+location.search+location.hash)history.pushState({y:0},'',next);"
      "goScroll(hash);mark();return;"
      "}"
      "cancel();quiet();"
      "if(path==='/'&&!search){"
      "round++;done=round;"
      "slots.forEach(function(s){s.replaceChildren();});"
      "document.title=shellTitle;"
      "place('/','','');"
      "if(push)history.pushState({y:0},'',next||'/');"
      "goScroll(hash,push?0:(history.state&&history.state.y));"
      "return;"
      "}"
      "var mine=++round;arm(mine);"
      "var ac=new AbortController();flight=ac;"
      "fetch(path+(search||''),{headers:{'Accept':'text/html','X-Sekat8-Fragment':'1'},cache:'no-store',signal:ac.signal})"
      ".then(function(r){return r.text().then(function(html){return {html:html,ok:r.ok,rest:r.headers.get('X-Sekat8-Data')||''};});})"
      ".then(function(res){"
      "if(ac!==flight)return;"
      "if(!res.ok){"
      "if(res.html&&res.html.indexOf('<')!==-1){"
      "settle(mine,function(){"
      "fill(res.html,mine);place(path,search,res.rest);"
      "if(push){"
      "history.replaceState({y:window.scrollY},'',location.pathname+location.search+location.hash);"
      "history.pushState({y:0},'',next);"
      "}"
      "goScroll(hash,push?0:(history.state&&typeof history.state.y==='number'?history.state.y:0));"
      "});"
      "return;"
      "}"
      "showError(mine);return;"
      "}"
      "settle(mine,function(){"
      "fill(res.html,mine);place(path,search,res.rest);"
      "if(push){"
      "history.replaceState({y:window.scrollY},'',location.pathname+location.search+location.hash);"
      "history.pushState({y:0},'',next);"
      "}"
      "goScroll(hash,push?0:(history.state&&typeof history.state.y==='number'?history.state.y:0));"
      "remember(path,search,res.html);"
      "});"
      "})"
      ".catch(function(e){"
      "if(e&&e.name==='AbortError')return;"
      "if(ac!==flight)return;"
      "recall(path,search).then(function(html){"
      "if(ac!==flight)return;"
      "settle(mine,function(){"
      "fill(html,mine);place(path,search,'');"
      "if(push)history.pushState({y:0},'',next);"
      "goScroll(hash,0);"
      "});"
      "}).catch(function(){if(ac!==flight)return;showError(mine);});"
      "});"
      "}"
      "document.addEventListener('submit',function(ev){"
      "var form=ev.target;"
      "if(!form||form.tagName!=='FORM')return;"
      "if(form.target&&form.target!=='_self')return;"
      "var action=form.getAttribute('action');"
      "if(ev.submitter&&ev.submitter.getAttribute('formaction'))action=ev.submitter.getAttribute('formaction');"
      "var url;try{url=new URL(action||location.href,location.href);}catch(e){return;}"
      "if(url.origin!==location.origin)return;"
      "var path=url.pathname||'/';"
      "if(path==='/api'||path.indexOf('/api/')===0||path==='/middleware'||path.indexOf('/middleware/')===0)return;"
      "var leaf=path.split('/').pop();"
      "if(leaf.indexOf('.')!==-1)return;"
      "ev.preventDefault();"
      "var method=(form.getAttribute('method')||'get').toLowerCase();"
      "if(ev.submitter&&ev.submitter.getAttribute('formmethod'))method=ev.submitter.getAttribute('formmethod').toLowerCase();"
      "if(method!=='post'){"
      "var parts=[];"
      "new FormData(form).forEach(function(v,k){"
      "parts.push(encodeURIComponent(k)+'='+encodeURIComponent(String(v)));"
      "});"
      "var q=parts.join('&');"
      "var search=url.search||'';"
      "if(q)search=search?(search+'&'+q):('?'+q);"
      "openPath(path,search,'',true);return;"
      "}"
      "cancel();quiet();"
      "var mine=++round;arm(mine);"
      "var ac=new AbortController();flight=ac;"
      "fetch(path+url.search,{method:'POST',body:new FormData(form),headers:{'Accept':'text/html','X-Sekat8-Fragment':'1'},cache:'no-store',signal:ac.signal})"
      ".then(function(r){"
      "if(mine!==round)return null;"
      "var finalUrl;try{finalUrl=new URL(r.url);}catch(e){finalUrl=url;}"
      "var ct=r.headers.get('content-type')||'';"
      "var rest=r.headers.get('X-Sekat8-Data')||'';"
      "return r.text().then(function(html){return {html:html,ct:ct,ok:r.ok,url:finalUrl,rest:rest};});"
      "})"
      ".then(function(res){"
      "if(!res||ac!==flight)return;"
      "if(!res.ok){"
      "if(res.html&&res.html.indexOf('<')!==-1){"
      "settle(mine,function(){"
      "if(res.ct.indexOf('text/html')!==-1||res.html.indexOf('<')!==-1)fill(res.html,mine);"
      "else slots.forEach(function(s){s.textContent=res.html;});"
      "if(res.url.origin===location.origin){"
      "var dest=res.url.pathname+res.url.search;"
      "if(dest!==location.pathname+location.search)history.pushState({y:0},'',dest);"
      "place(res.url.pathname,res.url.search,res.rest);"
      "}"
      "goScroll('',0);"
      "});"
      "return;"
      "}"
      "showError(mine);return;"
      "}"
      "settle(mine,function(){"
      "if(res.ct.indexOf('text/html')!==-1||res.html.indexOf('<')!==-1)fill(res.html,mine);"
      "else slots.forEach(function(s){s.textContent=res.html;});"
      "if(res.url.origin===location.origin){"
      "var dest=res.url.pathname+res.url.search;"
      "if(dest!==location.pathname+location.search)history.pushState({y:0},'',dest);"
      "place(res.url.pathname,res.url.search,res.rest);"
      "}"
      "goScroll('',0);"
      "});"
      "})"
      ".catch(function(e){if(e&&e.name==='AbortError')return;if(ac!==flight)return;showError(mine);});"
      "},true);"
      "document.addEventListener('click',function(ev){"
      "if(ev.defaultPrevented)return;"
      "if(ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;"
      "var a=ev.target&&ev.target.closest?ev.target.closest('a'):null;"
      "if(!a||!a.getAttribute('href'))return;"
      "if(a.target&&a.target!=='_self')return;"
      "if(a.hasAttribute('download'))return;"
      "var url;try{url=new URL(a.href,location.href);}catch(e){return;}"
      "if(url.origin!==location.origin)return;"
      "var path=url.pathname;"
      "if(path==='/api'||path.indexOf('/api/')===0||path==='/middleware'||path.indexOf('/middleware/')===0)return;"
      "var last=path.split('/').pop();"
      "if(last.indexOf('.')!==-1)return;"
      "ev.preventDefault();"
      "openPath(path,url.search,url.hash,true);"
      "},true);"
      "window.addEventListener('popstate',function(){openPath(location.pathname,location.search,location.hash,false);});"
      "mark();"
      "if(location.hash)goScroll(location.hash);"
      "if(location.pathname!=='/'&&!(slot.textContent||'').trim())openPath(location.pathname,location.search,location.hash,false);"
      "}"
      "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);"
      "else start();"
      "})();";
}

static void Sekat8CommitResponse(HttpConn* conn, ResState* st, std::string body) {
  if (st->headers.find("Content-Type") == st->headers.end()) {
    st->headers["Content-Type"] = "text/html; charset=utf-8";
  }
  bool html = false;
  for (auto& kv : st->headers) {
    std::string k = kv.first, v = kv.second;
    for (auto& c : k) c = (char)std::tolower((unsigned char)c);
    if (k != "content-type") continue;
    for (auto& c : v) c = (char)std::tolower((unsigned char)c);
    html = v.find("text/html") != std::string::npos;
    break;
  }
  if (html && body.find('<') == std::string::npos) html = false;
  if (!html && (body.find("<html") != std::string::npos ||
                body.find("<HTML") != std::string::npos ||
                body.find("<!doctype") != std::string::npos ||
                body.find("<!DOCTYPE") != std::string::npos))
    html = true;
  if (html) body = Sekat8ExpandPartials(body, conn->request_url);
  const char* sekat8_window = std::getenv("SEKAT8_WINDOW");
  bool window_mode = sekat8_window && std::string(sekat8_window) == "1";
  const char* sekat8_dev = std::getenv("SEKAT8_DEV");
  bool dev_mode = sekat8_dev && std::string(sekat8_dev) == "1" && !window_mode;
  if (html && (st->status_code == 200 || st->status_code == 404)) {
    auto tag = body.find("<sekat8-terminal");
    if (tag != std::string::npos &&
        body.find("customElements.get('sekat8-terminal')") == std::string::npos) {
      body.insert(tag, "<script>" + Sekat8TerminalJs() + "</script>");
    }
    auto spa = body.find("<sekat8-spa");
    if (spa != std::string::npos && Sekat8WebsiteSpa() &&
        body.find("__sekat8_spa") == std::string::npos) {
      body.insert(spa, "<script>/*__sekat8_spa*/" + Sekat8SpaJs() + "</script>");
    }
    // Slot fetches and the dev long-poll stay outside the worker, so a true
    // PWA flag installs the manifest in both `sekat8 dev` and `sekat8 start`.
    if (!conn->spa_fragment && Sekat8WebsiteFlag("PWA") &&
        body.find("__sekat8_pwa") == std::string::npos) {
      std::string theme = Sekat8SiteStr("theme_color", "#3b82f6");
      for (char& c : theme) if (c == '"' || c == '<' || c == '>' || c == '&') c = ' ';
      std::string pwa =
          "<link rel=\"manifest\" href=\"/manifest.webmanifest\">"
          "<link rel=\"apple-touch-icon\" href=\"/sekat8-icon-192.png\">"
          "<meta name=\"theme-color\" content=\"" + theme + "\">"
          "<script>/*__sekat8_pwa*/if('serviceWorker' in navigator){"
          "navigator.serviceWorker.register('/sekat8-sw.js',{scope:'/'}).catch(function(){});"
          "}</script>";
      auto head = body.rfind("</head>");
      if (head == std::string::npos) head = body.rfind("</HEAD>");
      if (head == std::string::npos) body.insert(0, pwa);
      else body.insert(head, pwa);
    } else if (!conn->spa_fragment && !Sekat8WebsiteFlag("PWA") &&
               body.find("__sekat8_pwa_off") == std::string::npos) {
      std::string pwa =
          "<script>/*__sekat8_pwa_off*/if('serviceWorker' in navigator){"
          "navigator.serviceWorker.getRegistrations().then(function(rs){"
          "rs.forEach(function(r){r.unregister();});"
          "});"
          "}</script>";
      auto head = body.rfind("</head>");
      if (head == std::string::npos) head = body.rfind("</HEAD>");
      if (head == std::string::npos) body.insert(0, pwa);
      else body.insert(head, pwa);
    }
  }
  // sekat8 dev: the page waits on one request and reloads when a file changes.
  if (html && (st->status_code == 200 || st->status_code == 404) && dev_mode && !conn->spa_fragment &&
      body.find("__sekat8_dev") == std::string::npos) {
      static const char* kScript =
          "<script>(function(){var g=null;function t(){"
          "fetch('/__sekat8_dev'+(g===null?'':'?since='+encodeURIComponent(g)),{cache:'no-store'})"
          ".then(function(r){return r.json()}).then(function(j){"
          "var n=String(j.gen);if(g===null){g=n;t();return}"
          "if(n!==g)location.reload()})"
          ".catch(function(){setTimeout(t,1000)})}t()})()</script>";
      auto at = body.rfind("</body>");
      if (at == std::string::npos) at = body.rfind("</BODY>");
      if (at == std::string::npos) at = body.rfind("</html>");
      if (at == std::string::npos) body += kScript;
      else body.insert(at, kScript);
  }
  if (conn->allow_gzip && (st->status_code == 200 || st->status_code == 404) && !conn->drop_body &&
      body.size() >= 64 && body.size() <= 4u * 1024u * 1024u &&
      st->headers.find("Content-Encoding") == st->headers.end()) {
    std::string gz;
    if (Sekat8Gzip(body, gz) && gz.size() + 16 < body.size()) {
      body.swap(gz);
      st->headers["Content-Encoding"] = "gzip";
      st->headers["Vary"] = "Accept-Encoding";
    }
  }
  conn->allow_gzip = false;
  st->headers["Content-Length"] = std::to_string(body.size());
  if (conn->drop_body) {
    body.clear();
    conn->drop_body = false;
  }
  if (conn->h2) {
    conn->headers_sent = true;
    Sekat8H2Reply(conn, st->status_code, st->headers, body);
    return;
  }
  st->headers["Connection"] = conn->keep_alive ? "keep-alive" : "close";

  std::string head = "HTTP/1.1 " + std::to_string(st->status_code) + " " +
                     st->status_message + "\r\n";
  for (auto& kv : st->headers) {
    head += kv.first + ": " + kv.second + "\r\n";
  }
  for (auto& c : st->cookies) head += "Set-Cookie: " + c + "\r\n";
  head += "\r\n";

  std::string full = head + body;
  conn->headers_sent = true;
  if (conn->tls_ready) {
    HttpWriteRaw(conn, full, !conn->keep_alive);
    return;
  }

  auto* buf = new char[full.size()];
  memcpy(buf, full.data(), full.size());
  conn->write_buf = std::make_shared<uv_buf_t>();
  conn->write_buf->base = buf;
  conn->write_buf->len  = (unsigned int)full.size();

  conn->write_req.data = conn;
  uv_write(&conn->write_req, (uv_stream_t*)&conn->handle,
           conn->write_buf.get(), 1,
           [](uv_write_t* req, int status) {
             auto* c = static_cast<HttpConn*>(req->data);
             (void)status;
             auto* b = (char*)c->write_buf->base;
             delete[] b;
             c->write_buf.reset();
             if (!c->keep_alive) {
               // Graceful close: half-close the socket (FIN) and let libuv
               // drain before destroying the handle. Calling uv_close()
               // straight after uv_write() can send an RST on Windows,
               // which makes browsers retry the request endlessly.
               c->shutdown_req.data = c;
               uv_shutdown(&c->shutdown_req, (uv_stream_t*)&c->handle,
                           [](uv_shutdown_t* sreq, int) {
                             auto* c2 = static_cast<HttpConn*>(sreq->data);
                             uv_close((uv_handle_t*)&c2->handle,
                                      [](uv_handle_t* h) {
                                        auto* c3 = reinterpret_cast<HttpConn*>(h->data);
                                        delete c3;
                                      });
                           });
             }
           });
}

static void ResEnd(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  auto ext = args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG);
  auto* st = reinterpret_cast<ResState*>(ext);
  HttpConn* conn = st->conn;

  std::string body;
  bool got = false;
  if (args.Length() >= 1 && !args[0]->IsFunction())
    body = HttpChunkBytes(isolate, args[0], &got);
  if (!got) body = conn->body;  // accumulated writes
  Sekat8CommitResponse(conn, st, std::move(body));
}

// Build a fresh response object bound to a connection.
static v8::Local<v8::Object> MakeResponse(v8::Isolate* isolate,
                                          HttpConn* conn) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  auto tmpl = v8::ObjectTemplate::New(isolate);
  tmpl->SetInternalFieldCount(1);
  auto obj = tmpl->NewInstance(ctx).ToLocalChecked();

  auto* st = new ResState();
  st->conn = conn;
  obj->SetAlignedPointerInInternalField(0, st, SEKAT8_FIELD_TAG);

  auto def = [&](const char* name, v8::FunctionCallback cb) {
    obj->Set(ctx,
      v8::String::NewFromUtf8(isolate, name, v8::NewStringType::kNormal).ToLocalChecked(),
      v8::Function::New(ctx, cb).ToLocalChecked()).Check();
  };
  def("writeHead",  ResWriteHead);
  def("setHeader",  ResSetHeader);
  def("getHeader",  ResGetHeader);
  def("cookie",     ResCookie);
  def("write",      ResWrite);
  def("end",        ResEnd);

  // statusCode property
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "statusCode"),
           v8::Integer::New(isolate, 200)).Check();
  auto status_setter = v8::Function::New(ctx, [](const v8::FunctionCallbackInfo<v8::Value>& a) {
    auto* st = reinterpret_cast<ResState*>(
        a.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG));
    HttpApplyStatus(st, a[0]->Int32Value(a.GetIsolate()->GetCurrentContext()).FromMaybe(200));
  }).ToLocalChecked();
  auto status_getter = v8::Function::New(ctx, [](const v8::FunctionCallbackInfo<v8::Value>& a) {
    auto* st = reinterpret_cast<ResState*>(
        a.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG));
    a.GetReturnValue().Set(st->status_code);
  }).ToLocalChecked();
  obj->SetAccessorProperty(v8::String::NewFromUtf8Literal(isolate, "statusCode"),
                           status_getter, status_setter);

  return hs.Escape(obj);
}

static int HttpHex(char c) {
  if (c >= '0' && c <= '9') return c - '0';
  if (c >= 'a' && c <= 'f') return c - 'a' + 10;
  if (c >= 'A' && c <= 'F') return c - 'A' + 10;
  return -1;
}

static std::string HttpUrlDecode(const std::string& s) {
  std::string o;
  for (size_t i = 0; i < s.size(); ++i) {
    if (s[i] == '+') o.push_back(' ');
    else if (s[i] == '%' && i + 2 < s.size()) {
      int h = HttpHex(s[i + 1]), l = HttpHex(s[i + 2]);
      if (h >= 0 && l >= 0) { o.push_back((char)((h << 4) | l)); i += 2; }
      else o.push_back(s[i]);
    } else o.push_back(s[i]);
  }
  return o;
}

static v8::Local<v8::Object> HttpQueryObject(v8::Isolate* isolate,
                                             v8::Local<v8::Context> ctx,
                                             const std::string& url) {
  auto obj = v8::Object::New(isolate);
  auto qpos = url.find('?');
  if (qpos == std::string::npos) return obj;
  std::string q = url.substr(qpos + 1);
  auto hash = q.find('#');
  if (hash != std::string::npos) q.resize(hash);
  size_t i = 0;
  while (i < q.size()) {
    size_t amp = q.find('&', i);
    std::string pair = q.substr(i, amp == std::string::npos ? std::string::npos : amp - i);
    i = amp == std::string::npos ? q.size() : amp + 1;
    if (pair.empty()) continue;
    auto eq = pair.find('=');
    std::string k = HttpUrlDecode(eq == std::string::npos ? pair : pair.substr(0, eq));
    std::string v = HttpUrlDecode(eq == std::string::npos ? "" : pair.substr(eq + 1));
    obj->Set(ctx,
             v8::String::NewFromUtf8(isolate, k.c_str(), v8::NewStringType::kNormal).ToLocalChecked(),
             v8::String::NewFromUtf8(isolate, v.c_str(), v8::NewStringType::kNormal,
                                     (int)v.size()).ToLocalChecked()).Check();
  }
  return obj;
}

static v8::Local<v8::Object> HttpCookieObject(v8::Isolate* isolate,
                                              v8::Local<v8::Context> ctx,
                                              const std::map<std::string, std::string>& headers) {
  auto obj = v8::Object::New(isolate);
  std::string cookie;
  if (!HttpHeader(headers, "Cookie", cookie)) return obj;
  size_t i = 0;
  while (i < cookie.size()) {
    size_t semi = cookie.find(';', i);
    std::string pair = HttpTrim(cookie.substr(i, semi == std::string::npos ? std::string::npos : semi - i));
    i = semi == std::string::npos ? cookie.size() : semi + 1;
    if (pair.empty()) continue;
    auto eq = pair.find('=');
    std::string k = HttpTrim(eq == std::string::npos ? pair : pair.substr(0, eq));
    std::string v = eq == std::string::npos ? "" : pair.substr(eq + 1);
    obj->Set(ctx,
             v8::String::NewFromUtf8(isolate, k.c_str(), v8::NewStringType::kNormal).ToLocalChecked(),
             v8::String::NewFromUtf8(isolate, v.c_str(), v8::NewStringType::kNormal,
                                     (int)v.size()).ToLocalChecked()).Check();
  }
  return obj;
}

static std::string Sekat8PeerAddress(uv_tcp_t* handle) {
  struct sockaddr_storage addr;
  int len = sizeof(addr);
  if (uv_tcp_getpeername(handle, reinterpret_cast<struct sockaddr*>(&addr), &len) != 0)
    return "";
  char host[128];
  host[0] = 0;
  if (addr.ss_family == AF_INET) {
    if (uv_ip4_name(reinterpret_cast<struct sockaddr_in*>(&addr), host, sizeof(host)) != 0)
      return "";
  } else if (addr.ss_family == AF_INET6) {
    if (uv_ip6_name(reinterpret_cast<struct sockaddr_in6*>(&addr), host, sizeof(host)) != 0)
      return "";
  } else {
    return "";
  }
  return host;
}

// Build a request object bound to a connection.
static v8::Local<v8::Object> MakeRequest(v8::Isolate* isolate,
                                         HttpConn* conn,
                                         const std::string& method,
                                         const std::string& url,
                                         const std::string& version,
                                         const std::map<std::string, std::string>& headers) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto obj = v8::Object::New(isolate);

  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "method"),
    v8::String::NewFromUtf8(isolate, method.c_str(),
                            v8::NewStringType::kNormal).ToLocalChecked()).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "url"),
    v8::String::NewFromUtf8(isolate, url.c_str(),
                            v8::NewStringType::kNormal).ToLocalChecked()).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "httpVersion"),
    v8::String::NewFromUtf8(isolate, version.c_str(),
                            v8::NewStringType::kNormal).ToLocalChecked()).Check();

  auto headers_obj = v8::Object::New(isolate);
  for (auto& kv : headers) {
    headers_obj->Set(ctx,
      v8::String::NewFromUtf8(isolate, kv.first.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked(),
      v8::String::NewFromUtf8(isolate, kv.second.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked()).Check();
  }
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "headers"),
           headers_obj).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "query"),
           HttpQueryObject(isolate, ctx, url)).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "cookies"),
           HttpCookieObject(isolate, ctx, headers)).Check();
  std::string peer = Sekat8PeerAddress(&conn->handle);
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "remoteAddress"),
           v8::String::NewFromUtf8(isolate, peer.c_str(), v8::NewStringType::kNormal,
                                   (int)peer.size()).ToLocalChecked()).Check();

  // EventEmitter methods for 'data'/'end'.
  MakeEmitterMethods(isolate, obj);

  return hs.Escape(obj);
}

// ---------------------------------------------------------------------------
// WebSocket (RFC 6455) — server side, minimal but functional
//   server.on('websocket', (ws) => {
//     ws.on('message', (msg) => ws.send('echo: ' + msg));
//     ws.on('close', () => {});
//     ws.send(text); ws.close();
//   });
// ---------------------------------------------------------------------------
static std::string HttpLower(std::string s) {
  for (auto& c : s) c = (char)std::tolower((unsigned char)c);
  return s;
}

// Case-insensitive header lookup.
static bool HttpHeader(const std::map<std::string, std::string>& headers,
                       const std::string& name, std::string& out) {
  std::string want = HttpLower(name);
  for (const auto& kv : headers) {
    if (HttpLower(kv.first) == want) { out = kv.second; return true; }
  }
  return false;
}

static std::string WsAcceptKey(const std::string& client_key) {
  std::string src = client_key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
  Sha1Ctx sha;
  Sha1Update(sha, reinterpret_cast<const uint8_t*>(src.data()), src.size());
  auto digest = Sha1Final(sha);
  return BufBase64Encode(digest.data(), digest.size());
}

struct WsWriteReq {
  uv_write_t req;
  char*      data = nullptr;
  HttpConn*  conn = nullptr;
  bool       shutdown_after = false;
};

static void WsWriteDone(uv_write_t* req, int) {
  auto* w = reinterpret_cast<WsWriteReq*>(req);
  HttpConn* c = w->conn;
  bool shut = w->shutdown_after;
  delete[] w->data;
  delete w;
  if (!shut || !c) return;
  c->shutdown_req.data = c;
  uv_shutdown(&c->shutdown_req, (uv_stream_t*)&c->handle,
              [](uv_shutdown_t* sreq, int) {
                auto* c2 = static_cast<HttpConn*>(sreq->data);
                uv_close((uv_handle_t*)&c2->handle, [](uv_handle_t* h) {
                  delete reinterpret_cast<HttpConn*>(h->data);
                });
              });
}

// Queue one frame (server frames are never masked).
static void WsSendFrame(HttpConn* conn, uint8_t opcode, const std::string& payload) {
  std::string frame;
  frame.reserve(payload.size() + 10);
  frame += (char)(0x80 | opcode);           // FIN + opcode
  size_t len = payload.size();
  if (len < 126) {
    frame += (char)len;
  } else if (len <= 0xFFFF) {
    frame += (char)126;
    frame += (char)((len >> 8) & 0xFF);
    frame += (char)(len & 0xFF);
  } else {
    frame += (char)127;
    for (int i = 7; i >= 0; --i) frame += (char)((len >> (8 * i)) & 0xFF);
  }
  frame += payload;
  HttpWriteRaw(conn, frame, false);
}

// ws.send(text)
static void WsSend(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  auto* conn = reinterpret_cast<HttpConn*>(
      args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG));
  if (!conn || args.Length() < 1) return;

  std::string payload;
  if (args[0]->IsString()) {
    v8::String::Utf8Value s(isolate, args[0]);
    payload.assign(*s ? *s : "", s.length());
  } else {
    size_t len = 0;
    uint8_t* data = BufBytes(isolate, args[0], &len);
    if (data) {
      WsSendFrame(conn, 0x2, std::string(reinterpret_cast<char*>(data), len));
      return;
    }
  }
  WsSendFrame(conn, 0x1, payload);
}

// ws.close()
static void WsClose(const v8::FunctionCallbackInfo<v8::Value>& args) {
  auto* conn = reinterpret_cast<HttpConn*>(
      args.This()->GetAlignedPointerFromInternalField(0, SEKAT8_FIELD_TAG));
  if (!conn) return;
  WsSendFrame(conn, 0x8, "");
  uv_close((uv_handle_t*)&conn->handle, [](uv_handle_t* h) {
    auto* c = reinterpret_cast<HttpConn*>(h->data);
    delete c;
  });
}

// Build the JS ws object bound to a connection.
static v8::Local<v8::Object> MakeWsObject(v8::Isolate* isolate, HttpConn* conn) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  auto tmpl = v8::ObjectTemplate::New(isolate);
  tmpl->SetInternalFieldCount(1);
  auto obj = tmpl->NewInstance(ctx).ToLocalChecked();
  obj->SetAlignedPointerInInternalField(0, conn, SEKAT8_FIELD_TAG);
  MakeEmitterMethods(isolate, obj);

  auto def = [&](const char* name, v8::FunctionCallback cb) {
    obj->Set(ctx, v8::String::NewFromUtf8(isolate, name, v8::NewStringType::kNormal,
                                          (int)std::strlen(name)).ToLocalChecked(),
             v8::Function::New(ctx, cb).ToLocalChecked()).Check();
  };
  def("send", WsSend);
  def("close", WsClose);

  return hs.Escape(obj);
}

// Emit an event on the ws object with one string argument.
static void WsEmit(v8::Isolate* isolate, v8::Local<v8::Context> ctx,
                   v8::Local<v8::Object> ws, const char* event,
                   const std::string& payload) {
  auto emit_v = ws->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
                    .ToLocalChecked();
  if (!emit_v->IsFunction()) return;
  v8::Local<v8::Value> args[] = {
    v8::String::NewFromUtf8(isolate, event, v8::NewStringType::kNormal,
                            (int)std::strlen(event)).ToLocalChecked(),
    v8::String::NewFromUtf8(isolate, payload.data(), v8::NewStringType::kNormal,
                            (int)payload.size()).ToLocalChecked() };
  Sekat8CallIgnore(emit_v.As<v8::Function>(), ctx, ws, 2, args);
}

#include "terminal.h"

// Parse and dispatch buffered client frames.
static void WsProcessFrames(HttpConn* conn) {
  if (conn->term || conn->term_wait) {
    Sekat8TermConsume(conn);
    return;
  }
  v8::Isolate* isolate = sekat8::g_runtime->isolate;
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  v8::Local<v8::Object> ws = conn->ws_obj.Get(isolate);

  for (;;) {
    const std::string& buf = conn->read_buf;
    if (buf.size() < 2) return;

    uint8_t b0 = (uint8_t)buf[0];
    uint8_t b1 = (uint8_t)buf[1];
    uint8_t opcode = b0 & 0x0F;
    bool masked = (b1 & 0x80) != 0;
    uint64_t len = b1 & 0x7F;
    size_t offset = 2;

    if (len == 126) {
      if (buf.size() < 4) return;
      len = ((uint64_t)(uint8_t)buf[2] << 8) | (uint8_t)buf[3];
      offset = 4;
    } else if (len == 127) {
      if (buf.size() < 10) return;
      len = 0;
      for (int i = 0; i < 8; ++i)
        len = (len << 8) | (uint8_t)buf[2 + i];
      offset = 10;
    }

    uint8_t mask[4] = {0, 0, 0, 0};
    if (masked) {
      if (buf.size() < offset + 4) return;
      for (int i = 0; i < 4; ++i) mask[i] = (uint8_t)buf[offset + i];
      offset += 4;
    }
    if (len > (8ull * 1024 * 1024)) {
      if (!uv_is_closing((uv_handle_t*)&conn->handle)) {
        uv_close((uv_handle_t*)&conn->handle, [](uv_handle_t* h) {
          delete reinterpret_cast<HttpConn*>(h->data);
        });
      }
      return;
    }
    if (offset > buf.size() || len > buf.size() - offset) return;

    std::string payload = buf.substr(offset, (size_t)len);
    if (masked) {
      for (size_t i = 0; i < payload.size(); ++i)
        payload[i] = (char)((uint8_t)payload[i] ^ mask[i % 4]);
    }
    conn->read_buf.erase(0, offset + (size_t)len);

    if (opcode == 0x8) {          // close
      if (conn->term) Sekat8TermClose(conn);
      WsSendFrame(conn, 0x8, "");
      WsEmit(isolate, ctx, ws, "close", "");
      uv_close((uv_handle_t*)&conn->handle, [](uv_handle_t* h) {
        delete reinterpret_cast<HttpConn*>(h->data);
      });
      return;
    }
    if (opcode == 0x9) {          // ping -> pong
      WsSendFrame(conn, 0xA, payload);
      continue;
    }
    if (opcode == 0xA) continue;  // pong: ignore

    // text (0x1) / binary (0x2) / continuation (0x0)
    if (opcode == 0x1 || opcode == 0x2 || opcode == 0x0) {
      WsEmit(isolate, ctx, ws, "message", payload);
    }
  }
}

// Write raw bytes on the connection (used for the 101 handshake).
static void HttpWriteRaw(HttpConn* conn, const std::string& data, bool shutdown_after) {
  std::string out = conn->tls_ready ? Sekat8TlsSeal(conn, data) : data;
  if (out.empty() && !data.empty()) return;
  auto* w = new WsWriteReq();
  w->conn = conn;
  w->shutdown_after = shutdown_after;
  w->data = new char[out.size()];
  std::memcpy(w->data, out.data(), out.size());
  uv_buf_t buf = uv_buf_init(w->data, (unsigned int)out.size());
  uv_write(&w->req, (uv_stream_t*)&conn->handle, &buf, 1, WsWriteDone);
}

// ---------------------------------------------------------------------------
// Connection handling
// ---------------------------------------------------------------------------
static void OnConnection(uv_stream_t* server, int status);

static std::string Sekat8DevGen() {
  const char* path = std::getenv("SEKAT8_DEV_RELOAD");
  if (!path || !path[0]) return "0";
  std::ifstream in(path);
  std::string gen;
  std::getline(in, gen);
  if (gen.empty()) return "0";
  return gen;
}

struct Sekat8DevHold {
  uv_fs_event_t watch{};
  bool watching = false;
  std::string filename;
  std::vector<HttpConn*> waiters;
};
static Sekat8DevHold g_dev_hold;

static void Sekat8DevForget(HttpConn* conn) {
  auto& w = g_dev_hold.waiters;
  w.erase(std::remove(w.begin(), w.end(), conn), w.end());
}

static std::string Sekat8DevBody(const std::string& gen) {
  std::string json = "{\"gen\":\"";
  for (unsigned char c : gen) {
    if (c == '"' || c == '\\') json += '\\';
    if (c >= 32) json += (char)c;
  }
  json += "\"}";
  return "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " +
         std::to_string(json.size()) +
         "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n" + json;
}

static void Sekat8SendAndClose(HttpConn* conn, const std::string& full);

static void Sekat8DevReleaseWaiters() {
  std::string gen = Sekat8DevGen();
  std::vector<HttpConn*> ready;
  ready.swap(g_dev_hold.waiters);
  for (HttpConn* c : ready) {
    if (!c || c->dev_replying) continue;
    c->dev_waiting = false;
    c->dev_replying = true;
    uv_read_stop((uv_stream_t*)&c->handle);
    Sekat8SendAndClose(c, Sekat8DevBody(gen));
  }
}

static void Sekat8DevOnReloadFile(uv_fs_event_t*, const char* filename, int, int status) {
  if (status != 0 || !filename) return;
  std::string got = filename, want = g_dev_hold.filename;
  for (auto& c : got) c = (char)std::tolower((unsigned char)c);
  for (auto& c : want) c = (char)std::tolower((unsigned char)c);
  if (got != want) return;
  Sekat8DevReleaseWaiters();
}

static void Sekat8DevArmWatch(uv_loop_t* loop) {
  if (g_dev_hold.watching) return;
  const char* path = std::getenv("SEKAT8_DEV_RELOAD");
  if (!path || !path[0]) return;
  fs::path file(path);
  g_dev_hold.filename = file.filename().string();
  if (uv_fs_event_init(loop, &g_dev_hold.watch) != 0) return;
  if (uv_fs_event_start(&g_dev_hold.watch, Sekat8DevOnReloadFile,
                        file.parent_path().string().c_str(), 0) != 0) {
    uv_close(reinterpret_cast<uv_handle_t*>(&g_dev_hold.watch), nullptr);
    return;
  }
  g_dev_hold.watching = true;
}

static void Sekat8SendAndClose(HttpConn* conn, const std::string& full) {
  if (conn->tls_ready) {
    conn->keep_alive = false;
    HttpWriteRaw(conn, full, true);
    return;
  }
  auto* buf = new char[full.size()];
  std::memcpy(buf, full.data(), full.size());
  conn->write_buf = std::make_shared<uv_buf_t>();
  conn->write_buf->base = buf;
  conn->write_buf->len = (unsigned int)full.size();
  conn->keep_alive = false;
  conn->write_req.data = conn;
  uv_write(&conn->write_req, (uv_stream_t*)&conn->handle,
           conn->write_buf.get(), 1,
           [](uv_write_t* req, int) {
             auto* c = static_cast<HttpConn*>(req->data);
             delete[] (char*)c->write_buf->base;
             c->write_buf.reset();
             c->shutdown_req.data = c;
             uv_shutdown(&c->shutdown_req, (uv_stream_t*)&c->handle,
                         [](uv_shutdown_t* sreq, int) {
                           auto* c2 = static_cast<HttpConn*>(sreq->data);
                           uv_close((uv_handle_t*)&c2->handle,
                                    [](uv_handle_t* h) {
                                      delete reinterpret_cast<HttpConn*>(h->data);
                                    });
                         });
           });
}

static bool Sekat8SecretRel(const std::string& rel) {
  std::string seg;
  auto hidden = [](const std::string& name) {
    if (name.empty()) return false;
    if (name[0] == '.') return true;
    std::string lower = name;
    for (char& c : lower) c = (char)std::tolower((unsigned char)c);
    if (lower == "config.json" || lower == "authorized_keys" || lower == "id_rsa" ||
        lower == "id_ed25519" || lower == "busybox")
      return true;
    auto dot = lower.rfind('.');
    if (dot == std::string::npos) return false;
    std::string ext = lower.substr(dot);
    return ext == ".php" || ext == ".phtml" || ext == ".phar" || ext == ".pem" ||
           ext == ".key" || ext == ".sql" || ext == ".so" || ext == ".dll" ||
           ext == ".env";
  };
  for (size_t i = 0; i <= rel.size(); ++i) {
    if (i == rel.size() || rel[i] == '/' || rel[i] == '\\') {
      if (hidden(seg)) return true;
      seg.clear();
    } else {
      seg.push_back(rel[i]);
    }
  }
  return false;
}

static bool Sekat8ReadUnder(const fs::path& root, const std::string& rel,
                           std::string* body, fs::path* file) {
  if (Sekat8SecretRel(rel)) return false;
  fs::path full = (root / fs::path(rel)).lexically_normal();
  fs::path root_n = root.lexically_normal();
  if (!Sekat8InsideRoot(full, root_n)) return false;
  std::error_code ec;
  if (!fs::is_regular_file(full, ec)) return false;
  std::ifstream in(full, std::ios::binary);
  if (!in) return false;
  in.seekg(0, std::ios::end);
  std::streamoff n = in.tellg();
  if (n < 0) return false;
  in.seekg(0, std::ios::beg);
  body->assign((size_t)n, '\0');
  if (n > 0) in.read(&(*body)[0], n);
  if (!in && !in.eof()) return false;
  *file = full;
  return true;
}

static bool Sekat8TryRels(const fs::path& root, const std::vector<std::string>& rels,
                        std::string* body, fs::path* file) {
  for (const auto& rel : rels) {
    if (Sekat8ReadUnder(root, rel, body, file)) return true;
  }
  return false;
}

// "dependencies": { "cotoh": "1.0.0" } -> modules/cotoh/index.js
// The key is the module name. The value is its version.
static bool Sekat8DependencyDir(const fs::path& base, const std::string& name,
                              fs::path* dir) {
  std::string obj;
  std::string version;
  std::string json = ReadManifestFile(base / "project.json");
  if (!JsonFindObjectBody(json, "dependencies", obj)) return false;
  if (!JsonFindString(obj, name, version) || version.empty()) return false;
  if (name.empty() || name.find("..") != std::string::npos ||
      name.find('/') != std::string::npos ||
      name.find('\\') != std::string::npos ||
      name.find(':') != std::string::npos)
    return false;
  *dir = (base / "modules" / name).lexically_normal();
  std::error_code ec;
  return fs::is_directory(*dir, ec);
}

static bool Sekat8HasExt(const std::string& seg) {
  auto dot = seg.rfind('.');
  if (dot == std::string::npos || dot == 0 || dot + 1 >= seg.size()) return false;
  for (size_t i = dot + 1; i < seg.size(); ++i) {
    if (!std::isalnum((unsigned char)seg[i])) return false;
  }
  return true;
}

static std::string Sekat8JsQuote(const std::string& s) {
  std::string out = "\"";
  for (unsigned char c : s) {
    if (c == '\\' || c == '"') {
      out.push_back('\\');
      out.push_back((char)c);
    } else if (c == '\n') out += "\\n";
    else if (c == '\r') out += "\\r";
    else if (c < 0x20) continue;
    else out.push_back((char)c);
  }
  out.push_back('"');
  return out;
}

// import "./x.css" arrives as a module script. The browser rejects text/css
// there, so the same URL answers with a module that applies the stylesheet.
// A <link rel="stylesheet"> still receives the CSS file.
static std::string Sekat8CssModuleJs(const std::string& href) {
  std::string q = Sekat8JsQuote(href);
  return
      "const href = " + q + ";\n"
      "if (typeof document !== \"undefined\") {\n"
      "  const sel = \"link[data-sekat8-css=\" + JSON.stringify(href) + \"]\";\n"
      "  let link = document.head && document.head.querySelector(sel);\n"
      "  if (!link) {\n"
      "    link = document.createElement(\"link\");\n"
      "    link.rel = \"stylesheet\";\n"
      "    link.href = href;\n"
      "    link.setAttribute(\"data-sekat8-css\", href);\n"
      "    const ready = new Promise((resolve, reject) => {\n"
      "      link.addEventListener(\"load\", () => resolve(), { once: true });\n"
      "      link.addEventListener(\"error\", () => reject(new Error(href)), { once: true });\n"
      "    });\n"
      "    (document.head || document.documentElement).appendChild(link);\n"
      "    await ready;\n"
      "  }\n"
      "}\n"
      "export {};\n";
}

static bool Sekat8ModuleScriptRequest(const std::map<std::string, std::string>& headers) {
  std::string dest;
  return HttpHeader(headers, "Sec-Fetch-Dest", dest) && HttpLower(dest) == "script";
}

static void Sekat8SendPublic(HttpConn* conn, const std::string& method,
                           const std::string& url, const fs::path& file,
                           std::string body,
                           const std::map<std::string, std::string>& headers) {
  conn->allow_gzip = false;
  conn->drop_body = false;
  ResState st;
  st.conn = conn;
  st.status_code = 200;
  st.status_message = "OK";
  std::string mime = StaticMime(file.extension().string());
  std::string ext = file.extension().string();
  for (auto& c : ext) c = (char)std::tolower((unsigned char)c);
  if (ext == ".css" && Sekat8ModuleScriptRequest(headers)) {
    std::string href = url;
    auto hash = href.find('#');
    if (hash != std::string::npos) href.resize(hash);
    body = Sekat8CssModuleJs(href);
    mime = "text/javascript; charset=utf-8";
  }
  bool html = mime.find("text/html") != std::string::npos;
  st.headers["Content-Type"] = mime;
  if (html && conn->public_status == 404) {
    st.status_code = 404;
    st.status_message = "Not Found";
  }
  if (conn->spa_fragment && !conn->spa_rest.empty())
    st.headers["X-Sekat8-Data"] = conn->spa_rest;
  bool script = mime.find("javascript") != std::string::npos ||
                mime.find("text/css") != std::string::npos ||
                file.extension().empty();
  if (html) {
    st.headers["Cache-Control"] = "no-store";
  } else if (script) {
    std::error_code ec;
    auto mt = fs::last_write_time(file, ec);
    unsigned long long ticks = ec ? 0 : (unsigned long long)mt.time_since_epoch().count();
    st.headers["ETag"] = "\"" + std::to_string(body.size()) + "-" + std::to_string(ticks) + "\"";
    st.headers["Cache-Control"] = "no-cache";
  } else {
    std::error_code ec;
    auto mt = fs::last_write_time(file, ec);
    unsigned long long ticks = ec ? 0 : (unsigned long long)mt.time_since_epoch().count();
    size_t full = body.size();
    std::string etag = "\"" + std::to_string(full) + "-" + std::to_string(ticks) + "\"";
    st.headers["ETag"] = etag;
    st.headers["Cache-Control"] = "public, max-age=3600";
    st.headers["Accept-Ranges"] = "bytes";
    std::string inm;
    if (HttpHeader(headers, "If-None-Match", inm) && inm.find(etag) != std::string::npos) {
      st.status_code = 304;
      st.status_message = "Not Modified";
      body.clear();
      Sekat8CommitResponse(conn, &st, std::move(body));
      return;
    }
    std::string range;
    if (method == "GET" && full > 0 && HttpHeader(headers, "Range", range)) {
      std::string low = HttpLower(range);
      if (low.rfind("bytes=", 0) == 0) {
        std::string spec = range.substr(6);
        auto dash = spec.find('-');
        bool ok = dash != std::string::npos;
        size_t start = 0, end = full - 1;
        if (ok) {
          std::string a = spec.substr(0, dash), b = spec.substr(dash + 1);
          if (a.empty() && !b.empty()) {
            size_t n = (size_t)std::strtoull(b.c_str(), nullptr, 10);
            ok = n > 0 && n <= full;
            if (ok) start = full - n;
          } else if (!a.empty()) {
            start = (size_t)std::strtoull(a.c_str(), nullptr, 10);
            if (!b.empty()) end = (size_t)std::strtoull(b.c_str(), nullptr, 10);
            if (end >= full) end = full - 1;
            ok = start < full && start <= end;
          } else ok = false;
        }
        if (!ok) {
          st.status_code = 416;
          st.status_message = "Range Not Satisfiable";
          st.headers["Content-Range"] = "bytes */" + std::to_string(full);
          body.clear();
        } else {
          body = body.substr(start, end - start + 1);
          st.status_code = 206;
          st.status_message = "Partial Content";
          st.headers["Content-Range"] = "bytes " + std::to_string(start) + "-" +
                                        std::to_string(end) + "/" + std::to_string(full);
        }
      }
    }
  }
  std::string accept;
  if (method != "HEAD" && (st.status_code == 200 || st.status_code == 404) &&
      HttpHeader(headers, "Accept-Encoding", accept) &&
      HttpLower(accept).find("gzip") != std::string::npos)
    conn->allow_gzip = true;
  if (method == "HEAD") conn->drop_body = true;
  Sekat8CommitResponse(conn, &st, std::move(body));
}

// Pages, CSS, JS, images, and fonts under public/ are served here.
// /js, /css, /fonts, and /images are read from public/assets/.
// A name in project.json dependencies, such as /cotoh, is modules/<name>/index.js.
// /cotoh/index.js is the same file. Names that are not listed are not served.
// server.js only sees requests that are not one of those files.
static size_t HtmlFindTag(const std::string& low, const std::string& name, size_t from,
                          bool closing) {
  std::string needle = closing ? ("</" + name) : ("<" + name);
  size_t at = from;
  while ((at = low.find(needle, at)) != std::string::npos) {
    size_t n = at + needle.size();
    char c = n < low.size() ? low[n] : 0;
    if (c == '>' || c == ' ' || c == '\t' || c == '\n' || c == '\r' ||
        (!closing && c == '/'))
      return at;
    at = n;
  }
  return std::string::npos;
}

static size_t HtmlTagEnd(const std::string& html, size_t open_lt) {
  bool in_q = false;
  char q = 0;
  for (size_t i = open_lt; i < html.size(); ++i) {
    char c = html[i];
    if (in_q) {
      if (c == q) in_q = false;
      continue;
    }
    if (c == '"' || c == '\'') {
      in_q = true;
      q = c;
      continue;
    }
    if (c == '>') return i;
  }
  return std::string::npos;
}

static std::string HtmlTrim(const std::string& s) {
  size_t a = 0, b = s.size();
  while (a < b && (s[a] == ' ' || s[a] == '\t' || s[a] == '\n' || s[a] == '\r')) ++a;
  while (b > a && (s[b - 1] == ' ' || s[b - 1] == '\t' || s[b - 1] == '\n' ||
                   s[b - 1] == '\r'))
    --b;
  return s.substr(a, b - a);
}

static std::string HtmlEscapeAttr(const std::string& s) {
  std::string o;
  for (char c : s) {
    if (c == '&') o += "&amp;";
    else if (c == '"') o += "&quot;";
    else if (c == '<') o += "&lt;";
    else o.push_back(c);
  }
  return o;
}

static std::string HtmlDecodeBasic(std::string s) {
  auto rep = [&](const std::string& from, const std::string& to) {
    size_t i = 0;
    while ((i = s.find(from, i)) != std::string::npos) {
      s.replace(i, from.size(), to);
      i += to.size();
    }
  };
  rep("&quot;", "\"");
  rep("&lt;", "<");
  rep("&gt;", ">");
  rep("&amp;", "&");
  return s;
}

static bool HtmlInner(const std::string& html, const std::string& name, std::string* inner) {
  std::string low = HttpLower(html);
  size_t open = HtmlFindTag(low, name, 0, false);
  if (open == std::string::npos) return false;
  size_t gt = HtmlTagEnd(html, open);
  if (gt == std::string::npos) return false;
  if (gt > open && html[gt - 1] == '/') {
    *inner = "";
    return true;
  }
  size_t close = HtmlFindTag(low, name, gt + 1, true);
  if (close == std::string::npos) return false;
  *inner = html.substr(gt + 1, close - (gt + 1));
  return true;
}

static std::string HtmlMetaContent(const std::string& html, const std::string& attr,
                                   const std::string& value) {
  std::string low = HttpLower(html);
  std::string want1 = attr + "=\"" + HttpLower(value) + "\"";
  std::string want2 = attr + "='" + HttpLower(value) + "'";
  size_t i = 0;
  while ((i = low.find("<meta", i)) != std::string::npos) {
    size_t gt = html.find('>', i);
    if (gt == std::string::npos) break;
    std::string tag = low.substr(i, gt - i);
    if (tag.find(want1) != std::string::npos || tag.find(want2) != std::string::npos) {
      auto c = tag.find("content=");
      if (c == std::string::npos) return "";
      char q = tag[c + 8];
      if (q != '"' && q != '\'') return "";
      size_t end = tag.find(q, c + 9);
      if (end == std::string::npos) return "";
      return HtmlDecodeBasic(html.substr(i + c + 9, end - (c + 9)));
    }
    i = gt + 1;
  }
  return "";
}

static std::string HtmlPlain(const std::string& html) {
  std::string o;
  bool tag = false;
  for (char c : html) {
    if (c == '<') tag = true;
    else if (c == '>') tag = false;
    else if (!tag) o.push_back(c == '\n' || c == '\r' || c == '\t' ? ' ' : c);
  }
  std::string t;
  bool sp = false;
  for (char c : HtmlTrim(o)) {
    if (c == ' ') { if (!sp && !t.empty()) { t.push_back(' '); sp = true; } }
    else { t.push_back(c); sp = false; }
  }
  if (t.size() > 180) t.resize(180);
  return t;
}

static std::string HtmlFirstImg(const std::string& html) {
  std::string low = HttpLower(html);
  size_t i = low.find("<img");
  if (i == std::string::npos) return "";
  size_t gt = html.find('>', i);
  if (gt == std::string::npos) return "";
  std::string tag = html.substr(i, gt - i);
  std::string lowtag = HttpLower(tag);
  auto s = lowtag.find("src=");
  if (s == std::string::npos) return "";
  char q = tag[s + 4];
  if (q != '"' && q != '\'') return "";
  size_t end = tag.find(q, s + 5);
  if (end == std::string::npos) return "";
  return html.substr(s + 5, end - (s + 5));
}

static void HtmlInsertHead(std::string* shell, const std::string& snippet) {
  std::string low = HttpLower(*shell);
  size_t close = HtmlFindTag(low, "title", 0, true);
  size_t gt = close == std::string::npos ? std::string::npos : shell->find('>', close);
  if (gt != std::string::npos) { shell->insert(gt + 1, snippet); return; }
  auto head = shell->rfind("</head>");
  if (head == std::string::npos) head = shell->rfind("</HEAD>");
  if (head == std::string::npos) shell->insert(0, snippet);
  else shell->insert(head, snippet);
}

static std::string Sekat8TitleFromSeg(const std::string& seg) {
  if (seg.empty()) return "";
  std::string o = seg;
  if (o[0] >= 'a' && o[0] <= 'z') o[0] = (char)(o[0] - 'a' + 'A');
  return o;
}

// Document navigations keep the index shell, but the title and the slot are
// the target page so view-source and shared links see that page.
static void Sekat8SpaCompose(std::string* shell, const std::string& page,
                           const std::string& req_path, const std::string& rest,
                           const std::string& abs_url, const std::string& title_fallback) {
  std::string page_title;
  if (HtmlInner(page, "title", &page_title)) page_title = HtmlTrim(page_title);
  if (page_title.empty()) page_title = title_fallback;
  std::string shell_title;
  if (HtmlInner(*shell, "title", &shell_title)) shell_title = HtmlTrim(shell_title);

  std::string low = HttpLower(page);
  std::string fragment;
  bool got = HtmlInner(page, "sekat8-page", &fragment);
  if (!got && low.find("<sekat8-spa") == std::string::npos)
    got = HtmlInner(page, "body", &fragment);
  if (!got && low.find("<html") == std::string::npos) fragment = page;

  if (!page_title.empty()) {
    low = HttpLower(*shell);
    size_t open = HtmlFindTag(low, "title", 0, false);
    if (open != std::string::npos) {
      size_t gt = HtmlTagEnd(*shell, open);
      size_t close = gt == std::string::npos ? std::string::npos
                                            : HtmlFindTag(low, "title", gt + 1, true);
      if (gt != std::string::npos && close != std::string::npos)
        shell->replace(gt + 1, close - (gt + 1), page_title);
    }
    low = HttpLower(*shell);
    if (low.find("property=\"og:title\"") == std::string::npos &&
        low.find("property='og:title'") == std::string::npos) {
      HtmlInsertHead(shell, "<meta property=\"og:title\" content=\"" +
                                 HtmlEscapeAttr(HtmlDecodeBasic(page_title)) + "\">");
    }
  }

  std::string desc = HtmlMetaContent(page, "name", "description");
  if (desc.empty()) desc = HtmlMetaContent(page, "property", "og:description");
  if (desc.empty()) {
    std::string para;
    if (HtmlInner(fragment.empty() ? page : fragment, "p", &para)) desc = HtmlPlain(para);
  }
  low = HttpLower(*shell);
  std::string extra;
  if (!desc.empty() && low.find("name=\"description\"") == std::string::npos &&
      low.find("name='description'") == std::string::npos) {
    extra += "<meta name=\"description\" content=\"" + HtmlEscapeAttr(desc) + "\">";
  }
  if (!desc.empty() && low.find("property=\"og:description\"") == std::string::npos &&
      low.find("property='og:description'") == std::string::npos) {
    extra += "<meta property=\"og:description\" content=\"" + HtmlEscapeAttr(desc) + "\">";
  }
  std::string image = HtmlMetaContent(page, "property", "og:image");
  if (image.empty()) image = HtmlFirstImg(fragment.empty() ? page : fragment);
  if (!image.empty() && image.find("://") == std::string::npos && !image.empty() && image[0] != '/')
    image = "/" + image;
  if (!image.empty() && low.find("property=\"og:image\"") == std::string::npos)
    extra += "<meta property=\"og:image\" content=\"" + HtmlEscapeAttr(image) + "\">";
  if (!abs_url.empty() && low.find("rel=\"canonical\"") == std::string::npos &&
      low.find("rel='canonical'") == std::string::npos)
    extra += "<link rel=\"canonical\" href=\"" + HtmlEscapeAttr(abs_url) + "\">";
  if (!abs_url.empty() && low.find("property=\"og:url\"") == std::string::npos)
    extra += "<meta property=\"og:url\" content=\"" + HtmlEscapeAttr(abs_url) + "\">";
  if (!extra.empty()) HtmlInsertHead(shell, extra);

  low = HttpLower(*shell);
  size_t open = HtmlFindTag(low, "sekat8-spa", 0, false);
  if (open == std::string::npos) return;
  size_t gt = HtmlTagEnd(*shell, open);
  if (gt == std::string::npos || (gt > open && (*shell)[gt - 1] == '/')) return;
  std::string attr = " data-shell-title=\"" + HtmlEscapeAttr(HtmlDecodeBasic(shell_title)) + "\""
                     " data-path=\"" + HtmlEscapeAttr(req_path) + "\""
                     " data-rest=\"" + HtmlEscapeAttr(rest) + "\"";
  shell->insert(gt, attr);
  gt += attr.size();
  low = HttpLower(*shell);
  size_t close = HtmlFindTag(low, "sekat8-spa", gt + 1, true);
  if (close == std::string::npos || HtmlTrim(fragment).empty()) return;
  shell->replace(gt + 1, close - (gt + 1), fragment);
}

static bool Sekat8TryServePublic(HttpConn* conn, const std::string& method,
                               const std::string& url,
                               const std::map<std::string, std::string>& headers) {
  if (method != "GET" && method != "HEAD") return false;
  std::string path = url;
  auto cut = path.find_first_of("?#");
  if (cut != std::string::npos) path.resize(cut);
  if (path.empty()) path = "/";

  std::vector<std::string> segs;
  std::string cur;
  for (char c : path) {
    if (c == '/' || c == '\\') {
      if (!cur.empty()) segs.push_back(cur);
      cur.clear();
    } else {
      cur.push_back(c);
    }
  }
  if (!cur.empty()) segs.push_back(cur);
  for (const auto& s : segs) {
    if (s == "." || s == ".." || s.find(':') != std::string::npos) return false;
  }

  fs::path base = ".";
  if (sekat8::g_runtime && !sekat8::g_runtime->script_dir.empty())
    base = sekat8::g_runtime->script_dir;
  fs::path pub = base / "public";
  std::error_code ec;
  if (!fs::is_directory(pub, ec)) return false;
  conn->spa_fragment = false;
  conn->spa_rest.clear();
  conn->allow_gzip = false;
  conn->drop_body = false;
  conn->public_status = 200;

  if (Sekat8WebsiteFlag("PWA") &&
      (path == "/manifest.webmanifest" || path == "/sekat8-sw.js" ||
       path == "/sekat8-icon-192.png" || path == "/sekat8-icon-512.png")) {
    ResState st;
    st.conn = conn;
    st.status_code = 200;
    st.status_message = "OK";
    st.headers["Cache-Control"] = "no-store";
    std::string payload;
    if (path == "/manifest.webmanifest") {
      st.headers["Content-Type"] = "application/manifest+json";
      payload = Sekat8PwaManifest();
    } else if (path == "/sekat8-sw.js") {
      st.headers["Content-Type"] = "text/javascript; charset=utf-8";
      st.headers["Service-Worker-Allowed"] = "/";
      payload = Sekat8PwaSw();
    } else {
      st.headers["Content-Type"] = "image/png";
      payload = Sekat8PwaIcon(path.find("512") != std::string::npos ? 512 : 192);
    }
    Sekat8CommitResponse(conn, &st, std::move(payload));
    return true;
  }

  std::string body;
  fs::path file;
  auto send = [&](const std::string& rest, const std::string& page) {
    if (!rest.empty()) {
      std::printf("  route: %s -> %s.html | data: %s\n",
                  path.c_str(), page.c_str(), rest.c_str());
    }
    Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
  };

  if (path == "/favicon.ico") {
    if (Sekat8TryRels(pub, {"favicon.ico", "assets/favicon.ico",
                          "assets/images/32x32.png", "images/32x32.png"},
                    &body, &file)) {
      Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
      return true;
    }
    return false;
  }

  // <script type="module" src="form"> asks for /form. A document navigation
  // to the same path uses public/form.html when that page exists.
  if (segs.size() == 1 && !Sekat8HasExt(segs[0])) {
    std::string frag_hdr, accept_hdr;
    bool want_page = (HttpHeader(headers, "X-Sekat8-Fragment", frag_hdr) && !frag_hdr.empty()) ||
                     (HttpHeader(headers, "Accept", accept_hdr) &&
                      HttpLower(accept_hdr).find("text/html") != std::string::npos);
    std::string page_body;
    fs::path page_file;
    bool has_page = want_page &&
                    Sekat8TryRels(pub, {segs[0] + ".html", segs[0] + "/index.html"},
                                &page_body, &page_file);
    if (!has_page) {
      fs::path named;
      if (Sekat8DependencyDir(base, segs[0], &named) &&
          fs::is_regular_file(named / "index.js", ec)) {
        // The browser treats /name as a file, so ./sibling.js resolves to
        // /sibling.js. A script import is sent to /name/index.js, whose URL
        // keeps relative imports inside modules/<name>/.
        if (Sekat8ModuleScriptRequest(headers)) {
          std::string loc = "/" + segs[0] + "/index.js";
          auto q = url.find('?');
          if (q != std::string::npos) {
            auto hash = url.find('#', q);
            loc.append(url, q, hash == std::string::npos ? std::string::npos : hash - q);
          }
          ResState redir;
          redir.conn = conn;
          redir.status_code = 307;
          redir.status_message = "Temporary Redirect";
          redir.headers["Location"] = loc;
          redir.headers["Cache-Control"] = "no-store";
          redir.headers["Content-Type"] = "text/plain; charset=utf-8";
          Sekat8CommitResponse(conn, &redir, "");
          return true;
        }
        if (Sekat8ReadUnder(named, "index.js", &body, &file)) {
          Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
          return true;
        }
      }
    }
  }

  if (!segs.empty() && Sekat8HasExt(segs.back())) {
    std::string rel;
    for (size_t i = 0; i < segs.size(); ++i) {
      if (i) rel += '/';
      rel += segs[i];
    }
    // /js/dll.js, /css/style.css, /images/32x32.png, /fonts/...
    // live under public/assets/.
    bool asset_prefix = segs[0] == "js" || segs[0] == "css" ||
                        segs[0] == "fonts" || segs[0] == "images";
    if (asset_prefix) {
      if (Sekat8TryRels(pub, {std::string("assets/") + rel, rel}, &body, &file)) {
        Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
        return true;
      }
      return false;
    }
    // /cotoh/index.js is the same dependency as src="cotoh".
    fs::path mod_dir;
    Sekat8DependencyDir(base, segs[0], &mod_dir);
    if (!mod_dir.empty() && fs::is_directory(mod_dir, ec)) {
      std::string rest;
      for (size_t i = 1; i < segs.size(); ++i) {
        if (!rest.empty()) rest += '/';
        rest += segs[i];
      }
      if (!rest.empty() && Sekat8ReadUnder(mod_dir, rest, &body, &file)) {
        Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
        return true;
      }
    }
    if (Sekat8ReadUnder(pub, rel, &body, &file)) {
      Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
      return true;
    }
    return false;
  }

  for (size_t i = segs.size(); i >= 1; --i) {
    std::string base_rel;
    for (size_t k = 0; k < i; ++k) {
      if (k) base_rel += '/';
      base_rel += segs[k];
    }
    std::string rest;
    for (size_t k = i; k < segs.size(); ++k) {
      if (!rest.empty()) rest += '/';
      rest += segs[k];
    }
    if (Sekat8TryRels(pub, {base_rel + ".html", base_rel + "/index.html"}, &body, &file)) {
      std::string frag;
      std::string accept;
      bool fragment = HttpHeader(headers, "X-Sekat8-Fragment", frag) && !frag.empty();
      bool doc = HttpHeader(headers, "Accept", accept) &&
                 HttpLower(accept).find("text/html") != std::string::npos;
      if (!fragment && doc && !segs.empty() && segs[0] != "api" && segs[0] != "middleware" &&
          !Sekat8HasExt(segs.back()) && Sekat8WebsiteSpa()) {
        std::string shell;
        fs::path shell_file;
        if (Sekat8ReadUnder(pub, "index.html", &shell, &shell_file) &&
            HttpLower(shell).find("<sekat8-spa") != std::string::npos) {
          std::string host, proto;
          HttpHeader(headers, "Host", host);
          HttpHeader(headers, "X-Forwarded-Proto", proto);
          std::string scheme = !proto.empty() ? proto : (conn->tls_ready ? "https" : "http");
          std::string abs = host.empty() ? path : scheme + "://" + host + path;
          conn->spa_rest = rest;
          Sekat8SpaCompose(&shell, body, path, rest, abs, Sekat8TitleFromSeg(base_rel));
          if (!rest.empty()) {
            std::printf("  route: %s -> index.html | spa | %s.html | data: %s\n",
                        path.c_str(), base_rel.c_str(), rest.c_str());
          } else {
            std::printf("  route: %s -> index.html | spa | %s.html\n",
                        path.c_str(), base_rel.c_str());
          }
          Sekat8SendPublic(conn, method, url, shell_file, std::move(shell), headers);
          return true;
        }
      }
      conn->spa_fragment = fragment;
      conn->spa_rest = rest;
      send(rest, base_rel);
      return true;
    }
  }
  if (segs.empty() && Sekat8ReadUnder(pub, "index.html", &body, &file)) {
    Sekat8SendPublic(conn, method, url, file, std::move(body), headers);
    return true;
  }

  // No page matched. A document route such as /tes uses public/404.html.
  bool page_miss = !segs.empty() && segs[0] != "api" && segs[0] != "middleware" && !Sekat8HasExt(segs.back());
  if (!page_miss) return false;
  std::string missing;
  fs::path missing_file;
  if (!Sekat8ReadUnder(pub, "404.html", &missing, &missing_file)) return false;
  std::string frag_hdr, accept_hdr;
  bool fragment = HttpHeader(headers, "X-Sekat8-Fragment", frag_hdr) && !frag_hdr.empty();
  bool accept_html = HttpHeader(headers, "Accept", accept_hdr) &&
                     HttpLower(accept_hdr).find("text/html") != std::string::npos;
  bool accept_other = HttpHeader(headers, "Accept", accept_hdr) && !accept_html &&
                      HttpLower(accept_hdr).find("*/*") == std::string::npos;
  if (accept_other && !fragment) return false;
  conn->public_status = 404;
  if (!fragment && Sekat8WebsiteSpa()) {
    std::string shell;
    fs::path shell_file;
    if (Sekat8ReadUnder(pub, "index.html", &shell, &shell_file) &&
        HttpLower(shell).find("<sekat8-spa") != std::string::npos) {
      std::string host, proto;
      HttpHeader(headers, "Host", host);
      HttpHeader(headers, "X-Forwarded-Proto", proto);
      std::string scheme = !proto.empty() ? proto : (conn->tls_ready ? "https" : "http");
      std::string abs = host.empty() ? path : scheme + "://" + host + path;
      Sekat8SpaCompose(&shell, missing, path, "", abs, "404");
      std::printf("  route: %s -> index.html | spa | 404.html\n", path.c_str());
      Sekat8SendPublic(conn, method, url, shell_file, std::move(shell), headers);
      return true;
    }
  }
  conn->spa_fragment = fragment;
  std::printf("  route: %s -> 404.html\n", path.c_str());
  Sekat8SendPublic(conn, method, url, missing_file, std::move(missing), headers);
  return true;
}

static void Sekat8AttachForm(v8::Isolate* isolate, v8::Local<v8::Context> ctx,
                           v8::Local<v8::Object> req,
                           const std::map<std::string, std::string>& headers,
                           const std::string& body) {
  std::string ct;
  if (!HttpHeader(headers, "Content-Type", ct)) return;
  std::string low = HttpLower(ct);
  auto fields = v8::Object::New(isolate);
  auto files = v8::Object::New(isolate);
  auto set_str = [&](v8::Local<v8::Object> obj, const std::string& k, const std::string& v) {
    obj->Set(ctx,
             v8::String::NewFromUtf8(isolate, k.c_str(), v8::NewStringType::kNormal).ToLocalChecked(),
             v8::String::NewFromUtf8(isolate, v.c_str(), v8::NewStringType::kNormal,
                                     (int)v.size()).ToLocalChecked()).Check();
  };
  if (low.find("application/x-www-form-urlencoded") != std::string::npos) {
    std::string q = body;
    size_t i = 0;
    while (i < q.size()) {
      size_t amp = q.find('&', i);
      std::string pair = q.substr(i, amp == std::string::npos ? std::string::npos : amp - i);
      i = amp == std::string::npos ? q.size() : amp + 1;
      if (pair.empty()) continue;
      auto eq = pair.find('=');
      set_str(fields, HttpUrlDecode(eq == std::string::npos ? pair : pair.substr(0, eq)),
              HttpUrlDecode(eq == std::string::npos ? "" : pair.substr(eq + 1)));
    }
  } else if (low.find("multipart/form-data") != std::string::npos) {
    auto bpos = low.find("boundary=");
    if (bpos == std::string::npos) return;
    std::string boundary = HttpTrim(ct.substr(bpos + 9));
    auto semi = boundary.find(';');
    if (semi != std::string::npos) boundary.resize(semi);
    boundary = HttpTrim(boundary);
    if (!boundary.empty() && boundary.front() == '"') {
      if (boundary.size() >= 2 && boundary.back() == '"')
        boundary = boundary.substr(1, boundary.size() - 2);
    }
    std::string mark = "--" + boundary;
    size_t i = 0;
    while ((i = body.find(mark, i)) != std::string::npos) {
      i += mark.size();
      if (i + 1 < body.size() && body[i] == '-' && body[i + 1] == '-') break;
      if (i + 1 < body.size() && body[i] == '\r' && body[i + 1] == '\n') i += 2;
      size_t hend = body.find("\r\n\r\n", i);
      if (hend == std::string::npos) break;
      std::string hdr = body.substr(i, hend - i);
      size_t start = hend + 4;
      size_t next = body.find("\r\n" + mark, start);
      size_t end = next == std::string::npos ? body.size() : next;
      std::string part = body.substr(start, end - start);
      std::string hlow = HttpLower(hdr);
      std::string name, filename, ctype;
      auto n = hlow.find("name=\"");
      if (n != std::string::npos) {
        size_t e = hdr.find('"', n + 6);
        if (e != std::string::npos) name = hdr.substr(n + 6, e - (n + 6));
      }
      auto f = hlow.find("filename=\"");
      if (f != std::string::npos) {
        size_t e = hdr.find('"', f + 10);
        if (e != std::string::npos) filename = hdr.substr(f + 10, e - (f + 10));
      }
      auto t = hlow.find("content-type:");
      if (t != std::string::npos) {
        size_t e = hdr.find("\r\n", t);
        ctype = HttpTrim(hdr.substr(t + 13, e == std::string::npos ? std::string::npos : e - (t + 13)));
      }
      if (!name.empty() && filename.empty()) set_str(fields, name, part);
      else if (!name.empty()) {
        auto file = v8::Object::New(isolate);
        set_str(file, "filename", filename);
        set_str(file, "type", ctype.empty() ? "application/octet-stream" : ctype);
        file->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "data"),
                  MakeBufferFromBytes(isolate, reinterpret_cast<const uint8_t*>(part.data()),
                                      part.size())).Check();
        files->Set(ctx,
                   v8::String::NewFromUtf8(isolate, name.c_str(), v8::NewStringType::kNormal).ToLocalChecked(),
                   file).Check();
      }
      i = end;
    }
  } else {
    return;
  }
  req->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "fields"), fields).Check();
  req->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "files"), files).Check();
}

// A dependency named in project.json may ship modules/<name>/server.cjs.
// exports.handle(req, res) returns true when that module owns the request.
// server.js stays the short file written by sekat8 init.
static bool Sekat8DependencyHandled(v8::Isolate* isolate, v8::Local<v8::Context> ctx,
                                  v8::Local<v8::Value> req, v8::Local<v8::Value> res) {
  static bool ready = false;
  static auto* hooks = new std::vector<v8::Global<v8::Function>>();
  if (!ready) {
    ready = true;
    std::string json = ReadManifestFile(Sekat8ProjectBase() / "project.json");
    std::string obj;
    if (JsonFindObjectBody(json, "dependencies", obj)) {
      int depth = 0;
      for (size_t i = 0; i < obj.size(); ++i) {
        char c = obj[i];
        if (c == '"') {
          size_t q2 = i + 1;
          while (q2 < obj.size()) {
            if (obj[q2] == '\\' && q2 + 1 < obj.size()) { q2 += 2; continue; }
            if (obj[q2] == '"') break;
            ++q2;
          }
          if (q2 >= obj.size()) break;
          if (depth == 1) {
            size_t after = q2 + 1;
            while (after < obj.size() &&
                   (obj[after] == ' ' || obj[after] == '\t' ||
                    obj[after] == '\n' || obj[after] == '\r'))
              ++after;
            if (after < obj.size() && obj[after] == ':') {
              std::string name = obj.substr(i + 1, q2 - i - 1);
              bool safe = !name.empty() &&
                          name.find("..") == std::string::npos &&
                          name.find('/') == std::string::npos &&
                          name.find('\\') == std::string::npos &&
                          name.find(':') == std::string::npos;
              fs::path file = Sekat8ProjectBase() / "modules" / name / "server.cjs";
              std::error_code ec;
              if (safe && fs::is_regular_file(file, ec)) {
                v8::Local<v8::Value> require_v;
                if (ctx->Global()
                        ->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "require"))
                        .ToLocal(&require_v) &&
                    require_v->IsFunction()) {
                  std::string spec = "./modules/" + name + "/server.cjs";
                  v8::Local<v8::Value> arg = v8::String::NewFromUtf8(
                      isolate, spec.c_str(), v8::NewStringType::kNormal,
                      (int)spec.size()).ToLocalChecked();
                  v8::TryCatch tc(isolate);
                  v8::Local<v8::Value> exported;
                  if (require_v.As<v8::Function>()->Call(ctx, ctx->Global(), 1, &arg)
                          .ToLocal(&exported) &&
                      exported->IsObject()) {
                    v8::Local<v8::Value> handle_v;
                    if (exported.As<v8::Object>()
                            ->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "handle"))
                            .ToLocal(&handle_v) &&
                        handle_v->IsFunction()) {
                      hooks->emplace_back(isolate, handle_v.As<v8::Function>());
                    }
                  } else if (tc.HasCaught()) {
                    v8::String::Utf8Value ex(isolate, tc.Exception());
                    std::fprintf(stderr, "dependency %s: %s\n", name.c_str(),
                                 *ex ? *ex : "?");
                  }
                }
              }
            }
          }
          i = q2;
          continue;
        }
        if (c == '{' || c == '[') ++depth;
        else if ((c == '}' || c == ']') && depth) --depth;
      }
    }
  }

  for (auto& hook : *hooks) {
    v8::TryCatch tc(isolate);
    v8::Local<v8::Value> argv[] = { req, res };
    v8::Local<v8::Value> result;
    if (!hook.Get(isolate)->Call(ctx, ctx->Global(), 2, argv).ToLocal(&result)) {
      if (tc.HasCaught()) {
        v8::String::Utf8Value ex(isolate, tc.Exception());
        std::fprintf(stderr, "Uncaught (dependency): %s\n", *ex ? *ex : "?");
      }
      continue;
    }
    if (result->IsTrue()) return true;
  }
  return false;
}

static void EmitRequest(HttpConn* conn) {
  v8::Isolate* isolate = sekat8::g_runtime->isolate;
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  // Parse the buffered data.
  std::string method, url, version, body;
  std::map<std::string, std::string> headers;
  if (!HttpParseRequest(conn->read_buf, method, url, version, headers, body)) {
    // Malformed; ignore for now.
    return;
  }
  std::string declared;
  if (HttpHeader(headers, "Content-Length", declared)) {
    long long n = 0;
    bool digits = !declared.empty();
    for (char c : declared) {
      if (c < '0' || c > '9') { digits = false; break; }
      n = n * 10 + (c - '0');
    }
    if (digits && n >= 0 && (size_t)n < body.size()) body.resize((size_t)n);
  }
  conn->request_url = url;

  // Live reload probe. `sekat8 window` answers once so a cached page stops polling.
  {
    std::string path = url;
    auto q = path.find('?');
    if (q != std::string::npos) path.resize(q);
    if (path == "/__sekat8_dev") {
      conn->read_buf.clear();
      const char* win = std::getenv("SEKAT8_WINDOW");
      if (win && std::string(win) == "1") {
        Sekat8SendAndClose(conn, Sekat8DevBody("0"));
        return;
      }
      if (!(std::getenv("SEKAT8_DEV") && std::string(std::getenv("SEKAT8_DEV")) == "1")) {
        Sekat8SendAndClose(conn, Sekat8DevBody("0"));
        return;
      }
      // Answer immediately the first time. After that the browser waits on
      // this one request; a response is sent only when a watched file changes.
      Sekat8DevArmWatch(conn->handle.loop);
      std::string since;
      auto qpos = url.find("since=");
      if (qpos != std::string::npos) {
        since = url.substr(qpos + 6);
        auto amp = since.find('&');
        if (amp != std::string::npos) since.resize(amp);
      }
      std::string gen = Sekat8DevGen();
      if (since.empty() || since != gen) {
        Sekat8SendAndClose(conn, Sekat8DevBody(gen));
        return;
      }
      conn->dev_waiting = true;
      g_dev_hold.waiters.push_back(conn);
      if (Sekat8DevGen() != since) Sekat8DevReleaseWaiters();
      return;
    }
  }
  // Consume the buffered request. Without this, every later read event would
  // re-process the same bytes and re-run the handler (duplicate requests).
  size_t header_end = conn->read_buf.find("\r\n\r\n");
  size_t sep_len = 4;
  if (header_end == std::string::npos) {
    header_end = conn->read_buf.find("\n\n");
    sep_len = 2;
  }
  std::string leftover;
  if (header_end != std::string::npos && header_end + sep_len <= conn->read_buf.size())
    leftover = conn->read_buf.substr(header_end + sep_len);
  conn->read_buf.clear();

  // ---- WebSocket upgrade -------------------------------------------------
  std::string upgrade_hdr;
  if (HttpHeader(headers, "Upgrade", upgrade_hdr) &&
      HttpLower(upgrade_hdr).find("websocket") != std::string::npos) {
    std::string key;
    HttpHeader(headers, "Sec-WebSocket-Key", key);
    if (key.empty()) {
      HttpWriteRaw(conn, "HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
      return;
    }

    std::string response =
        "HTTP/1.1 101 Switching Protocols\r\n"
        "Upgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        "Sec-WebSocket-Accept: " + WsAcceptKey(key) + "\r\n\r\n";
    conn->keep_alive = true;   // don't close after "response"
    conn->ws_mode    = true;
    HttpWriteRaw(conn, response);

    std::string wspath = url;
    auto wq = wspath.find('?');
    if (wq != std::string::npos) wspath.resize(wq);
    if (wspath == "/__sekat8_terminal") {
      // Shell starts after the page sends its real column count.
      conn->term_wait = true;
      if (!leftover.empty()) {
        conn->read_buf = leftover;
        Sekat8TermConsume(conn);
      }
      return;
    }

    auto ws = MakeWsObject(isolate, conn);
    conn->ws_obj.Reset(isolate, ws);

    auto* srv = conn->server;
    v8::Local<v8::Object> js_server = srv->js_server.Get(isolate);
    auto emit_v = js_server->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
                      .ToLocalChecked();
    if (emit_v->IsFunction()) {
      v8::Local<v8::Value> ws_args[] = {
        v8::String::NewFromUtf8Literal(isolate, "websocket"), ws };
      Sekat8CallIgnore(emit_v.As<v8::Function>(), ctx, js_server, 2, ws_args);
    }

    if (!leftover.empty()) {
      conn->read_buf = leftover;
      WsProcessFrames(conn);
    }
    return;
  }

  // This server closes the connection after each response (no keep-alive):
  // simpler and avoids half-implemented pipelining. Browsers will open a new
  // connection for the next request.
  conn->keep_alive = false;

  {
    std::string path = url;
    auto q = path.find('?');
    if (q != std::string::npos) path.resize(q);
    if ((method == "GET" || method == "HEAD") && path == "/terminal") {
      ResState st;
      st.conn = conn;
      st.status_code = 200;
      st.status_message = "OK";
      st.headers["Content-Type"] = "text/javascript; charset=utf-8";
      st.headers["Cache-Control"] = "no-store";
      Sekat8CommitResponse(conn, &st, method == "HEAD" ? std::string() : Sekat8TerminalJs());
      return;
    }
  }

  if (Sekat8TryServePublic(conn, method, url, headers)) return;

  {
    std::string path = url;
    auto q = path.find('?');
    if (q != std::string::npos) path.resize(q);
    if ((method == "GET" || method == "HEAD") &&
        path.rfind("/.well-known/", 0) == 0) {
      ResState st;
      st.conn = conn;
      st.status_code = 404;
      st.status_message = "Not Found";
      st.headers["Content-Type"] = "text/plain; charset=utf-8";
      st.headers["Cache-Control"] = "no-store";
      Sekat8CommitResponse(conn, &st, "");
      return;
    }
  }

  auto req  = MakeRequest(isolate, conn, method, url, version, headers);
  auto res  = MakeResponse(isolate, conn);
  Sekat8AttachForm(isolate, ctx, req, headers, body);

  conn->req_obj.Reset(isolate, req);
  conn->res_obj.Reset(isolate, res);

  // Pull server from the connection's stored server pointer.
  auto* srv = conn->server;

  v8::Local<v8::Value> argv[] = { req, res };

  // modules/<nama>/server.cjs from project.json dependencies, before server.js.
  bool claimed = Sekat8DependencyHandled(isolate, ctx, req, res);

  // Use the JS server's emit('request', req, res).
  if (!claimed) {
    v8::Local<v8::Object> js_server = srv->js_server.Get(isolate);
    v8::Local<v8::Value> emit =
        js_server->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
            .ToLocalChecked();
    if (emit->IsFunction()) {
      v8::TryCatch tc(isolate);
      v8::Local<v8::Value> req_args[] = {
        v8::String::NewFromUtf8Literal(isolate, "request"), req, res };
      Sekat8CallIgnore(emit.As<v8::Function>(), ctx, js_server, 3, req_args);
      if (tc.HasCaught()) {
        v8::String::Utf8Value ex(isolate, tc.Exception());
        std::fprintf(stderr, "Uncaught (request handler): %s\n", *ex ? *ex : "?");
      }
    }

    // Also invoke default request listener if present (http.createServer(fn)).
    if (!srv->request_listener.IsEmpty()) {
      v8::Local<v8::Function> fn = srv->request_listener.Get(isolate);
      v8::TryCatch tc(isolate);
      Sekat8CallIgnore(fn, ctx, js_server, 2, argv);
      if (tc.HasCaught()) {
        v8::String::Utf8Value ex(isolate, tc.Exception());
        std::fprintf(stderr, "Uncaught (request listener): %s\n", *ex ? *ex : "?");
      }
    }
  }

  // If there's a body, emit 'data' then 'end'.
  if (!body.empty()) {
    v8::Local<v8::Value> data_args[] = {
      v8::String::NewFromUtf8Literal(isolate, "data"),
      v8::String::NewFromUtf8(isolate, body.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked() };
    v8::Local<v8::Value> e =
        req->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
            .ToLocalChecked();
    if (e->IsFunction()) {
      Sekat8CallIgnore(e.As<v8::Function>(), ctx, req, 2, data_args);
    }
  }
  v8::Local<v8::Value> end_args[] = {
    v8::String::NewFromUtf8Literal(isolate, "end") };
  v8::Local<v8::Value> e2 =
      req->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
          .ToLocalChecked();
  if (e2->IsFunction()) {
    Sekat8CallIgnore(e2.As<v8::Function>(), ctx, req, 1, end_args);
  }
}

// True when read_buf holds one full HTTP/1 request, including Content-Length
// bytes or a finished chunked body. A header block by itself is not enough.
static bool Sekat8ChunkedBodyComplete(const std::string& raw, size_t pos) {
  while (pos < raw.size()) {
    size_t line = raw.find("\r\n", pos);
    if (line == std::string::npos) return false;
    unsigned long long sz = 0;
    bool any = false;
    for (size_t i = pos; i < line; ++i) {
      char c = raw[i];
      if (c == ';') break;
      int d = -1;
      if (c >= '0' && c <= '9') d = c - '0';
      else if (c >= 'a' && c <= 'f') d = c - 'a' + 10;
      else if (c >= 'A' && c <= 'F') d = c - 'A' + 10;
      else if (c == ' ' || c == '\t') continue;
      else return true;
      any = true;
      sz = (sz << 4) + (unsigned)d;
      if (sz > 8ull * 1024ull * 1024ull) return true;
    }
    if (!any) return true;
    pos = line + 2;
    if (sz == 0) return raw.find("\r\n\r\n", pos) != std::string::npos;
    if (pos > raw.size() || raw.size() - pos < sz + 2) return false;
    pos += (size_t)sz;
    if (raw.compare(pos, 2, "\r\n") != 0) return true;
    pos += 2;
  }
  return false;
}

static bool Sekat8RequestReady(const std::string& raw) {
  size_t header_end = raw.find("\r\n\r\n");
  size_t sep = 4;
  if (header_end == std::string::npos) {
    header_end = raw.find("\n\n");
    sep = 2;
  }
  if (header_end == std::string::npos) return false;

  bool chunked = false;
  long long length = -1;
  size_t pos = 0;
  bool first = true;
  while (pos < header_end) {
    size_t nl = raw.find('\n', pos);
    if (nl == std::string::npos || nl > header_end) nl = header_end;
    std::string line = raw.substr(pos, nl - pos);
    if (!line.empty() && line.back() == '\r') line.pop_back();
    pos = nl < header_end ? nl + 1 : header_end;
    if (first) { first = false; continue; }
    size_t colon = line.find(':');
    if (colon == std::string::npos) continue;
    std::string key = HttpLower(HttpTrim(line.substr(0, colon)));
    std::string value = HttpLower(HttpTrim(line.substr(colon + 1)));
    if (key == "transfer-encoding" &&
        value.find("chunked") != std::string::npos) {
      chunked = true;
    } else if (key == "content-length" && length < 0) {
      length = 0;
      for (char c : value) {
        if (c < '0' || c > '9') { length = -1; break; }
        length = length * 10 + (c - '0');
        if (length > 8ll * 1024ll * 1024ll) { length = -1; break; }
      }
    }
  }
  if (chunked) return Sekat8ChunkedBodyComplete(raw, header_end + sep);
  if (length >= 0) {
    size_t need = header_end + sep;
    if (raw.size() < need) return false;
    return raw.size() - need >= (size_t)length;
  }
  return true;
}

static void OnConnAlloc(uv_handle_t*, size_t suggested, uv_buf_t* buf) {
  // Reuse a single 64KB scratch buffer per connection.
  (void)suggested;
  static thread_local char scratch[65536];
  buf->base = scratch;
  buf->len  = sizeof(scratch);
}

static void OnConnRead(uv_stream_t* stream, ssize_t nread, const uv_buf_t* buf) {
  auto* conn = reinterpret_cast<HttpConn*>(stream->data);
  if (nread < 0) {
    if (conn->term) Sekat8TermClose(conn);
    if (conn->dev_waiting) {
      conn->dev_waiting = false;
      Sekat8DevForget(conn);
    }
    if (!conn->dev_replying && !uv_is_closing((uv_handle_t*)&conn->handle)) {
      uv_close((uv_handle_t*)&conn->handle,
               [](uv_handle_t* h) { delete reinterpret_cast<HttpConn*>(h->data); });
    }
    return;
  }
  if (nread == 0 || conn->dev_waiting || conn->dev_replying) return;

  if (conn->use_tls) {
    if (!Sekat8TlsConsume(conn, buf->base, (size_t)nread)) return;
  } else {
    conn->read_buf.append(buf->base, (size_t)nread);
  }
  if (conn->read_buf.size() > (8u * 1024u * 1024u + 64u)) {
    if (!conn->headers_sent)
      Sekat8SendAndClose(conn,
          "HTTP/1.1 413 Payload Too Large\r\nConnection: close\r\n"
          "Content-Length: 0\r\n\r\n");
    return;
  }

  if (Sekat8TakeH2(conn)) return;

  // WebSocket connections: every byte after the handshake is a frame.
  if (conn->ws_mode) {
    EnterIsolate scope(sekat8::g_runtime->isolate);
    WsProcessFrames(conn);
    return;
  }

  // Headers alone are not a request. A browser upload arrives in several
  // reads; dispatching early leaves req.files empty.
  if (conn->request_emitted) return;
  if (!Sekat8RequestReady(conn->read_buf)) return;
  conn->request_emitted = true;
  EnterIsolate scope(sekat8::g_runtime->isolate);
  EmitRequest(conn);
}

static void OnConnection(uv_stream_t* server, int status) {
  if (status != 0) return;
  auto* srv = reinterpret_cast<HttpServer*>(server->data);

  auto* conn = new HttpConn();
  uv_tcp_init(sekat8::g_runtime->loop, &conn->handle);
  conn->handle.data = conn;  // stream->data points to the HttpConn
  conn->server = srv;
  conn->use_tls = srv->tls;

  if (uv_accept(server, (uv_stream_t*)&conn->handle) == 0) {
    srv->conn_count.fetch_add(1, std::memory_order_relaxed);
    uv_read_start((uv_stream_t*)&conn->handle, OnConnAlloc, OnConnRead);
  } else {
    uv_close((uv_handle_t*)&conn->handle,
             [](uv_handle_t* h) { delete reinterpret_cast<HttpConn*>(h->data); });
  }
}

// ---------------------------------------------------------------------------
// Server object (the JS-facing http.Server)
// ---------------------------------------------------------------------------
static void ServerListen(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  if (sekat8::g_runtime && !sekat8::g_runtime->allow_net) {
    isolate->ThrowException(v8::Exception::Error(
        v8::String::NewFromUtf8Literal(isolate, "network access is not allowed")));
    return;
  }
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  auto* srv = HttpServerFromObject(args.This());

  if (srv->tls && !srv->tls_state) {
    std::string err;
    if (!Sekat8TlsPrepare(srv, &err)) {
      isolate->ThrowException(v8::Exception::Error(
          v8::String::NewFromUtf8(isolate, err.c_str(),
                                  v8::NewStringType::kNormal).ToLocalChecked()));
      return;
    }
  }

  int port = 0;
  std::string host = "0.0.0.0";
  v8::Local<v8::Function> cb;

  if (args.Length() >= 1 && args[0]->IsNumber()) port = args[0]->Int32Value(ctx).FromMaybe(0);
  if (args.Length() >= 2 && args[1]->IsString()) {
    v8::String::Utf8Value h(isolate, args[1]);
    host = *h ? *h : "0.0.0.0";
  }
  if (args.Length() >= 2 && args[1]->IsFunction())
    cb = args[1].As<v8::Function>();
  else if (args.Length() >= 3 && args[2]->IsFunction())
    cb = args[2].As<v8::Function>();

  struct sockaddr_in addr;
  int r = uv_ip4_addr(host == "0.0.0.0" ? "0.0.0.0" : host.c_str(), port, &addr);
  if (r != 0) {
    isolate->ThrowException(v8::Exception::Error(
      v8::String::NewFromUtf8Literal(isolate, "invalid listen address")));
    return;
  }
  r = uv_tcp_bind(&srv->handle, (const sockaddr*)&addr, 0);
  // A window relaunch starts while the previous process still holds the port.
  if (r == UV_EADDRINUSE && std::getenv("SEKAT8_WINDOW_RELAUNCH")) {
    for (int i = 0; i < 40 && r == UV_EADDRINUSE; ++i) {
#ifdef _WIN32
      Sleep(50);
#else
      usleep(50 * 1000);
#endif
      r = uv_tcp_bind(&srv->handle, (const sockaddr*)&addr, 0);
    }
  }
  if (r != 0) {
    isolate->ThrowException(v8::Exception::Error(
      v8::String::NewFromUtf8(isolate, uv_strerror(r),
                              v8::NewStringType::kNormal).ToLocalChecked()));
    return;
  }

  r = uv_listen((uv_stream_t*)&srv->handle, 128, OnConnection);
  if (r != 0) {
    isolate->ThrowException(v8::Exception::Error(
      v8::String::NewFromUtf8(isolate, uv_strerror(r),
                              v8::NewStringType::kNormal).ToLocalChecked()));
    return;
  }

  // Emit 'listening'.
  v8::Local<v8::Value> emit =
      args.This()->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
          .ToLocalChecked();
  if (emit->IsFunction()) {
    v8::Local<v8::Value> listening_args[] = {
      v8::String::NewFromUtf8Literal(isolate, "listening") };
    Sekat8CallIgnore(emit.As<v8::Function>(), ctx, args.This(), 1, listening_args);
  }
  if (!cb.IsEmpty()) {
    Sekat8CallIgnore(cb, ctx, args.This(), 0, nullptr);
  }

  args.GetReturnValue().Set(args.This());
}

static void ServerClose(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);

  auto* srv = HttpServerFromObject(args.This());
  srv->closing = true;

  uv_close((uv_handle_t*)&srv->handle,
           [](uv_handle_t* h) {
             auto* s = reinterpret_cast<HttpServer*>(h->data);
             EnterIsolate scope(sekat8::g_runtime->isolate);
             v8::Isolate* iso = scope.isolate;
             v8::Local<v8::Context> ctx = iso->GetCurrentContext();
             v8::Local<v8::Object> js = s->js_server.Get(iso);
             v8::Local<v8::Value> emit =
                 js->Get(ctx, v8::String::NewFromUtf8Literal(iso, "emit"))
                     .ToLocalChecked();
              if (emit->IsFunction()) {
                v8::Local<v8::Value> close_args[] = {
                  v8::String::NewFromUtf8Literal(iso, "close") };
                Sekat8CallIgnore(emit.As<v8::Function>(), ctx, js, 1, close_args);
              }
             Sekat8TlsFree(s);
             delete s;
           });

  args.GetReturnValue().Set(args.This());
}

// Build the JS Server object (EventEmitter + listen/close).
static v8::Local<v8::Object> MakeServer(v8::Isolate* isolate,
                                        v8::Local<v8::Function> request_listener);

// Create an http server object without a default request listener.
// Used by the router (which registers its own 'request' listener).
inline v8::Local<v8::Object> MakeHttpServerObject(v8::Isolate* isolate) {
  return MakeServer(isolate, v8::Local<v8::Function>());
}

static v8::Local<v8::Object> MakeServer(v8::Isolate* isolate,
                                        v8::Local<v8::Function> request_listener) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  auto tmpl = v8::ObjectTemplate::New(isolate);
  tmpl->SetInternalFieldCount(1);
  auto obj = tmpl->NewInstance(ctx).ToLocalChecked();

  // EventEmitter methods.
  MakeEmitterMethods(isolate, obj);

  // Server C++ state.
  auto* srv = new HttpServer();
  srv->isolate   = isolate;
  srv->js_server.Reset(isolate, obj);
  if (!request_listener.IsEmpty())
    srv->request_listener.Reset(isolate, request_listener);

  // uv_tcp handle lives in the C++ struct; init it.
  uv_tcp_init(sekat8::g_runtime->loop, &srv->handle);
  srv->handle.data = srv;

  obj->SetAlignedPointerInInternalField(0, srv, SEKAT8_FIELD_TAG);

  auto def = [&](const char* name, v8::FunctionCallback cb) {
    obj->Set(ctx,
      v8::String::NewFromUtf8(isolate, name, v8::NewStringType::kNormal).ToLocalChecked(),
      v8::Function::New(ctx, cb).ToLocalChecked()).Check();
  };
  def("listen", ServerListen);
  def("close",  ServerClose);

  // Default 'request' listener via EventEmitter 'on' semantics is already
  // possible through server.on('request', ...). Store default here too.
  if (!request_listener.IsEmpty()) {
    // No-op: default listener captured above.
  }

  return hs.Escape(obj);
}

// ---------------------------------------------------------------------------
// http.createServer([requestListener])
// ---------------------------------------------------------------------------
static void HttpCreateServer(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  v8::Local<v8::Function> listener;
  if (args.Length() >= 1 && args[0]->IsFunction())
    listener = args[0].As<v8::Function>();
  args.GetReturnValue().Set(MakeServer(isolate, listener));
}

// ===========================================================================
// HTTP CLIENT
//   http.get(url[, cb])              -> ClientRequest
//   http.request(url|options[, cb])  -> ClientRequest
//   fetch(url[, options])            -> Promise<Response>
//
// The client sends "Connection: close" and reads until EOF, which keeps the
// implementation small and robust (no chunked-encoding state machine).
// ===========================================================================

struct ClientReq {
  uv_tcp_t                 handle;
  uv_connect_t             connect_req;
  uv_write_t               write_req;
  uv_getaddrinfo_t         dns_req;

  std::string              host;
  int                      port = 80;
  std::string              method = "GET";
  std::string              path = "/";
  std::map<std::string, std::string> headers;
  std::string              body;

  std::string              read_buf;
  char*                    write_data = nullptr;
  bool                     finished = false;
  bool                     is_fetch = false;
  bool                     use_tls  = false;
  bool                     reject_unauthorized = true;
  HttpsJob*                https_job = nullptr;

  v8::Global<v8::Function> callback;   // (res)
  v8::Global<v8::Promise::Resolver> resolver;  // fetch only
  v8::Global<v8::Object>   req_obj;    // JS-side ClientRequest
  v8::Global<v8::Object>   res_obj;    // JS-side response emitter
};

// --- tiny URL splitter (http://host:port/path?query) -----------------------
struct UrlParts {
  std::string scheme;
  std::string host;
  int         port = 80;
  std::string path = "/";
};

static bool Sekat8ParseUrl(const std::string& url, UrlParts& out) {
  std::string rest = url;
  auto scheme_end = rest.find("://");
  if (scheme_end != std::string::npos) {
    out.scheme = rest.substr(0, scheme_end);
    for (auto& c : out.scheme) c = (char)std::tolower((unsigned char)c);
    rest = rest.substr(scheme_end + 3);
  } else {
    out.scheme = "http";
  }
  if (out.scheme != "http" && out.scheme != "https") return false;

  auto slash = rest.find('/');
  std::string authority = (slash == std::string::npos) ? rest : rest.substr(0, slash);
  out.path = (slash == std::string::npos) ? "/" : rest.substr(slash);
  if (out.path.empty()) out.path = "/";

  const int default_port = (out.scheme == "https") ? 443 : 80;
  auto colon = authority.rfind(':');
  if (colon != std::string::npos && authority.find(']') == std::string::npos) {
    out.host = authority.substr(0, colon);
    int p = std::atoi(authority.c_str() + colon + 1);
    out.port = p > 0 ? p : default_port;
  } else {
    out.host = authority;
    out.port = default_port;
  }
  return !out.host.empty();
}

// --- response helpers ------------------------------------------------------
static v8::Local<v8::Promise> Sekat8ResolvedPromise(v8::Isolate* isolate,
                                                 v8::Local<v8::Context> ctx,
                                                 v8::Local<v8::Value> value) {
  auto resolver = v8::Promise::Resolver::New(ctx).ToLocalChecked();
  (void)resolver->Resolve(ctx, value).FromMaybe(false);
  return resolver->GetPromise();
}

static void Sekat8FreeClientReq(uv_handle_t* h) {
  auto* req = reinterpret_cast<ClientReq*>(h->data);
  delete req;
}

// Close + free the client request.
static void ClientReqDispose(ClientReq* req) {
  if (req->write_data) { delete[] req->write_data; req->write_data = nullptr; }
  if (req->use_tls) {
    delete req;   // the WinHTTP job is owned by the after-work callback
    return;
  }
  uv_close(reinterpret_cast<uv_handle_t*>(&req->handle), Sekat8FreeClientReq);
}

// Emit 'data' + 'end' on an emitter object.
static void EmitDataAndEnd(v8::Isolate* isolate, v8::Local<v8::Context> ctx,
                           v8::Local<v8::Object> obj, const std::string& body) {
  auto emit_v = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
                    .ToLocalChecked();
  if (!emit_v->IsFunction()) return;
  auto emit = emit_v.As<v8::Function>();

  if (!body.empty()) {
    v8::Local<v8::Value> args[] = {
      v8::String::NewFromUtf8Literal(isolate, "data"),
      v8::String::NewFromUtf8(isolate, body.c_str(), v8::NewStringType::kNormal,
                              (int)body.size()).ToLocalChecked() };
    Sekat8CallIgnore(emit, ctx, obj, 2, args);
  }
  v8::Local<v8::Value> end_args[] = {
    v8::String::NewFromUtf8Literal(isolate, "end") };
  Sekat8CallIgnore(emit, ctx, obj, 1, end_args);
}

// Build the fetch Response object: { ok, status, statusText, headers, text(), json() }
static v8::Local<v8::Object> MakeFetchResponse(v8::Isolate* isolate,
                                               v8::Local<v8::Context> ctx,
                                               int status,
                                               const std::string& status_text,
                                               std::map<std::string, std::string> headers,
                                               const std::string& body) {
  v8::EscapableHandleScope hs(isolate);
  auto obj = v8::Object::New(isolate);

  auto set = [&](const char* name, v8::Local<v8::Value> v) {
    obj->Set(ctx,
            v8::String::NewFromUtf8(isolate, name, v8::NewStringType::kNormal,
                                (int)std::strlen(name)).ToLocalChecked(), v).Check();
  };

  set("ok", v8::Boolean::New(isolate, status >= 200 && status < 300));
  set("status", v8::Integer::New(isolate, status));
  set("statusText",
      v8::String::NewFromUtf8(isolate, status_text.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked());

  auto hdr = v8::Object::New(isolate);
  for (auto& kv : headers) {
    std::string lower;
    for (char c : kv.first) lower += (char)std::tolower((unsigned char)c);
    hdr->Set(ctx, v8::String::NewFromUtf8(isolate, lower.c_str(),
                                          v8::NewStringType::kNormal).ToLocalChecked(),
             v8::String::NewFromUtf8(isolate, kv.second.c_str(),
                                     v8::NewStringType::kNormal).ToLocalChecked()).Check();
  }
  set("headers", hdr);

  // text() -> Promise<string>
  auto text_fn = v8::Function::New(ctx, [](
      const v8::FunctionCallbackInfo<v8::Value>& args) {
    v8::Isolate* iso = args.GetIsolate();
    v8::HandleScope h(iso);
    v8::Local<v8::Context> c = iso->GetCurrentContext();
    auto self = args.This();
    auto body_v = self->Get(c, v8::String::NewFromUtf8Literal(iso, "__body"))
                      .ToLocalChecked();
    args.GetReturnValue().Set(Sekat8ResolvedPromise(iso, c, body_v));
  }).ToLocalChecked();
  set("text", text_fn);

  // json() -> Promise<object>
  auto json_fn = v8::Function::New(ctx, [](
      const v8::FunctionCallbackInfo<v8::Value>& args) {
    v8::Isolate* iso = args.GetIsolate();
    v8::HandleScope h(iso);
    v8::Local<v8::Context> c = iso->GetCurrentContext();
    auto self = args.This();
    auto body_v = self->Get(c, v8::String::NewFromUtf8Literal(iso, "__body"))
                      .ToLocalChecked();
    v8::Local<v8::Value> parsed;
    if (v8::JSON::Parse(c, body_v.As<v8::String>()).ToLocal(&parsed)) {
      args.GetReturnValue().Set(Sekat8ResolvedPromise(iso, c, parsed));
    } else {
      auto rej = v8::Promise::Resolver::New(c).ToLocalChecked();
      (void)rej->Reject(c, v8::Exception::Error(
          v8::String::NewFromUtf8Literal(iso, "invalid JSON"))).FromMaybe(false);
      args.GetReturnValue().Set(rej->GetPromise());
    }
  }).ToLocalChecked();
  set("json", json_fn);

  // Non-enumerable-ish body storage used by text()/json().
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "__body"),
           v8::String::NewFromUtf8(isolate, body.c_str(),
                                   v8::NewStringType::kNormal,
                                   (int)body.size()).ToLocalChecked()).Check();

  return hs.Escape(obj);
}

// Parse "HTTP/1.1 200 OK\r\nheaders\r\n\r\nbody"
static bool Sekat8ParseResponse(const std::string& raw, int& status,
                              std::string& status_text,
                              std::map<std::string, std::string>& headers,
                              std::string& body) {
  size_t header_end = raw.find("\r\n\r\n");
  size_t sep_len = 4;
  if (header_end == std::string::npos) {
    header_end = raw.find("\n\n");
    sep_len = 2;
  }
  if (header_end == std::string::npos) return false;

  std::string block = raw.substr(0, header_end);
  body = raw.substr(header_end + sep_len);

  std::vector<std::string> lines;
  size_t pos = 0;
  while (pos <= block.size()) {
    size_t nl = block.find('\n', pos);
    std::string line = block.substr(pos, nl == std::string::npos ? std::string::npos
                                                                 : nl - pos);
    if (!line.empty() && line.back() == '\r') line.pop_back();
    if (!line.empty()) lines.push_back(line);
    if (nl == std::string::npos) break;
    pos = nl + 1;
  }
  if (lines.empty()) return false;

  // Status line: HTTP/1.1 200 OK
  size_t sp1 = lines[0].find(' ');
  if (sp1 == std::string::npos) return false;
  size_t sp2 = lines[0].find(' ', sp1 + 1);
  status = std::atoi(lines[0].c_str() + sp1 + 1);
  status_text = (sp2 == std::string::npos) ? "" : lines[0].substr(sp2 + 1);

  for (size_t i = 1; i < lines.size(); ++i) {
    size_t colon = lines[i].find(':');
    if (colon == std::string::npos) continue;
    headers[HttpTrim(lines[i].substr(0, colon))] = HttpTrim(lines[i].substr(colon + 1));
  }

  // --- Transfer-Encoding: chunked ---
  // Each chunk is "<hex-size>\r\n<data>\r\n", terminated by "0\r\n\r\n".
  bool chunked = false;
  for (auto& kv : headers) {
    std::string k = kv.first;
    for (auto& c : k) c = (char)std::tolower((unsigned char)c);
    if (k != "transfer-encoding") continue;
    std::string v = kv.second;
    for (auto& c : v) c = (char)std::tolower((unsigned char)c);
    if (v.find("chunked") != std::string::npos) chunked = true;
  }

  if (chunked) {
    std::string decoded_body;
    size_t cpos = 0;
    for (;;) {
      size_t nl = body.find("\r\n", cpos);
      if (nl == std::string::npos) break;

      std::string size_line = body.substr(cpos, nl - cpos);
      auto semi = size_line.find(';');           // chunk extensions
      if (semi != std::string::npos) size_line = size_line.substr(0, semi);

      unsigned long long chunk_len = 0;
      bool valid = !size_line.empty();
      for (char c : size_line) {
        int v;
        if (c >= '0' && c <= '9') v = c - '0';
        else if (c >= 'a' && c <= 'f') v = c - 'a' + 10;
        else if (c >= 'A' && c <= 'F') v = c - 'A' + 10;
        else { valid = false; break; }
        chunk_len = chunk_len * 16 + (unsigned long long)v;
      }
      if (!valid) break;
      if (chunk_len == 0) break;                 // last chunk

      size_t data_start = nl + 2;
      if (data_start > body.size() ||
          chunk_len > (unsigned long long)(body.size() - data_start) ||
          chunk_len > (unsigned long long)(body.size() - decoded_body.size())) {
        if (data_start <= body.size()) {
          size_t room = body.size() - data_start;
          if (room > body.size() - decoded_body.size()) room = body.size() - decoded_body.size();
          decoded_body.append(body, data_start, room);
        }
        break;
      }
      decoded_body.append(body, data_start, (size_t)chunk_len);
      cpos = data_start + (size_t)chunk_len + 2;  // skip trailing CRLF
      if (cpos > body.size()) break;
    }
    body = decoded_body;
    return true;
  }

  // Content-Length wins if the body arrived truncated (rare with EOF reads).
  auto cl = headers.find("Content-Length");
  if (cl != headers.end()) {
    size_t want = (size_t)std::atoi(cl->second.c_str());
    if (body.size() > want) body.resize(want);
  }
  return true;
}

// --- client callbacks ------------------------------------------------------
static void ClientOnRead(uv_stream_t* stream, ssize_t nread, const uv_buf_t* buf);

static void ClientFinish(ClientReq* req) {
  req->finished = true;
  if (!req->use_tls) uv_read_stop((uv_stream_t*)&req->handle);

  EnterIsolate scope(sekat8::g_runtime->isolate);
  v8::Isolate* isolate = scope.isolate;
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  int status = 0;
  std::string status_text;
  std::map<std::string, std::string> headers;
  std::string body;
  bool ok = Sekat8ParseResponse(req->read_buf, status, status_text, headers, body);

  if (req->is_fetch) {
    if (!req->resolver.IsEmpty()) {
      auto resolver = req->resolver.Get(isolate);
      if (ok) {
        auto response = MakeFetchResponse(isolate, ctx, status, status_text,
                                          headers, body);
        (void)resolver->Resolve(ctx, response).FromMaybe(false);
      } else {
        (void)resolver->Reject(ctx, v8::Exception::Error(
            v8::String::NewFromUtf8Literal(isolate, "malformed HTTP response")))
            .FromMaybe(false);
      }
    }
  } else {
    // Build a response EventEmitter: statusCode / statusMessage / headers.
    auto res = MakeEmitterMethods(isolate, v8::Object::New(isolate));
    if (ok) {
      res->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "statusCode"),
               v8::Integer::New(isolate, status)).Check();
      res->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "statusMessage"),
               v8::String::NewFromUtf8(isolate, status_text.c_str(),
                                       v8::NewStringType::kNormal).ToLocalChecked()).Check();
      auto hdr = v8::Object::New(isolate);
      for (auto& kv : headers) {
        hdr->Set(ctx, v8::String::NewFromUtf8(isolate, kv.first.c_str(),
                                              v8::NewStringType::kNormal).ToLocalChecked(),
                 v8::String::NewFromUtf8(isolate, kv.second.c_str(),
                                         v8::NewStringType::kNormal).ToLocalChecked()).Check();
      }
      res->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "headers"), hdr).Check();
      res->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "httpVersion"),
               v8::String::NewFromUtf8Literal(isolate, "1.1")).Check();
    }
    req->res_obj.Reset(isolate, res);

    if (!req->callback.IsEmpty()) {
      auto cb = req->callback.Get(isolate);
      v8::Local<v8::Value> argv[] = { res };
      v8::TryCatch tc(isolate);
      Sekat8CallIgnore(cb, ctx, v8::Undefined(isolate), 1, argv);
      if (tc.HasCaught()) {
        v8::String::Utf8Value ex(isolate, tc.Exception());
        std::fprintf(stderr, "Uncaught (http.get callback): %s\n", *ex ? *ex : "?");
      }
    }

    if (ok) EmitDataAndEnd(isolate, ctx, res, body);
  }

  req->callback.Reset();
  req->resolver.Reset();
  req->res_obj.Reset();
  ClientReqDispose(req);
}

static void ClientOnRead(uv_stream_t* stream, ssize_t nread, const uv_buf_t* buf) {
  auto* req = reinterpret_cast<ClientReq*>(stream->data);
  if (nread > 0) {
    req->read_buf.append(buf->base, (size_t)nread);
    return;
  }
  if (nread == 0) return;
  // EOF or error: the server closed the connection (we asked for it).
  if (!req->finished) ClientFinish(req);
}

static void ClientAlloc(uv_handle_t*, size_t, uv_buf_t* buf) {
  static thread_local char scratch[65536];
  buf->base = scratch;
  buf->len  = sizeof(scratch);
}

static void ClientOnWrite(uv_write_t* wreq, int status) {
  auto* req = reinterpret_cast<ClientReq*>(wreq->data);
  if (req->write_data) { delete[] req->write_data; req->write_data = nullptr; }
  if (status < 0) {
    if (!req->finished) ClientFinish(req);
    return;
  }
  uv_read_start((uv_stream_t*)&req->handle, ClientAlloc, ClientOnRead);
}

// Build the request head+body. Shared by the plain and TLS transports.
static std::string ClientBuildRequest(ClientReq* req) {
  std::string head = req->method + " " + req->path + " HTTP/1.1\r\n";
  bool has_host = false;
  for (auto& kv : req->headers) {
    std::string lower;
    for (char c : kv.first) lower += (char)std::tolower((unsigned char)c);
    if (lower == "host") has_host = true;
    if (lower == "connection") continue;
    head += kv.first + ": " + kv.second + "\r\n";
  }
  if (!has_host) {
    head += "Host: " + req->host;
    const int default_port = req->use_tls ? 443 : 80;
    if (req->port != default_port) head += ":" + std::to_string(req->port);
    head += "\r\n";
  }
  if (!req->body.empty()) {
    head += "Content-Length: " + std::to_string(req->body.size()) + "\r\n";
  }
  head += "Connection: close\r\n\r\n";
  head += req->body;
  return head;
}

// ---- HTTPS via WinHTTP (runs on a worker thread) ---------------------------
static void ClientHttpsFail(ClientReq* req, const std::string& msg) {
  req->finished = true;
  EnterIsolate scope(sekat8::g_runtime->isolate);
  v8::Isolate* isolate = scope.isolate;
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  if (req->is_fetch) {
    if (!req->resolver.IsEmpty()) {
      auto resolver = req->resolver.Get(isolate);
      (void)resolver->Reject(ctx, v8::Exception::Error(
          v8::String::NewFromUtf8(isolate, msg.c_str(),
                                  v8::NewStringType::kNormal).ToLocalChecked()))
          .FromMaybe(false);
    }
  } else if (!req->req_obj.IsEmpty()) {
    auto obj = req->req_obj.Get(isolate);
    auto emit_v = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
                      .ToLocalChecked();
    if (emit_v->IsFunction()) {
      v8::Local<v8::Value> argv[] = {
        v8::String::NewFromUtf8Literal(isolate, "error"),
        v8::Exception::Error(v8::String::NewFromUtf8(
            isolate, msg.c_str(), v8::NewStringType::kNormal).ToLocalChecked()) };
      Sekat8CallIgnore(emit_v.As<v8::Function>(), ctx, obj, 2, argv);
    }
  }
}

static void ClientHttpsWork(uv_work_t* w) {
  HttpsRun(static_cast<HttpsJob*>(w->data));
}

static void ClientHttpsDone(uv_work_t* w, int status) {
  auto* job = static_cast<HttpsJob*>(w->data);
  auto* req = static_cast<ClientReq*>(job->owner);

  std::string raw = job->raw_response;
  std::string err = job->error;
  delete job;
  req->https_job = nullptr;

  if (status < 0 && err.empty()) err = "HTTPS worker cancelled";

  if (!err.empty()) {
    ClientHttpsFail(req, err);
    ClientReqDispose(req);
    return;
  }

  // Hand the synthesized response to the shared parser.
  req->read_buf = raw;
  ClientFinish(req);
}


static void ClientOnConnect(uv_connect_t* creq, int status) {
  auto* req = reinterpret_cast<ClientReq*>(creq->data);
  if (status < 0) {
    req->finished = true;
    EnterIsolate scope(sekat8::g_runtime->isolate);
    v8::Isolate* isolate = scope.isolate;
    v8::HandleScope hs(isolate);
    v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
    std::string msg = std::string("connect failed: ") + uv_strerror(status);

    if (req->is_fetch) {
      if (!req->resolver.IsEmpty()) {
        auto resolver = req->resolver.Get(isolate);
        (void)resolver->Reject(ctx, v8::Exception::Error(
            v8::String::NewFromUtf8(isolate, msg.c_str(),
                                    v8::NewStringType::kNormal).ToLocalChecked()))
            .FromMaybe(false);
      }
    } else if (!req->req_obj.IsEmpty()) {
      auto obj = req->req_obj.Get(isolate);
      auto emit_v = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
                        .ToLocalChecked();
      if (emit_v->IsFunction()) {
        v8::Local<v8::Value> argv[] = {
          v8::String::NewFromUtf8Literal(isolate, "error"),
          v8::Exception::Error(v8::String::NewFromUtf8(
              isolate, msg.c_str(), v8::NewStringType::kNormal).ToLocalChecked()) };
        Sekat8CallIgnore(emit_v.As<v8::Function>(), ctx, obj, 2, argv);
      }
    }
    req->callback.Reset();
    req->resolver.Reset();
    ClientReqDispose(req);
    return;
  }

  // Build and send the request.
  std::string head = ClientBuildRequest(req);

  req->write_data = new char[head.size()];
  std::memcpy(req->write_data, head.data(), head.size());
  uv_buf_t wbuf = uv_buf_init(req->write_data, (unsigned int)head.size());
  req->write_req.data = req;
  int r = uv_write(&req->write_req, (uv_stream_t*)&req->handle, &wbuf, 1, ClientOnWrite);
  if (r < 0) {
    if (req->write_data) { delete[] req->write_data; req->write_data = nullptr; }
    if (!req->finished) ClientFinish(req);
  }
}

static void ClientOnResolved(uv_getaddrinfo_t* dns, int status,
                             struct addrinfo* res) {
  auto* req = reinterpret_cast<ClientReq*>(dns->data);
  if (status < 0 || !res) {
    req->finished = true;
    EnterIsolate scope(sekat8::g_runtime->isolate);
    v8::Isolate* isolate = scope.isolate;
    v8::HandleScope hs(isolate);
    v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
    std::string msg = std::string("DNS lookup failed: ") + uv_strerror(status);

    if (req->is_fetch) {
      if (!req->resolver.IsEmpty()) {
        auto resolver = req->resolver.Get(isolate);
        (void)resolver->Reject(ctx, v8::Exception::Error(
            v8::String::NewFromUtf8(isolate, msg.c_str(),
                                    v8::NewStringType::kNormal).ToLocalChecked()))
            .FromMaybe(false);
      }
    } else if (!req->req_obj.IsEmpty()) {
      auto obj = req->req_obj.Get(isolate);
      auto emit_v = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "emit"))
                        .ToLocalChecked();
      if (emit_v->IsFunction()) {
        v8::Local<v8::Value> argv[] = {
          v8::String::NewFromUtf8Literal(isolate, "error"),
          v8::Exception::Error(v8::String::NewFromUtf8(
              isolate, msg.c_str(), v8::NewStringType::kNormal).ToLocalChecked()) };
        Sekat8CallIgnore(emit_v.As<v8::Function>(), ctx, obj, 2, argv);
      }
    }
    req->callback.Reset();
    req->resolver.Reset();
    ClientReqDispose(req);
    return;
  }

  req->connect_req.data = req;
  int r = uv_tcp_connect(&req->connect_req, &req->handle, res->ai_addr, ClientOnConnect);
  uv_freeaddrinfo(res);
  if (r < 0) {
    req->finished = true;
    ClientReqDispose(req);
  }
}

// Create the libuv machinery and start connecting.
static void ClientStart(ClientReq* req) {
  // ---- HTTPS (WinHTTP on a worker thread) ----
  if (req->use_tls) {
    auto* job = new HttpsJob();
    job->host = req->host;
    job->port = req->port;
    job->path = req->path;
    job->method = req->method;
    job->headers = req->headers;
    job->body = req->body;
    job->reject_unauthorized = req->reject_unauthorized;
    job->owner = req;
    req->https_job = job;

    job->work.data = job;
    int r = uv_queue_work(sekat8::g_runtime->loop, &job->work,
                          ClientHttpsWork, ClientHttpsDone);
    if (r < 0) {
      req->https_job = nullptr;
      delete job;
      ClientHttpsFail(req, std::string("cannot queue HTTPS request: ") + uv_strerror(r));
      ClientReqDispose(req);
    }
    return;
  }

  // ---- plain HTTP ----
  uv_tcp_init(sekat8::g_runtime->loop, &req->handle);
  req->handle.data = req;

  struct addrinfo hints;
  std::memset(&hints, 0, sizeof(hints));
  hints.ai_family   = AF_UNSPEC;
  hints.ai_socktype = SOCK_STREAM;
  hints.ai_protocol = IPPROTO_TCP;

  std::string port_str = std::to_string(req->port);
  req->dns_req.data = req;
  int r = uv_getaddrinfo(sekat8::g_runtime->loop, &req->dns_req, ClientOnResolved,
                         req->host.c_str(), port_str.c_str(), &hints);
  if (r < 0) {
    req->finished = true;
    ClientReqDispose(req);
  }
}
// --- JS entry points -------------------------------------------------------
// Collects options from either a URL string or an options object.
static bool ClientParseArgs(v8::Isolate* isolate, v8::Local<v8::Context> ctx,
                            v8::Local<v8::Value> first, ClientReq* req) {
  if (first->IsString()) {
    v8::String::Utf8Value u(isolate, first);
    UrlParts p;
    if (!Sekat8ParseUrl(*u ? *u : "", p)) return false;
    req->host = p.host;
    req->port = p.port;
    req->path = p.path;
    req->use_tls = (p.scheme == "https");
    return true;
  }
  if (!first->IsObject()) return false;

  auto obj = first.As<v8::Object>();
  auto get_str = [&](const char* key, std::string& out) -> bool {
    auto v = obj->Get(ctx, v8::String::NewFromUtf8(isolate, key, v8::NewStringType::kNormal, (int)std::strlen(key)).ToLocalChecked()).ToLocalChecked();
    if (v->IsString()) {
      v8::String::Utf8Value s(isolate, v);
      out = *s ? *s : "";
      return true;
    }
    return false;
  };

  std::string url;
  if (get_str("href", url) || get_str("url", url)) {
    UrlParts p;
    if (Sekat8ParseUrl(url, p)) {
      req->host = p.host;
      req->port = p.port;
      req->path = p.path;
      req->use_tls = (p.scheme == "https");
    }
  }
  get_str("hostname", req->host);
  get_str("host", req->host);
  get_str("path", req->path);
  get_str("method", req->method);

  auto rej = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "rejectUnauthorized"))
                 .ToLocalChecked();
  if (rej->IsBoolean()) req->reject_unauthorized = rej->BooleanValue(isolate);

  auto pv = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "port")).ToLocalChecked();
  if (pv->IsNumber()) req->port = pv->Int32Value(ctx).FromMaybe(80);
  if (req->port <= 0) req->port = 80;

  auto hv = obj->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "headers")).ToLocalChecked();
  if (hv->IsObject()) {
    auto hobj = hv.As<v8::Object>();
    auto names = hobj->GetPropertyNames(ctx).ToLocalChecked();
    for (int i = 0; i < (int)names->Length(); ++i) {
      auto k = names->Get(ctx, i).ToLocalChecked();
      auto v = hobj->Get(ctx, k).ToLocalChecked();
      v8::String::Utf8Value ks(isolate, k);
      v8::String::Utf8Value vs(isolate, v);
      req->headers[*ks ? *ks : ""] = *vs ? *vs : "";
    }
  }
  return !req->host.empty();
}

static void ClientBegin(const v8::FunctionCallbackInfo<v8::Value>& args,
                        bool force_get) {
  v8::Isolate* isolate = args.GetIsolate();
  if (sekat8::g_runtime && !sekat8::g_runtime->allow_net) {
    isolate->ThrowException(v8::Exception::Error(
        v8::String::NewFromUtf8Literal(isolate, "network access is not allowed")));
    return;
  }
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  if (args.Length() < 1) {
    isolate->ThrowException(v8::Exception::TypeError(
        v8::String::NewFromUtf8Literal(isolate, "url or options required")));
    return;
  }

  auto* req = new ClientReq();
  if (!ClientParseArgs(isolate, ctx, args[0], req)) {
    delete req;
    isolate->ThrowException(v8::Exception::TypeError(
        v8::String::NewFromUtf8Literal(isolate, "invalid url/options")));
    return;
  }
  if (force_get) req->method = "GET";

  // Optional body / callback in the second argument.
  for (int i = 1; i < args.Length(); ++i) {
    if (args[i]->IsFunction()) {
      req->callback.Reset(isolate, args[i].As<v8::Function>());
    } else if (args[i]->IsString() && req->body.empty()) {
      v8::String::Utf8Value b(isolate, args[i]);
      req->body = *b ? *b : "";
    }
  }

  // ClientRequest object: emitter with end()/write() and abort().
  auto req_obj = MakeEmitterMethods(isolate, v8::Object::New(isolate));
  auto set = [&](const char* name, v8::Local<v8::Value> v) {
    req_obj->Set(ctx, v8::String::NewFromUtf8(isolate, name, v8::NewStringType::kNormal, (int)std::strlen(name)).ToLocalChecked(), v).Check();
  };
  set("method", v8::String::NewFromUtf8(isolate, req->method.c_str(),
                                        v8::NewStringType::kNormal).ToLocalChecked());
  set("path", v8::String::NewFromUtf8(isolate, req->path.c_str(),
                                      v8::NewStringType::kNormal).ToLocalChecked());
  set("host", v8::String::NewFromUtf8(isolate, req->host.c_str(),
                                      v8::NewStringType::kNormal).ToLocalChecked());

  req->req_obj.Reset(isolate, req_obj);
  args.GetReturnValue().Set(req_obj);

  ClientStart(req);
}

static void HttpClientGet(const v8::FunctionCallbackInfo<v8::Value>& args) {
  ClientBegin(args, true);
}

static void HttpClientRequest(const v8::FunctionCallbackInfo<v8::Value>& args) {
  ClientBegin(args, false);
}

// --- fetch(url[, options]) -> Promise<Response> -----------------------------
static void Sekat8Fetch(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  if (sekat8::g_runtime && !sekat8::g_runtime->allow_net) {
    isolate->ThrowException(v8::Exception::Error(
        v8::String::NewFromUtf8Literal(isolate, "network access is not allowed")));
    return;
  }
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();

  auto resolver = v8::Promise::Resolver::New(ctx).ToLocalChecked();
  args.GetReturnValue().Set(resolver->GetPromise());

  if (args.Length() < 1) {
    (void)resolver->Reject(ctx, v8::Exception::TypeError(
        v8::String::NewFromUtf8Literal(isolate, "fetch requires a URL"))).FromMaybe(false);
    return;
  }

  auto* req = new ClientReq();
  req->is_fetch = true;
  if (!ClientParseArgs(isolate, ctx, args[0], req)) {
    delete req;
    (void)resolver->Reject(ctx, v8::Exception::TypeError(
        v8::String::NewFromUtf8Literal(isolate, "invalid URL"))).FromMaybe(false);
    return;
  }

  // options: { method, headers, body }
  if (args.Length() >= 2 && args[1]->IsObject()) {
    auto opts = args[1].As<v8::Object>();
    auto get = [&](const char* k) {
      return opts->Get(ctx, v8::String::NewFromUtf8(isolate, k, v8::NewStringType::kNormal, (int)std::strlen(k)).ToLocalChecked()).ToLocalChecked();
    };
    auto mv = get("method");
    if (mv->IsString()) {
      v8::String::Utf8Value s(isolate, mv);
      req->method = *s ? *s : "GET";
      for (auto& c : req->method) c = (char)std::toupper((unsigned char)c);
    }
    auto bv = get("body");
    if (bv->IsString()) {
      v8::String::Utf8Value s(isolate, bv);
      req->body = *s ? *s : "";
    }
    auto rej = get("rejectUnauthorized");
    if (rej->IsBoolean()) req->reject_unauthorized = rej->BooleanValue(isolate);
    auto hv = get("headers");
    if (hv->IsObject()) {
      auto hobj = hv.As<v8::Object>();
      auto names = hobj->GetPropertyNames(ctx).ToLocalChecked();
      for (int i = 0; i < (int)names->Length(); ++i) {
        auto k = names->Get(ctx, i).ToLocalChecked();
        auto v = hobj->Get(ctx, k).ToLocalChecked();
        v8::String::Utf8Value ks(isolate, k);
        v8::String::Utf8Value vs(isolate, v);
        req->headers[*ks ? *ks : ""] = *vs ? *vs : "";
      }
    }
  }

  req->resolver.Reset(isolate, resolver);
  ClientStart(req);
}

// ---------------------------------------------------------------------------
// Build the http module object
// ---------------------------------------------------------------------------
inline v8::Local<v8::Object> MakeHttpModule(v8::Isolate* isolate) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto obj = v8::Object::New(isolate);

  // createServer
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "createServer"),
           v8::Function::New(ctx, HttpCreateServer).ToLocalChecked()).Check();

  // request / get
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "request"),
           v8::Function::New(ctx, HttpClientRequest).ToLocalChecked()).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "get"),
           v8::Function::New(ctx, HttpClientGet).ToLocalChecked()).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "Agent"),
           v8::Function::New(ctx, [](const v8::FunctionCallbackInfo<v8::Value>& a) {
             a.GetReturnValue().Set(v8::Object::New(a.GetIsolate()));
           }).ToLocalChecked()).Check();

  // STATUS_CODES
  auto codes = v8::Object::New(isolate);
  codes->Set(ctx, v8::Integer::New(isolate, 200),
    v8::String::NewFromUtf8Literal(isolate, "OK")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 201),
    v8::String::NewFromUtf8Literal(isolate, "Created")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 204),
    v8::String::NewFromUtf8Literal(isolate, "No Content")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 301),
    v8::String::NewFromUtf8Literal(isolate, "Moved Permanently")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 302),
    v8::String::NewFromUtf8Literal(isolate, "Found")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 400),
    v8::String::NewFromUtf8Literal(isolate, "Bad Request")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 403),
    v8::String::NewFromUtf8Literal(isolate, "Forbidden")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 404),
    v8::String::NewFromUtf8Literal(isolate, "Not Found")).Check();
  codes->Set(ctx, v8::Integer::New(isolate, 500),
    v8::String::NewFromUtf8Literal(isolate, "Internal Server Error")).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "STATUS_CODES"), codes).Check();

  return hs.Escape(obj);
}

static std::string Sekat8OptBytes(v8::Isolate* isolate, v8::Local<v8::Value> v) {
  if (v.IsEmpty() || v->IsUndefined() || v->IsNull()) return "";
  if (v->IsString()) {
    v8::String::Utf8Value s(isolate, v);
    return *s ? std::string(*s, s.length()) : "";
  }
  bool ok = false;
  return HttpChunkBytes(isolate, v, &ok);
}

static void HttpsCreateServer(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  if (args.Length() < 1 || !args[0]->IsObject() || args[0]->IsFunction()) {
    isolate->ThrowException(v8::Exception::TypeError(
        v8::String::NewFromUtf8Literal(
            isolate, "https.createServer requires { pfx, passphrase } or { cert, key }")));
    return;
  }
  auto opts = args[0].As<v8::Object>();
  v8::Local<v8::Function> listener;
  if (args.Length() >= 2 && args[1]->IsFunction()) listener = args[1].As<v8::Function>();
  auto get = [&](const char* k) {
    return opts->Get(ctx, v8::String::NewFromUtf8(isolate, k, v8::NewStringType::kNormal,
                                                   (int)std::strlen(k)).ToLocalChecked())
        .ToLocalChecked();
  };
  auto obj = MakeServer(isolate, listener);
  auto* srv = HttpServerFromObject(obj);
  srv->tls = true;
  srv->tls_pfx = Sekat8OptBytes(isolate, get("pfx"));
  srv->tls_pass = Sekat8OptBytes(isolate, get("passphrase"));
  srv->tls_cert = Sekat8OptBytes(isolate, get("cert"));
  srv->tls_key = Sekat8OptBytes(isolate, get("key"));
  if (srv->tls_pfx.empty() && (srv->tls_cert.empty() || srv->tls_key.empty())) {
    isolate->ThrowException(v8::Exception::TypeError(
        v8::String::NewFromUtf8Literal(
            isolate, "https.createServer requires a pfx, or a cert and a key")));
    return;
  }
  args.GetReturnValue().Set(obj);
}

inline v8::Local<v8::Object> MakeHttpsModule(v8::Isolate* isolate) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto obj = MakeHttpModule(isolate);
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "createServer"),
           v8::Function::New(ctx, HttpsCreateServer).ToLocalChecked()).Check();
  return hs.Escape(obj);
}

static bool Sekat8WsFrameTooLarge(const std::string& buf) {
  if (buf.size() < 2) return false;
  uint64_t len = (uint8_t)buf[1] & 0x7F;
  if (len == 126) {
    if (buf.size() < 4) return false;
    len = ((uint64_t)(uint8_t)buf[2] << 8) | (uint8_t)buf[3];
  } else if (len == 127) {
    if (buf.size() < 10) return false;
    len = 0;
    for (int i = 0; i < 8; ++i) len = (len << 8) | (uint8_t)buf[2 + i];
  }
  return len > (8ull * 1024 * 1024);
}

// Walk every complete WebSocket frame. A frame longer than 8MB stops the walk
// the same way the server closes the connection. A wrapped offset is a bug.
static bool Sekat8WsWalk(const std::string& buf) {
  size_t pos = 0;
  int frames = 0;
  while (buf.size() - pos >= 2 && frames < 100000) {
    uint8_t b1 = (uint8_t)buf[pos + 1];
    bool masked = (b1 & 0x80) != 0;
    uint64_t len = b1 & 0x7F;
    size_t offset = pos + 2;
    if (len == 126) {
      if (buf.size() - pos < 4) break;
      len = ((uint64_t)(uint8_t)buf[pos + 2] << 8) | (uint8_t)buf[pos + 3];
      offset = pos + 4;
    } else if (len == 127) {
      if (buf.size() - pos < 10) break;
      len = 0;
      for (int i = 0; i < 8; ++i) len = (len << 8) | (uint8_t)buf[pos + 2 + i];
      offset = pos + 10;
    }
    if (masked) {
      if (offset > buf.size() || buf.size() - offset < 4) break;
      offset += 4;
    }
    if (len > (8ull * 1024 * 1024)) break;
    if (offset > buf.size() || len > (uint64_t)(buf.size() - offset)) break;
    size_t next = offset + (size_t)len;
    if (next < offset || next > buf.size()) return false;
    pos = next;
    ++frames;
  }
  return true;
}

static bool Sekat8FuzzHttpOk(const std::string& raw) {
  std::string method, url, version, body;
  std::map<std::string, std::string> headers;
  bool ok = HttpParseRequest(raw, method, url, version, headers, body);
  if (!ok) return true;
  if (method.empty()) return false;
  if (body.size() > raw.size()) return false;
  if (method.size() + url.size() + version.size() > raw.size()) return false;
  return true;
}

static bool Sekat8FuzzResponseOk(const std::string& raw) {
  int status = 0;
  std::string status_text, body;
  std::map<std::string, std::string> headers;
  bool ok = Sekat8ParseResponse(raw, status, status_text, headers, body);
  if (!ok) return true;
  if (body.size() > raw.size()) return false;
  return true;
}

inline int Sekat8RunParserFuzz(unsigned long long seed, int iters) {
  int fail = 0;
  auto http = [&](const std::string& raw, int expect) {
    std::string method, url, version, body;
    std::map<std::string, std::string> headers;
    bool ok = HttpParseRequest(raw, method, url, version, headers, body);
    int got = ok ? 1 : 0;
    if (got != expect) ++fail;
    if (!Sekat8FuzzHttpOk(raw)) ++fail;
    if (!Sekat8FuzzResponseOk(raw)) ++fail;
    if (!Sekat8WsWalk(raw)) ++fail;
  };
  http("GET / HTTP/1.1\r\nHost: localhost\r\n\r\n", 1);
  http("POST /up HTTP/1.0\r\nContent-Length: 4\r\n\r\nping", 1);
  http("", 0);
  http("NOTAREQUEST\r\n\r\n", 0);
  http(std::string("GET / HTTP/1.1\r\nHost: x\r\n\r\n") + std::string(64, '\0'), 1);
  http(std::string(2 * 1024 * 1024, 'A'), 0);
  http("GET / HTTP/1.1\r\nHost: a\r\nContent-Length: 999999999\r\nTransfer-Encoding: chunked\r\n\r\n", 1);
  std::string huge(200000, 'H');
  http("GET / HTTP/1.1\r\nX: " + huge + "\r\n\r\n", 1);
  http("HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n5\r\nhello\r\n0\r\n\r\n", 1);
  http("HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\nffffffffffffffff\r\n\r\n", 1);

  std::string small = std::string("\x81\x05", 2) + "hello";
  if (Sekat8WsFrameTooLarge(small) || !Sekat8WsWalk(small)) ++fail;
  std::string claim(10, '\0');
  claim[0] = 0x82;
  claim[1] = 127;
  for (int i = 0; i < 8; ++i) claim[2 + i] = (char)0xFF;
  if (!Sekat8WsFrameTooLarge(claim) || !Sekat8WsWalk(claim)) ++fail;
  std::string mid(4, '\0');
  mid[0] = 0x81;
  mid[1] = 126;
  mid[2] = 0x00;
  mid[3] = 0x04;
  if (Sekat8WsFrameTooLarge(mid) || !Sekat8WsWalk(mid)) ++fail;
  if (Sekat8WsFrameTooLarge("x") || !Sekat8WsWalk("x")) ++fail;
  if (fail) {
    std::fprintf(stderr, "sekat8 --fuzz: %d corpus checks failed\n", fail);
    return 1;
  }

  if (iters < 1) iters = 1;
  if (seed == 0) seed = 1;
  uint64_t rng = seed;
  auto next = [&]() -> uint32_t {
    rng ^= rng << 7;
    rng ^= rng >> 9;
    rng ^= rng << 8;
    return (uint32_t)rng;
  };
  const char* bases[] = {
      "GET / HTTP/1.1\r\nHost: localhost\r\n\r\n",
      "POST /up HTTP/1.0\r\nContent-Length: 4\r\n\r\nping",
      "HTTP/1.1 200 OK\r\nTransfer-Encoding: chunked\r\n\r\n5\r\nhello\r\n0\r\n\r\n",
      "HTTP/1.1 200 OK\r\nContent-Length: 4\r\n\r\nping",
      "GET / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n1\r\nZ\r\n0\r\n\r\n",
  };
  std::string masked = std::string("\x81\x85", 2) + std::string("\x01\x02\x03\x04", 4) + "hello";
  std::vector<std::string> pool = {
      bases[0], bases[1], bases[2], bases[3], bases[4],
      small, claim, mid, masked, std::string("\x82\x00", 2),
  };
  for (int n = 0; n < iters; ++n) {
    std::string cur = pool[next() % pool.size()];
    int ops = 1 + (int)(next() % 8);
    for (int k = 0; k < ops; ++k) {
      if (cur.size() > 8192) cur.resize(4096);
      uint32_t op = next() % 6;
      if (op == 0 && !cur.empty()) {
        size_t i = next() % cur.size();
        cur[i] = (char)(cur[i] ^ (1u << (next() % 8)));
      } else if (op == 1) {
        size_t i = cur.empty() ? 0 : next() % (cur.size() + 1);
        cur.insert(cur.begin() + (std::ptrdiff_t)i, (char)(next() & 0xFF));
      } else if (op == 2 && !cur.empty()) {
        cur.erase(cur.begin() + (std::ptrdiff_t)(next() % cur.size()));
      } else if (op == 3) {
        static const char* needles[] = {
            "\r\n\r\n", "0\r\n\r\n", "ffffffffffffffff\r\n",
            "Content-Length: 999999999\r\n", "Transfer-Encoding: chunked\r\n",
            "\x7f", "\x7e"};
        cur += needles[next() % 7];
      } else if (op == 4 && cur.size() > 4) {
        cur.resize(1 + (next() % cur.size()));
      } else {
        std::string other = pool[next() % pool.size()];
        if (!other.empty()) cur += other.substr(0, 1 + (next() % other.size()));
      }
    }
    if (!Sekat8FuzzHttpOk(cur) || !Sekat8FuzzResponseOk(cur) || !Sekat8WsWalk(cur)) {
      std::fprintf(stderr, "sekat8 --fuzz: invariant failed at mutation %d seed %llu\n",
                   n, (unsigned long long)seed);
      return 1;
    }
  }
  std::printf("sekat8 --fuzz: corpus ok, %d mutations, seed %llu\n",
              iters, (unsigned long long)seed);
  return 0;
}

}} // sekat8::bindings

#include "http2tls.h"
