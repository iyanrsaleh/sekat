#pragma once
// require('db') — server database.
//
//   const db = require('db');
//   const sql = db.open({ driver: 'sqlite', file: 'data.db' });
//   const pg  = db.open({ driver: 'postgres', host, port, user, password, database });
//   const my  = db.open({ driver: 'mysql', host, port, user, password, database });
//   sql.exec('CREATE TABLE ...');
//   sql.run('INSERT INTO t (nama) VALUES (?)', ['Budi']);
//   sql.get('SELECT * FROM t WHERE nama = ?', ['Budi']);
//   sql.all('SELECT * FROM t');
//   sql.close();
//
// Placeholders are '?'. Calls block until the database answers.

#include <v8.h>
#include <uv.h>

#include <cstdint>
#include <cstring>
#include <filesystem>
#include <map>
#include <memory>
#include <string>
#include <vector>

extern "C" {
#include "sqlite3.h"
}

#include "crypto.h"

#ifdef _WIN32
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#include <windows.h>
#include <wincrypt.h>
#else
#include <openssl/evp.h>
#include <openssl/pem.h>
#endif

namespace sekat8 {
namespace bindings {

struct DbVal {
  enum Kind { NUL, INT, REAL, TEXT } kind = NUL;
  int64_t i = 0;
  double r = 0;
  std::string t;
};

struct DbOut {
  bool ok = false;
  std::string error;
  int64_t changes = 0;
  int64_t last_id = 0;
  std::vector<std::string> cols;
  std::vector<std::vector<DbVal>> rows;
};

struct DbConn {
  virtual ~DbConn() = default;
  virtual DbOut query(const std::string& sql, const std::vector<DbVal>& args, bool want_rows) = 0;
  std::string driver;
};

static uint32_t DbBe32(const char* p) {
  return ((uint32_t)(uint8_t)p[0] << 24) | ((uint32_t)(uint8_t)p[1] << 16) |
         ((uint32_t)(uint8_t)p[2] << 8) | (uint8_t)p[3];
}

static void DbAppendBe32(std::string* s, uint32_t n) {
  char b[4] = { (char)(n >> 24), (char)(n >> 16), (char)(n >> 8), (char)n };
  s->append(b, 4);
}

static std::string DbB64(const uint8_t* p, size_t n) {
  static const char* k = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  std::string o;
  for (size_t i = 0; i < n; i += 3) {
    uint32_t v = (uint32_t)p[i] << 16;
    if (i + 1 < n) v |= (uint32_t)p[i + 1] << 8;
    if (i + 2 < n) v |= (uint32_t)p[i + 2];
    o.push_back(k[(v >> 18) & 63]);
    o.push_back(k[(v >> 12) & 63]);
    o.push_back(i + 1 < n ? k[(v >> 6) & 63] : '=');
    o.push_back(i + 2 < n ? k[v & 63] : '=');
  }
  return o;
}

static std::vector<uint8_t> DbB64Dec(const std::string& s) {
  auto val = [](char c) -> int {
    if (c >= 'A' && c <= 'Z') return c - 'A';
    if (c >= 'a' && c <= 'z') return c - 'a' + 26;
    if (c >= '0' && c <= '9') return c - '0' + 52;
    if (c == '+') return 62;
    if (c == '/') return 63;
    return -1;
  };
  std::vector<uint8_t> o;
  int v = 0, bits = 0;
  for (char c : s) {
    if (c == '=' || c == '\n' || c == '\r') continue;
    int d = val(c);
    if (d < 0) continue;
    v = (v << 6) | d;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      o.push_back((uint8_t)((v >> bits) & 0xFF));
    }
  }
  return o;
}

static std::vector<uint8_t> DbSha1(const uint8_t* d, size_t n) {
  Sha1Ctx c;
  Sha1Update(c, d, n);
  return Sha1Final(c);
}
static std::vector<uint8_t> DbSha1(const std::string& s) {
  return DbSha1(reinterpret_cast<const uint8_t*>(s.data()), s.size());
}
static std::vector<uint8_t> DbSha256(const uint8_t* d, size_t n) {
  Sha256Ctx c;
  Sha256Update(c, d, n);
  return Sha256Final(c);
}
static std::vector<uint8_t> DbSha256(const std::string& s) {
  return DbSha256(reinterpret_cast<const uint8_t*>(s.data()), s.size());
}
static std::string DbMd5Hex(const uint8_t* d, size_t n) {
  Md5Ctx c;
  Md5Update(c, d, n);
  auto v = Md5Final(c);
  static const char* h = "0123456789abcdef";
  std::string o;
  for (uint8_t b : v) {
    o.push_back(h[b >> 4]);
    o.push_back(h[b & 15]);
  }
  return o;
}

static std::vector<uint8_t> DbHmacSha256(const uint8_t* key, size_t klen, const uint8_t* d, size_t n) {
  uint8_t k[64];
  std::memset(k, 0, 64);
  if (klen > 64) {
    auto h = DbSha256(key, klen);
    std::memcpy(k, h.data(), h.size());
  } else if (klen) {
    std::memcpy(k, key, klen);
  }
  uint8_t ipad[64], opad[64];
  for (int i = 0; i < 64; ++i) {
    ipad[i] = (uint8_t)(k[i] ^ 0x36);
    opad[i] = (uint8_t)(k[i] ^ 0x5c);
  }
  Sha256Ctx c1;
  Sha256Update(c1, ipad, 64);
  Sha256Update(c1, d, n);
  auto inner = Sha256Final(c1);
  Sha256Ctx c2;
  Sha256Update(c2, opad, 64);
  Sha256Update(c2, inner.data(), inner.size());
  return Sha256Final(c2);
}

static std::vector<uint8_t> DbPbkdf2(const std::string& pass, const uint8_t* salt, size_t slen, int iter) {
  std::string msg(reinterpret_cast<const char*>(salt), slen);
  msg.push_back(0);
  msg.push_back(0);
  msg.push_back(0);
  msg.push_back(1);
  auto u = DbHmacSha256(reinterpret_cast<const uint8_t*>(pass.data()), pass.size(),
                        reinterpret_cast<const uint8_t*>(msg.data()), msg.size());
  auto t = u;
  for (int round = 1; round < iter; ++round) {
    u = DbHmacSha256(reinterpret_cast<const uint8_t*>(pass.data()), pass.size(), u.data(), u.size());
    for (size_t j = 0; j < t.size(); ++j) t[j] = (uint8_t)(t[j] ^ u[j]);
  }
  return t;
}

static std::string DbSqlLiteral(const DbVal& v) {
  if (v.kind == DbVal::NUL) return "NULL";
  if (v.kind == DbVal::INT) return std::to_string(v.i);
  if (v.kind == DbVal::REAL) return std::to_string(v.r);
  std::string o = "'";
  for (unsigned char c : v.t) {
    if (c == 0) o += "\\0";
    else if (c == '\n') o += "\\n";
    else if (c == '\r') o += "\\r";
    else if (c == 0x1a) o += "\\Z";
    else if (c == '\\' || c == '\'' || c == '"') {
      o.push_back('\\');
      o.push_back((char)c);
    } else o.push_back((char)c);
  }
  o.push_back('\'');
  return o;
}

static bool DbFillQuery(const std::string& sql, const std::vector<DbVal>& args, bool dollar,
                        std::string* out, std::string* err) {
  out->clear();
  size_t ai = 0;
  bool in_s = false;
  int n = 0;
  for (size_t i = 0; i < sql.size(); ++i) {
    char c = sql[i];
    if (in_s) {
      out->push_back(c);
      if (c == '\'' && i + 1 < sql.size() && sql[i + 1] == '\'') {
        out->push_back(sql[++i]);
        continue;
      }
      if (c == '\'') in_s = false;
      continue;
    }
    if (c == '\'') {
      in_s = true;
      out->push_back(c);
      continue;
    }
    if (c == '?') {
      if (dollar) {
        ++n;
        *out += "$" + std::to_string(n);
      } else {
        if (ai >= args.size()) {
          *err = "placeholder lebih banyak dari argumen";
          return false;
        }
        *out += DbSqlLiteral(args[ai++]);
      }
      continue;
    }
    out->push_back(c);
  }
  if (dollar) {
    if (n != (int)args.size()) {
      *err = "jumlah placeholder dan argumen tidak sama";
      return false;
    }
  } else if (ai != args.size()) {
    *err = "argumen lebih banyak dari placeholder";
    return false;
  }
  return true;
}

static int64_t DbLastInt(const std::string& s) {
  int64_t n = 0;
  bool any = false;
  int64_t last = 0;
  for (char c : s) {
    if (c >= '0' && c <= '9') {
      n = n * 10 + (c - '0');
      any = true;
    } else if (any) {
      last = n;
      n = 0;
      any = false;
    }
  }
  return any ? n : last;
}

// Blocking TCP on a private libuv loop. The process loop is not touched.
struct SyncTcp {
  uv_loop_t loop{};
  uv_tcp_t tcp{};
  uv_connect_t conn{};
  uv_timer_t timer{};
  uv_write_t write{};
  uv_getaddrinfo_t dns{};
  std::string buf;
  size_t pos = 0;
  std::string hold;
  std::string host_hold;
  std::string port_hold;
  std::string err;
  int timeout_ms = 10000;
  bool fail = false;
  bool done = false;
  bool timed = false;
  bool connected = false;
  bool reading = false;
  size_t need = 0;

  SyncTcp() {
    uv_loop_init(&loop);
    uv_tcp_init(&loop, &tcp);
    tcp.data = this;
    uv_timer_init(&loop, &timer);
    timer.data = this;
  }
  SyncTcp(const SyncTcp&) = delete;
  SyncTcp& operator=(const SyncTcp&) = delete;
  ~SyncTcp() {
    if (reading) uv_read_stop((uv_stream_t*)&tcp);
    if (!uv_is_closing((uv_handle_t*)&tcp)) uv_close((uv_handle_t*)&tcp, nullptr);
    if (!uv_is_closing((uv_handle_t*)&timer)) uv_close((uv_handle_t*)&timer, nullptr);
    uv_run(&loop, UV_RUN_DEFAULT);
    while (uv_loop_close(&loop) == UV_EBUSY) uv_run(&loop, UV_RUN_ONCE);
  }

  static void OnTimeout(uv_timer_t* t) {
    auto* self = static_cast<SyncTcp*>(t->data);
    self->timed = true;
    self->done = true;
    uv_stop(&self->loop);
  }
  static void OnWrite(uv_write_t* req, int status) {
    auto* self = static_cast<SyncTcp*>(req->data);
    if (status < 0) {
      self->fail = true;
      self->err = uv_strerror(status);
    }
    self->done = true;
  }
  static void OnAlloc(uv_handle_t*, size_t, uv_buf_t* b) {
    b->base = new char[65536];
    b->len = 65536;
  }
  static void OnRead(uv_stream_t* s, ssize_t nread, const uv_buf_t* b) {
    auto* self = static_cast<SyncTcp*>(s->data);
    if (nread > 0) self->buf.append(b->base, b->base + nread);
    else if (nread < 0) {
      self->fail = true;
      self->err = uv_strerror((int)nread);
      self->done = true;
    }
    delete[] b->base;
    if (self->need && self->buf.size() - self->pos >= self->need) self->done = true;
  }
  static void OnConnect(uv_connect_t* req, int status) {
    auto* self = static_cast<SyncTcp*>(req->data);
    if (status < 0) {
      self->fail = true;
      self->err = uv_strerror(status);
    } else self->connected = true;
    self->done = true;
  }
  static void OnResolve(uv_getaddrinfo_t* req, int status, addrinfo* res) {
    auto* self = static_cast<SyncTcp*>(req->data);
    if (status < 0 || !res) {
      self->fail = true;
      self->err = status < 0 ? uv_strerror(status) : "nama host tidak ketemu";
      self->done = true;
      if (res) uv_freeaddrinfo(res);
      return;
    }
    self->conn.data = self;
    int rc = uv_tcp_connect(&self->conn, &self->tcp, res->ai_addr, OnConnect);
    uv_freeaddrinfo(res);
    if (rc < 0) {
      self->fail = true;
      self->err = uv_strerror(rc);
      self->done = true;
    }
  }

  bool Wait() {
    done = false;
    timed = false;
    uv_timer_start(&timer, OnTimeout, (uint64_t)timeout_ms, 0);
    while (!done) uv_run(&loop, UV_RUN_ONCE);
    uv_timer_stop(&timer);
    return !fail && !timed;
  }

  bool Connect(const std::string& host, int port) {
    host_hold = host.empty() ? "127.0.0.1" : host;
    port_hold = std::to_string(port);
    addrinfo hints;
    std::memset(&hints, 0, sizeof(hints));
    hints.ai_socktype = SOCK_STREAM;
    hints.ai_family = AF_UNSPEC;
    dns.data = this;
    int rc = uv_getaddrinfo(&loop, &dns, OnResolve, host_hold.c_str(), port_hold.c_str(), &hints);
    if (rc < 0) {
      err = uv_strerror(rc);
      return false;
    }
    if (!Wait() || !connected) {
      if (err.empty()) err = timed ? "waktu habis" : "gagal tersambung";
      return false;
    }
    rc = uv_read_start((uv_stream_t*)&tcp, OnAlloc, OnRead);
    if (rc < 0) {
      err = uv_strerror(rc);
      return false;
    }
    reading = true;
    return true;
  }

  bool WriteAll(const std::string& data) {
    if (data.empty()) return true;
    hold = data;
    write.data = this;
    uv_buf_t b = uv_buf_init(&hold[0], (unsigned int)hold.size());
    int rc = uv_write(&write, (uv_stream_t*)&tcp, &b, 1, OnWrite);
    if (rc < 0) {
      err = uv_strerror(rc);
      return false;
    }
    if (!Wait()) {
      if (err.empty()) err = timed ? "waktu habis" : "gagal menulis";
      return false;
    }
    return true;
  }

  void Compact() {
    if (pos > 0 && (pos == buf.size() || pos > 65536)) {
      buf.erase(0, pos);
      pos = 0;
    }
  }

  bool ReadExact(size_t n, std::string* out) {
    while (buf.size() - pos < n) {
      if (fail) return false;
      need = n;
      if (!Wait()) {
        if (buf.size() - pos >= n) break;
        if (err.empty()) err = timed ? "waktu habis" : "sambungan putus";
        return false;
      }
    }
    out->assign(buf, pos, n);
    pos += n;
    Compact();
    return true;
  }
};

struct SqliteConn : DbConn {
  sqlite3* db = nullptr;
  explicit SqliteConn(sqlite3* d) : db(d) { driver = "sqlite"; }
  ~SqliteConn() override {
    if (db) sqlite3_close(db);
  }
  DbOut query(const std::string& sql, const std::vector<DbVal>& args, bool want_rows) override {
    DbOut out;
    if (!db) {
      out.error = "koneksi sudah ditutup";
      return out;
    }
    if (!want_rows && args.empty()) {
      char* emsg = nullptr;
      int rc = sqlite3_exec(db, sql.c_str(), nullptr, nullptr, &emsg);
      if (rc != SQLITE_OK) {
        out.error = emsg ? emsg : sqlite3_errmsg(db);
        sqlite3_free(emsg);
        return out;
      }
      out.ok = true;
      out.changes = sqlite3_changes(db);
      out.last_id = sqlite3_last_insert_rowid(db);
      return out;
    }
    sqlite3_stmt* st = nullptr;
    if (sqlite3_prepare_v2(db, sql.c_str(), (int)sql.size(), &st, nullptr) != SQLITE_OK) {
      out.error = sqlite3_errmsg(db);
      return out;
    }
    for (int i = 0; i < (int)args.size(); ++i) {
      const DbVal& v = args[i];
      int ix = i + 1;
      if (v.kind == DbVal::NUL) sqlite3_bind_null(st, ix);
      else if (v.kind == DbVal::INT) sqlite3_bind_int64(st, ix, (sqlite3_int64)v.i);
      else if (v.kind == DbVal::REAL) sqlite3_bind_double(st, ix, v.r);
      else sqlite3_bind_text(st, ix, v.t.data(), (int)v.t.size(), SQLITE_TRANSIENT);
    }
    int cols = sqlite3_column_count(st);
    for (int c = 0; c < cols; ++c) {
      const char* name = sqlite3_column_name(st, c);
      out.cols.emplace_back(name ? name : "");
    }
    int rc;
    while ((rc = sqlite3_step(st)) == SQLITE_ROW) {
      if (!want_rows) continue;
      std::vector<DbVal> row;
      for (int c = 0; c < cols; ++c) {
        DbVal v;
        int ty = sqlite3_column_type(st, c);
        if (ty == SQLITE_INTEGER) {
          v.kind = DbVal::INT;
          v.i = sqlite3_column_int64(st, c);
        } else if (ty == SQLITE_FLOAT) {
          v.kind = DbVal::REAL;
          v.r = sqlite3_column_double(st, c);
        } else if (ty == SQLITE_NULL) {
          v.kind = DbVal::NUL;
        } else {
          const unsigned char* s = sqlite3_column_text(st, c);
          int nbytes = sqlite3_column_bytes(st, c);
          v.kind = DbVal::TEXT;
          if (s && nbytes > 0) v.t.assign(reinterpret_cast<const char*>(s), (size_t)nbytes);
        }
        row.push_back(std::move(v));
      }
      out.rows.push_back(std::move(row));
    }
    if (rc != SQLITE_DONE) out.error = sqlite3_errmsg(db);
    else {
      out.ok = true;
      out.changes = sqlite3_changes(db);
      out.last_id = sqlite3_last_insert_rowid(db);
    }
    sqlite3_finalize(st);
    return out;
  }
};

struct PgConn : DbConn {
  SyncTcp io;
  bool ready = false;
  PgConn() { driver = "postgres"; }

  bool ReadMsg(char* type, std::string* payload) {
    std::string hdr;
    if (!io.ReadExact(5, &hdr)) return false;
    *type = hdr[0];
    uint32_t len = DbBe32(hdr.data() + 1);
    if (len < 4) {
      io.err = "paket postgres rusak";
      return false;
    }
    if (len == 4) {
      payload->clear();
      return true;
    }
    return io.ReadExact(len - 4, payload);
  }

  static std::string ErrText(const std::string& payload) {
    std::string msg, code;
    for (size_t i = 0; i < payload.size() && payload[i];) {
      char tag = payload[i++];
      std::string val = payload.c_str() + i;
      i += val.size() + 1;
      if (tag == 'M') msg = val;
      if (tag == 'C') code = val;
    }
    if (!code.empty() && !msg.empty()) return code + " " + msg;
    return msg.empty() ? "kesalahan postgres" : msg;
  }

  bool UntilReady(DbOut* out, bool collect) {
    for (;;) {
      char type = 0;
      std::string payload;
      if (!ReadMsg(&type, &payload)) {
        if (out) out->error = io.err.empty() ? "sambungan postgres putus" : io.err;
        ready = false;
        return false;
      }
      if (type == 'E') {
        std::string em = ErrText(payload);
        if (out) out->error = em;
        else io.err = em;
        continue;
      }
      if (type == 'Z') return out ? out->error.empty() : io.err.empty();
      if (!collect || !out) continue;
      if (type == 'T') {
        out->cols.clear();
        out->rows.clear();
        if (payload.size() < 2) continue;
        int nfields = ((unsigned char)payload[0] << 8) | (unsigned char)payload[1];
        size_t at = 2;
        for (int f = 0; f < nfields && at < payload.size(); ++f) {
          std::string name = payload.c_str() + at;
          at += name.size() + 1;
          at += 18;
          out->cols.push_back(name);
        }
      } else if (type == 'D') {
        if (payload.size() < 2) continue;
        int nfields = ((unsigned char)payload[0] << 8) | (unsigned char)payload[1];
        size_t at = 2;
        std::vector<DbVal> row;
        for (int f = 0; f < nfields; ++f) {
          if (at + 4 > payload.size()) break;
          int32_t flen = (int32_t)DbBe32(payload.data() + at);
          at += 4;
          DbVal v;
          if (flen < 0) v.kind = DbVal::NUL;
          else {
            if (at + (size_t)flen > payload.size()) break;
            v.kind = DbVal::TEXT;
            v.t.assign(payload, at, (size_t)flen);
            at += (size_t)flen;
          }
          row.push_back(std::move(v));
        }
        out->rows.push_back(std::move(row));
      } else if (type == 'C') {
        std::string tag = payload.c_str();
        out->changes = DbLastInt(tag);
      }
    }
  }

  bool Auth(const std::string& user, const std::string& password, const std::string& database) {
    std::string startup;
    auto add = [&](const std::string& k, const std::string& v) {
      startup += k;
      startup.push_back(0);
      startup += v;
      startup.push_back(0);
    };
    std::string body;
    DbAppendBe32(&body, 196608);
    add("user", user);
    add("database", database.empty() ? user : database);
    add("client_encoding", "UTF8");
    add("application_name", "sekat8");
    body += startup;
    body.push_back(0);
    std::string pkt;
    DbAppendBe32(&pkt, (uint32_t)(body.size() + 4));
    pkt += body;
    if (!io.WriteAll(pkt)) return false;

    bool authed = false;
    while (!authed) {
      char type = 0;
      std::string payload;
      if (!ReadMsg(&type, &payload)) return false;
      if (type == 'E') {
        io.err = ErrText(payload);
        return false;
      }
      if (type != 'R') continue;
      if (payload.size() < 4) {
        io.err = "paket autentikasi rusak";
        return false;
      }
      uint32_t kind = DbBe32(payload.data());
      if (kind == 0) {
        authed = true;
      } else if (kind == 3) {
        std::string msg = password;
        msg.push_back(0);
        std::string p = "p";
        DbAppendBe32(&p, (uint32_t)(msg.size() + 4));
        p += msg;
        if (!io.WriteAll(p)) return false;
      } else if (kind == 5) {
        if (payload.size() < 8) {
          io.err = "garam md5 tidak lengkap";
          return false;
        }
        std::string inner = password + user;
        std::string hex = DbMd5Hex(reinterpret_cast<const uint8_t*>(inner.data()), inner.size());
        std::string mixed = hex + payload.substr(4, 4);
        std::string token = "md5" + DbMd5Hex(reinterpret_cast<const uint8_t*>(mixed.data()), mixed.size());
        token.push_back(0);
        std::string p = "p";
        DbAppendBe32(&p, (uint32_t)(token.size() + 4));
        p += token;
        if (!io.WriteAll(p)) return false;
      } else if (kind == 10) {
        bool have = false;
        for (size_t i = 4; i < payload.size() && payload[i];) {
          std::string mech = payload.c_str() + i;
          i += mech.size() + 1;
          if (mech == "SCRAM-SHA-256") have = true;
        }
        if (!have) {
          io.err = "server tidak menawarkan SCRAM-SHA-256";
          return false;
        }
        uint8_t raw[18];
        if (!Sekat8FillRandom(raw, sizeof(raw))) {
          io.err = "gagal membuat nonce";
          return false;
        }
        std::string nonce = DbB64(raw, sizeof(raw));
        std::string bare = "n=" + user + ",r=" + nonce;
        std::string first = "n,," + bare;
        std::string p = "p";
        std::string mech = "SCRAM-SHA-256";
        std::string sasl;
        sasl += mech;
        sasl.push_back(0);
        DbAppendBe32(&sasl, (uint32_t)first.size());
        sasl += first;
        DbAppendBe32(&p, (uint32_t)(sasl.size() + 4));
        p += sasl;
        if (!io.WriteAll(p)) return false;
        char t2 = 0;
        std::string cont;
        if (!ReadMsg(&t2, &cont) || t2 != 'R' || cont.size() < 4 || DbBe32(cont.data()) != 11) {
          io.err = io.err.empty() ? "lanjutan SCRAM tidak diterima" : io.err;
          return false;
        }
        std::string server_first = cont.substr(4);
        std::string snonce, salt_b64;
        int iter = 0;
        size_t at = 0;
        while (at < server_first.size()) {
          size_t comma = server_first.find(',', at);
          std::string part = server_first.substr(at, comma == std::string::npos ? std::string::npos : comma - at);
          at = comma == std::string::npos ? server_first.size() : comma + 1;
          if (part.rfind("r=", 0) == 0) snonce = part.substr(2);
          else if (part.rfind("s=", 0) == 0) salt_b64 = part.substr(2);
          else if (part.rfind("i=", 0) == 0) iter = std::atoi(part.c_str() + 2);
        }
        if (snonce.size() < nonce.size() || snonce.compare(0, nonce.size(), nonce) != 0 || iter <= 0) {
          io.err = "data SCRAM dari server tidak sah";
          return false;
        }
        auto salt = DbB64Dec(salt_b64);
        auto salted = DbPbkdf2(password, salt.data(), salt.size(), iter);
        auto client_key = DbHmacSha256(salted.data(), salted.size(),
                                       reinterpret_cast<const uint8_t*>("Client Key"), 10);
        auto stored = DbSha256(client_key.data(), client_key.size());
        std::string without = "c=biws,r=" + snonce;
        std::string authmsg = bare + "," + server_first + "," + without;
        auto client_sig = DbHmacSha256(stored.data(), stored.size(),
                                       reinterpret_cast<const uint8_t*>(authmsg.data()), authmsg.size());
        std::vector<uint8_t> proof = client_key;
        for (size_t i = 0; i < proof.size() && i < client_sig.size(); ++i)
          proof[i] = (uint8_t)(proof[i] ^ client_sig[i]);
        std::string final_msg = without + ",p=" + DbB64(proof.data(), proof.size());
        std::string p2 = "p";
        DbAppendBe32(&p2, (uint32_t)(final_msg.size() + 4));
        p2 += final_msg;
        if (!io.WriteAll(p2)) return false;
        char t3 = 0;
        std::string fin;
        if (!ReadMsg(&t3, &fin) || t3 != 'R' || fin.size() < 4 || DbBe32(fin.data()) != 12) {
          io.err = io.err.empty() ? "penutup SCRAM tidak diterima" : io.err;
          return false;
        }
        std::string server_final = fin.substr(4);
        auto server_key = DbHmacSha256(salted.data(), salted.size(),
                                       reinterpret_cast<const uint8_t*>("Server Key"), 10);
        auto server_sig = DbHmacSha256(server_key.data(), server_key.size(),
                                       reinterpret_cast<const uint8_t*>(authmsg.data()), authmsg.size());
        std::string expect = "v=" + DbB64(server_sig.data(), server_sig.size());
        if (server_final != expect) {
          io.err = "tanda tangan server SCRAM tidak cocok";
          return false;
        }
      } else {
        io.err = "autentikasi postgres tidak didukung";
        return false;
      }
    }
    return UntilReady(nullptr, false);
  }

  DbOut query(const std::string& sql, const std::vector<DbVal>& args, bool want_rows) override {
    DbOut out;
    if (!ready) {
      out.error = "koneksi sudah ditutup";
      return out;
    }
    std::string text;
    std::string fill_err;
    if (!DbFillQuery(sql, args, true, &text, &fill_err)) {
      out.error = fill_err;
      return out;
    }
    std::string msg;
    auto addq = [&](char type, const std::string& body) {
      msg.push_back(type);
      DbAppendBe32(&msg, (uint32_t)(body.size() + 4));
      msg += body;
    };
    std::string parse;
    parse.push_back(0);
    parse += text;
    parse.push_back(0);
    parse.push_back(0);
    parse.push_back(0);
    addq('P', parse);
    std::string bind;
    bind.push_back(0);
    bind.push_back(0);
    bind.push_back(0);
    bind.push_back(0);
    bind.push_back(0);
    bind.push_back((char)args.size());
    for (const auto& v : args) {
      if (v.kind == DbVal::NUL) {
        DbAppendBe32(&bind, 0xFFFFFFFFu);
        continue;
      }
      std::string lit = v.kind == DbVal::INT ? std::to_string(v.i)
                        : v.kind == DbVal::REAL ? std::to_string(v.r) : v.t;
      DbAppendBe32(&bind, (uint32_t)lit.size());
      bind += lit;
    }
    bind.push_back(0);
    bind.push_back(0);
    addq('B', bind);
    std::string describe;
    describe.push_back('P');
    describe.push_back(0);
    addq('D', describe);
    std::string execute;
    execute.push_back(0);
    DbAppendBe32(&execute, 0);
    addq('E', execute);
    addq('S', "");
    if (!io.WriteAll(msg)) {
      out.error = io.err.empty() ? "gagal mengirim query" : io.err;
      ready = false;
      return out;
    }
    if (!UntilReady(&out, want_rows)) return out;
    out.ok = true;
    return out;
  }
};

// caching_sha2 full auth: password bytes, including the trailing NUL, are
// XOR-ed with the nonce and then RSA-OAEP (SHA-1) encrypted with the server key.
static bool MysqlRsaOaep(const std::string& pem, const std::string& plain, std::string* out) {
  std::string b64;
  bool body = false;
  size_t at = 0;
  while (at < pem.size()) {
    size_t nl = pem.find('\n', at);
    if (nl == std::string::npos) nl = pem.size();
    std::string line = pem.substr(at, nl - at);
    if (!line.empty() && line.back() == '\r') line.pop_back();
    at = nl < pem.size() ? nl + 1 : pem.size();
    if (line.find("BEGIN ") != std::string::npos) {
      body = true;
      continue;
    }
    if (line.find("END ") != std::string::npos) break;
    if (body) b64 += line;
  }
  std::vector<uint8_t> der = DbB64Dec(b64);
  if (der.empty()) return false;
#ifdef _WIN32
  CERT_PUBLIC_KEY_INFO* info = nullptr;
  DWORD info_len = 0;
  if (!CryptDecodeObjectEx(X509_ASN_ENCODING, X509_PUBLIC_KEY_INFO, der.data(),
                           (DWORD)der.size(), CRYPT_DECODE_ALLOC_FLAG, nullptr,
                           &info, &info_len))
    return false;
  HCRYPTPROV prov = 0;
  if (!CryptAcquireContextA(&prov, nullptr, MS_ENH_RSA_AES_PROV_A, PROV_RSA_AES,
                            CRYPT_VERIFYCONTEXT)) {
    LocalFree(info);
    return false;
  }
  HCRYPTKEY key = 0;
  if (!CryptImportPublicKeyInfo(prov, X509_ASN_ENCODING, info, &key)) {
    CryptReleaseContext(prov, 0);
    LocalFree(info);
    return false;
  }
  LocalFree(info);
  DWORD bits = 0, cb = sizeof(bits);
  if (!CryptGetKeyParam(key, KP_KEYLEN, reinterpret_cast<BYTE*>(&bits), &cb, 0) || bits < 8) {
    CryptDestroyKey(key);
    CryptReleaseContext(prov, 0);
    return false;
  }
  DWORD block = bits / 8;
  std::vector<BYTE> buf(block, 0);
  if (plain.size() >= block) {
    CryptDestroyKey(key);
    CryptReleaseContext(prov, 0);
    return false;
  }
  memcpy(buf.data(), plain.data(), plain.size());
  DWORD n = (DWORD)plain.size();
  BOOL ok = CryptEncrypt(key, 0, TRUE, CRYPT_OAEP, buf.data(), &n, block);
  CryptDestroyKey(key);
  CryptReleaseContext(prov, 0);
  if (!ok || n == 0) return false;
  for (DWORD i = 0; i < n / 2; ++i) {
    BYTE t = buf[i];
    buf[i] = buf[n - 1 - i];
    buf[n - 1 - i] = t;
  }
  out->assign(reinterpret_cast<char*>(buf.data()), n);
  return true;
#else
  BIO* bio = BIO_new_mem_buf(pem.data(), (int)pem.size());
  if (!bio) return false;
  EVP_PKEY* pkey = PEM_read_bio_PUBKEY(bio, nullptr, nullptr, nullptr);
  BIO_free(bio);
  if (!pkey) return false;
  EVP_PKEY_CTX* ctx = EVP_PKEY_CTX_new(pkey, nullptr);
  bool ok = ctx && EVP_PKEY_encrypt_init(ctx) > 0 &&
            EVP_PKEY_CTX_set_rsa_padding(ctx, RSA_PKCS1_OAEP_PADDING) > 0 &&
            EVP_PKEY_CTX_set_rsa_oaep_md(ctx, EVP_sha1()) > 0 &&
            EVP_PKEY_CTX_set_rsa_mgf1_md(ctx, EVP_sha1()) > 0;
  size_t len = 0;
  if (ok) ok = EVP_PKEY_encrypt(ctx, nullptr, &len,
                                reinterpret_cast<const unsigned char*>(plain.data()),
                                plain.size()) > 0;
  std::vector<unsigned char> buf;
  if (ok) {
    buf.resize(len);
    ok = EVP_PKEY_encrypt(ctx, buf.data(), &len,
                          reinterpret_cast<const unsigned char*>(plain.data()),
                          plain.size()) > 0;
  }
  if (ctx) EVP_PKEY_CTX_free(ctx);
  EVP_PKEY_free(pkey);
  if (!ok || len == 0) return false;
  out->assign(reinterpret_cast<char*>(buf.data()), len);
  return true;
#endif
}

struct MysqlConn : DbConn {
  SyncTcp io;
  bool ready = false;
  uint8_t pkt_seq = 0;
  MysqlConn() { driver = "mysql"; }

  bool ReadPacket(std::string* payload) {
    payload->clear();
    for (;;) {
      std::string hdr;
      if (!io.ReadExact(4, &hdr)) return false;
      uint32_t len = (uint8_t)hdr[0] | ((uint32_t)(uint8_t)hdr[1] << 8) |
                     ((uint32_t)(uint8_t)hdr[2] << 16);
      pkt_seq = (uint8_t)hdr[3];
      std::string part;
      if (len && !io.ReadExact(len, &part)) return false;
      *payload += part;
      if (len < 0xFFFFFFu) return true;
    }
  }

  bool WritePacket(const std::string& payload, int seq) {
    if (payload.size() > 0xFFFFFFu) {
      io.err = "paket mysql terlalu besar";
      return false;
    }
    std::string pkt;
    uint32_t n = (uint32_t)payload.size();
    pkt.push_back((char)(n & 0xff));
    pkt.push_back((char)((n >> 8) & 0xff));
    pkt.push_back((char)((n >> 16) & 0xff));
    pkt.push_back((char)seq);
    pkt += payload;
    return io.WriteAll(pkt);
  }

  static std::string Cstr(const std::string& p, size_t* i) {
    if (*i >= p.size()) return "";
    std::string s = p.c_str() + *i;
    *i += s.size() + 1;
    return s;
  }

  static std::vector<uint8_t> Native(const std::string& pass, const std::string& nonce) {
    if (pass.empty()) return {};
    auto s1 = DbSha1(pass);
    auto s2 = DbSha1(s1.data(), s1.size());
    std::string mix = nonce + std::string(reinterpret_cast<const char*>(s2.data()), s2.size());
    auto s3 = DbSha1(mix);
    for (size_t i = 0; i < s1.size() && i < s3.size(); ++i) s1[i] = (uint8_t)(s1[i] ^ s3[i]);
    return s1;
  }

  static std::vector<uint8_t> CachingSha2(const std::string& pass, const std::string& nonce) {
    if (pass.empty()) return {};
    auto h1 = DbSha256(pass);
    auto h2 = DbSha256(h1.data(), h1.size());
    std::string mix(reinterpret_cast<const char*>(h2.data()), h2.size());
    mix += nonce;
    auto h3 = DbSha256(mix);
    for (size_t i = 0; i < h1.size() && i < h3.size(); ++i) h1[i] = (uint8_t)(h1[i] ^ h3[i]);
    return h1;
  }

  static std::vector<uint8_t> Scramble(const std::string& plugin, const std::string& pass,
                                      const std::string& nonce) {
    if (plugin.find("caching_sha2_password") != std::string::npos) return CachingSha2(pass, nonce);
    return Native(pass, nonce);
  }

  static void AppendLen(std::string* s, size_t n) {
    if (n < 251) s->push_back((char)n);
    else if (n <= 0xffff) {
      s->push_back((char)0xfc);
      s->push_back((char)(n & 0xff));
      s->push_back((char)((n >> 8) & 0xff));
    } else {
      s->push_back((char)0xfd);
      s->push_back((char)(n & 0xff));
      s->push_back((char)((n >> 8) & 0xff));
      s->push_back((char)((n >> 16) & 0xff));
    }
  }

  static bool ReadLen(const std::string& p, size_t* i, uint64_t* n) {
    if (*i >= p.size()) return false;
    unsigned char c = (unsigned char)p[*i];
    if (c < 251) {
      *n = c;
      *i += 1;
      return true;
    }
    if (c == 0xfc && *i + 3 <= p.size()) {
      *n = (unsigned char)p[*i + 1] | ((unsigned char)p[*i + 2] << 8);
      *i += 3;
      return true;
    }
    if (c == 0xfd && *i + 4 <= p.size()) {
      *n = (unsigned char)p[*i + 1] | ((unsigned char)p[*i + 2] << 8) |
           ((unsigned char)p[*i + 3] << 16);
      *i += 4;
      return true;
    }
    if (c == 0xfe && *i + 9 <= p.size()) {
      uint64_t v = 0;
      for (int b = 0; b < 8; ++b) v |= (uint64_t)(unsigned char)p[*i + 1 + b] << (8 * b);
      *n = v;
      *i += 9;
      return true;
    }
    return false;
  }

  bool TakeOk(const std::string& pkt, DbOut* out) {
    size_t i = 1;
    uint64_t changes = 0, last = 0;
    if (!ReadLen(pkt, &i, &changes) || !ReadLen(pkt, &i, &last)) return false;
    if (out) {
      out->changes = (int64_t)changes;
      out->last_id = (int64_t)last;
    }
    return true;
  }

  bool Auth(const std::string& user, const std::string& password, const std::string& database) {
    std::string hello;
    if (!ReadPacket(&hello) || hello.empty()) return false;
    size_t i = 0;
    if ((unsigned char)hello[i++] != 10) {
      io.err = "handshake mysql bukan protokol 10";
      return false;
    }
    Cstr(hello, &i);
    i += 4;
    if (i + 8 > hello.size()) {
      io.err = "handshake mysql terpotong";
      return false;
    }
    std::string nonce = hello.substr(i, 8);
    i += 8;
    i += 1;
    if (i + 2 + 1 + 2 + 2 + 1 + 10 > hello.size()) {
      io.err = "handshake mysql terpotong";
      return false;
    }
    i += 2 + 1 + 2 + 2;
    int auth_len = (unsigned char)hello[i++];
    i += 10;
    size_t part2 = auth_len > 8 ? (size_t)auth_len - 8 : 13;
    if (i + part2 > hello.size()) part2 = hello.size() - i;
    if (part2 > 0) nonce += hello.substr(i, part2);
    i += part2;
    while (!nonce.empty() && nonce.back() == '\0') nonce.pop_back();
    std::string plugin = "mysql_native_password";
    if (i < hello.size()) plugin = Cstr(hello, &i);

    uint32_t caps = 0x00000200u | 0x00008000u | 0x00080000u | 0x00200000u | 0x00000008u | 0x00002000u;
    auto scramble = Scramble(plugin, password, nonce);
    std::string resp;
    resp.push_back((char)(caps & 0xff));
    resp.push_back((char)((caps >> 8) & 0xff));
    resp.push_back((char)((caps >> 16) & 0xff));
    resp.push_back((char)((caps >> 24) & 0xff));
    resp.push_back((char)0xff);
    resp.push_back((char)0xff);
    resp.push_back((char)0xff);
    resp.push_back(0);
    resp.push_back(45);
    resp.append(23, '\0');
    resp += user;
    resp.push_back(0);
    AppendLen(&resp, scramble.size());
    resp.append(reinterpret_cast<const char*>(scramble.data()), scramble.size());
    resp += database;
    resp.push_back(0);
    resp += plugin;
    resp.push_back(0);
    if (!WritePacket(resp, (unsigned char)(pkt_seq + 1))) return false;

    for (int step = 0; step < 8; ++step) {
      std::string pkt;
      if (!ReadPacket(&pkt) || pkt.empty()) return false;
      unsigned char marker = (unsigned char)pkt[0];
      if (marker == 0x00) return true;
      if (marker == 0xff) {
        std::string em = pkt.size() > 3 ? pkt.substr(3) : pkt;
        if (em.size() > 6 && em[0] == '#') em = em.substr(6);
        else if (pkt.size() > 9 && pkt[3] == '#') em = pkt.substr(9);
        io.err = em.empty() ? "mysql menolak masuk" : em;
        return false;
      }
      if (marker == 0xfe) {
        size_t at = 1;
        plugin = Cstr(pkt, &at);
        nonce = pkt.substr(at);
        while (!nonce.empty() && nonce.back() == '\0') nonce.pop_back();
        auto next = Scramble(plugin, password, nonce);
        if (!WritePacket(std::string(reinterpret_cast<const char*>(next.data()), next.size()),
                         (unsigned char)(pkt_seq + 1)))
          return false;
        continue;
      }
      if (marker == 0x01 && pkt.size() >= 2) {
        if ((unsigned char)pkt[1] == 3) continue;
        if ((unsigned char)pkt[1] == 4) {
          if (nonce.empty()) {
            io.err = "nonce mysql kosong";
            return false;
          }
          if (!WritePacket(std::string("\x02", 1), (unsigned char)(pkt_seq + 1))) return false;
          std::string keypkt;
          if (!ReadPacket(&keypkt) || keypkt.size() < 2 || (unsigned char)keypkt[0] != 0x01) {
            io.err = "kunci publik mysql tidak terbaca";
            return false;
          }
          std::string pem = keypkt.substr(1);
          while (!pem.empty() && pem.back() == '\0') pem.pop_back();
          std::string plain = password;
          plain.push_back('\0');
          for (size_t n = 0; n < plain.size(); ++n)
            plain[n] = (char)((unsigned char)plain[n] ^ (unsigned char)nonce[n % nonce.size()]);
          std::string cipher;
          if (!MysqlRsaOaep(pem, plain, &cipher)) {
            io.err = "gagal mengenkripsi kata sandi mysql";
            return false;
          }
          if (!WritePacket(cipher, (unsigned char)(pkt_seq + 1))) return false;
          continue;
        }
      }
      io.err = "jawaban autentikasi mysql tidak dikenali";
      return false;
    }
    io.err = "autentikasi mysql tidak selesai";
    return false;
  }

  DbOut query(const std::string& sql, const std::vector<DbVal>& args, bool want_rows) override {
    DbOut out;
    if (!ready) {
      out.error = "koneksi sudah ditutup";
      return out;
    }
    std::string text, fill_err;
    if (!DbFillQuery(sql, args, false, &text, &fill_err)) {
      out.error = fill_err;
      return out;
    }
    std::string cmd;
    cmd.push_back(0x03);
    cmd += text;
    if (!WritePacket(cmd, 0)) {
      out.error = io.err.empty() ? "gagal mengirim query" : io.err;
      ready = false;
      return out;
    }
    std::string pkt;
    if (!ReadPacket(&pkt) || pkt.empty()) {
      out.error = io.err.empty() ? "mysql tidak menjawab" : io.err;
      ready = false;
      return out;
    }
    unsigned char marker = (unsigned char)pkt[0];
    if (marker == 0x00) {
      TakeOk(pkt, &out);
      out.ok = true;
      return out;
    }
    if (marker == 0xff) {
      out.error = pkt.size() > 9 && pkt[3] == '#' ? pkt.substr(9) : pkt.substr(1);
      return out;
    }
    size_t at = 0;
    uint64_t ncols = 0;
    if (!ReadLen(pkt, &at, &ncols)) {
      out.error = "jumlah kolom mysql tidak terbaca";
      return out;
    }
    for (uint64_t c = 0; c < ncols; ++c) {
      std::string col;
      if (!ReadPacket(&col)) {
        out.error = io.err;
        ready = false;
        return out;
      }
      size_t p = 0;
      std::string name;
      for (int field = 0; field < 5; ++field) {
        if (p < col.size() && (unsigned char)col[p] == 0xfb) {
          p += 1;
          name.clear();
          continue;
        }
        uint64_t n = 0;
        if (!ReadLen(col, &p, &n) || p + n > col.size()) break;
        name.assign(col, p, (size_t)n);
        p += (size_t)n;
      }
      out.cols.push_back(name);
    }
    std::string endp;
    if (!ReadPacket(&endp)) {
      out.error = io.err;
      ready = false;
      return out;
    }
    if (!endp.empty() && (unsigned char)endp[0] == 0xff) {
      out.error = "definisi kolom ditolak";
      return out;
    }
    for (;;) {
      std::string rowp;
      if (!ReadPacket(&rowp) || rowp.empty()) {
        out.error = io.err.empty() ? "baris mysql terputus" : io.err;
        ready = false;
        return out;
      }
      if ((unsigned char)rowp[0] == 0xff) {
        out.error = rowp.size() > 3 ? rowp.substr(3) : "kesalahan mysql";
        return out;
      }
      if ((unsigned char)rowp[0] == 0xfe && rowp.size() < 9) break;
      if (!want_rows) continue;
      size_t rp = 0;
      std::vector<DbVal> row;
      for (uint64_t c = 0; c < ncols; ++c) {
        DbVal v;
        if (rp < rowp.size() && (unsigned char)rowp[rp] == 0xfb) {
          rp += 1;
          v.kind = DbVal::NUL;
        } else {
          uint64_t n = 0;
          if (!ReadLen(rowp, &rp, &n) || rp + n > rowp.size()) break;
          v.kind = DbVal::TEXT;
          v.t.assign(rowp, rp, (size_t)n);
          rp += (size_t)n;
        }
        row.push_back(std::move(v));
      }
      out.rows.push_back(std::move(row));
    }
    out.ok = true;
    return out;
  }
};

struct DbHandle {
  DbConn* conn = nullptr;
  v8::Global<v8::Object> self;
};

static v8::Local<v8::String> DbJs(v8::Isolate* isolate, const std::string& s) {
  return v8::String::NewFromUtf8(isolate, s.data(), v8::NewStringType::kNormal, (int)s.size())
      .ToLocalChecked();
}

static void DbThrow(v8::Isolate* isolate, const std::string& msg) {
  isolate->ThrowException(v8::Exception::Error(DbJs(isolate, msg)));
}

static DbHandle* DbGet(const v8::FunctionCallbackInfo<v8::Value>& args) {
  if (args.This()->InternalFieldCount() < 1) return nullptr;
  return static_cast<DbHandle*>(
      args.This()->GetAlignedPointerFromInternalField(0, v8::kEmbedderDataTypeTagDefault));
}

static void DbWeak(const v8::WeakCallbackInfo<DbHandle>& info) {
  DbHandle* h = info.GetParameter();
  delete h->conn;
  h->conn = nullptr;
  h->self.Reset();
  delete h;
}

static bool DbReadArgs(v8::Isolate* isolate, v8::Local<v8::Value> val, std::vector<DbVal>* out) {
  if (val.IsEmpty() || val->IsUndefined() || val->IsNull()) return true;
  if (!val->IsArray()) {
    DbThrow(isolate, "argumen query harus array");
    return false;
  }
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto arr = val.As<v8::Array>();
  for (uint32_t i = 0; i < arr->Length(); ++i) {
    auto item = arr->Get(ctx, i).ToLocalChecked();
    DbVal v;
    if (item->IsNull() || item->IsUndefined()) v.kind = DbVal::NUL;
    else if (item->IsBoolean()) {
      v.kind = DbVal::INT;
      v.i = item->BooleanValue(isolate) ? 1 : 0;
    } else if (item->IsNumber()) {
      double d = item->NumberValue(ctx).FromMaybe(0);
      if (d == (double)(int64_t)d && d >= (double)INT64_MIN && d <= (double)INT64_MAX) {
        v.kind = DbVal::INT;
        v.i = (int64_t)d;
      } else {
        v.kind = DbVal::REAL;
        v.r = d;
      }
    } else if (item->IsString()) {
      v8::String::Utf8Value u(isolate, item);
      v.kind = DbVal::TEXT;
      if (*u) v.t.assign(*u, u.length());
    } else {
      v8::Local<v8::Value> json;
      if (v8::JSON::Stringify(ctx, item).ToLocal(&json) && json->IsString()) {
        v8::String::Utf8Value u(isolate, json);
        v.kind = DbVal::TEXT;
        if (*u) v.t.assign(*u, u.length());
      } else v.kind = DbVal::NUL;
    }
    out->push_back(std::move(v));
  }
  return true;
}

static v8::Local<v8::Value> DbValJs(v8::Isolate* isolate, const DbVal& v) {
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  if (v.kind == DbVal::NUL) return v8::Null(isolate);
  if (v.kind == DbVal::INT) {
    if (v.i >= -(1LL << 53) && v.i <= (1LL << 53)) return v8::Number::New(isolate, (double)v.i);
    return DbJs(isolate, std::to_string(v.i));
  }
  if (v.kind == DbVal::REAL) return v8::Number::New(isolate, v.r);
  bool num = !v.t.empty();
  size_t s = (v.t[0] == '-' ? 1 : 0);
  if (num && s >= v.t.size()) num = false;
  bool dot = false;
  for (size_t i = s; num && i < v.t.size(); ++i) {
    if (v.t[i] == '.' && !dot) dot = true;
    else if (v.t[i] < '0' || v.t[i] > '9') num = false;
  }
  if (num && dot) return v8::Number::New(isolate, std::atof(v.t.c_str()));
  if (num && v.t.size() < 16) return v8::Number::New(isolate, (double)std::atoll(v.t.c_str()));
  (void)ctx;
  return DbJs(isolate, v.t);
}

static v8::Local<v8::Object> DbRowJs(v8::Isolate* isolate, const std::vector<std::string>& cols,
                                     const std::vector<DbVal>& row) {
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto obj = v8::Object::New(isolate);
  for (size_t i = 0; i < row.size(); ++i) {
    std::string name = i < cols.size() ? cols[i] : ("col" + std::to_string(i));
    obj->Set(ctx, DbJs(isolate, name), DbValJs(isolate, row[i])).Check();
  }
  return obj;
}

static void DbExecFn(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  auto* h = DbGet(args);
  if (!h || !h->conn) {
    DbThrow(isolate, "koneksi sudah ditutup");
    return;
  }
  if (args.Length() < 1 || !args[0]->IsString()) {
    DbThrow(isolate, "exec butuh teks SQL");
    return;
  }
  v8::String::Utf8Value sql(isolate, args[0]);
  std::vector<DbVal> bind;
  if (args.Length() >= 2 && !DbReadArgs(isolate, args[1], &bind)) return;
  DbOut out = h->conn->query(*sql ? std::string(*sql, sql.length()) : "", bind, false);
  if (!out.ok) DbThrow(isolate, out.error.empty() ? "query gagal" : out.error);
}

static void DbRunFn(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  auto* h = DbGet(args);
  if (!h || !h->conn) {
    DbThrow(isolate, "koneksi sudah ditutup");
    return;
  }
  if (args.Length() < 1 || !args[0]->IsString()) {
    DbThrow(isolate, "run butuh teks SQL");
    return;
  }
  v8::String::Utf8Value sql(isolate, args[0]);
  std::vector<DbVal> bind;
  if (args.Length() >= 2 && !DbReadArgs(isolate, args[1], &bind)) return;
  DbOut out = h->conn->query(*sql ? std::string(*sql, sql.length()) : "", bind, false);
  if (!out.ok) {
    DbThrow(isolate, out.error.empty() ? "query gagal" : out.error);
    return;
  }
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto obj = v8::Object::New(isolate);
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "changes"),
           v8::Number::New(isolate, (double)out.changes)).Check();
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "lastInsertRowid"),
           v8::Number::New(isolate, (double)out.last_id)).Check();
  args.GetReturnValue().Set(obj);
}

static void DbReadFn(const v8::FunctionCallbackInfo<v8::Value>& args, bool one) {
  v8::Isolate* isolate = args.GetIsolate();
  auto* h = DbGet(args);
  if (!h || !h->conn) {
    DbThrow(isolate, "koneksi sudah ditutup");
    return;
  }
  if (args.Length() < 1 || !args[0]->IsString()) {
    DbThrow(isolate, "query butuh teks SQL");
    return;
  }
  v8::String::Utf8Value sql(isolate, args[0]);
  std::vector<DbVal> bind;
  if (args.Length() >= 2 && !DbReadArgs(isolate, args[1], &bind)) return;
  DbOut out = h->conn->query(*sql ? std::string(*sql, sql.length()) : "", bind, true);
  if (!out.ok) {
    DbThrow(isolate, out.error.empty() ? "query gagal" : out.error);
    return;
  }
  if (one) {
    if (out.rows.empty()) args.GetReturnValue().Set(v8::Null(isolate));
    else args.GetReturnValue().Set(DbRowJs(isolate, out.cols, out.rows[0]));
    return;
  }
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto arr = v8::Array::New(isolate, (int)out.rows.size());
  for (uint32_t r = 0; r < out.rows.size(); ++r)
    arr->Set(ctx, r, DbRowJs(isolate, out.cols, out.rows[r])).Check();
  args.GetReturnValue().Set(arr);
}

static void DbGetFn(const v8::FunctionCallbackInfo<v8::Value>& args) { DbReadFn(args, true); }
static void DbAllFn(const v8::FunctionCallbackInfo<v8::Value>& args) { DbReadFn(args, false); }

static void DbCloseFn(const v8::FunctionCallbackInfo<v8::Value>& args) {
  auto* h = DbGet(args);
  if (!h) return;
  delete h->conn;
  h->conn = nullptr;
}

static std::string DbOpt(v8::Isolate* isolate, v8::Local<v8::Object> obj, const char* key,
                         const std::string& fallback) {
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto v = obj->Get(ctx, v8::String::NewFromUtf8(isolate, key).ToLocalChecked()).ToLocalChecked();
  if (v->IsUndefined() || v->IsNull()) return fallback;
  v8::String::Utf8Value u(isolate, v);
  return *u ? std::string(*u, u.length()) : fallback;
}

static int DbOptInt(v8::Isolate* isolate, v8::Local<v8::Object> obj, const char* key, int fallback) {
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto v = obj->Get(ctx, v8::String::NewFromUtf8(isolate, key).ToLocalChecked()).ToLocalChecked();
  if (!v->IsNumber()) return fallback;
  return v->Int32Value(ctx).FromMaybe(fallback);
}

static v8::Local<v8::Object> DbWrap(v8::Isolate* isolate, DbConn* conn) {
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto tmpl = v8::ObjectTemplate::New(isolate);
  tmpl->SetInternalFieldCount(1);
  auto obj = tmpl->NewInstance(ctx).ToLocalChecked();
  auto* h = new DbHandle();
  h->conn = conn;
  obj->SetAlignedPointerInInternalField(0, h, v8::kEmbedderDataTypeTagDefault);
  h->self.Reset(isolate, obj);
  h->self.SetWeak(h, DbWeak, v8::WeakCallbackType::kParameter);
  auto put = [&](const char* name, v8::FunctionCallback cb) {
    obj->Set(ctx, v8::String::NewFromUtf8(isolate, name).ToLocalChecked(),
             v8::Function::New(ctx, cb).ToLocalChecked()).Check();
  };
  put("exec", DbExecFn);
  put("run", DbRunFn);
  put("get", DbGetFn);
  put("all", DbAllFn);
  put("close", DbCloseFn);
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "driver"), DbJs(isolate, conn->driver)).Check();
  return obj;
}

static void DbOpen(const v8::FunctionCallbackInfo<v8::Value>& args) {
  v8::Isolate* isolate = args.GetIsolate();
  v8::HandleScope hs(isolate);
  if (args.Length() < 1 || !args[0]->IsObject()) {
    DbThrow(isolate, "db.open butuh objek { driver, ... }");
    return;
  }
  auto opt = args[0].As<v8::Object>();
  std::string driver = DbOpt(isolate, opt, "driver", "");
  for (char& c : driver) c = (char)std::tolower((unsigned char)c);
  int timeout = DbOptInt(isolate, opt, "timeout", 10000);
  if (timeout < 100) timeout = 100;
  if (driver == "sqlite") {
    std::string file = DbOpt(isolate, opt, "file", "data.db");
    namespace fs = std::filesystem;
    fs::path path(file);
    std::error_code ec;
    if (file != ":memory:" && path.has_parent_path()) fs::create_directories(path.parent_path(), ec);
    sqlite3* raw = nullptr;
    int flags = SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE | SQLITE_OPEN_FULLMUTEX;
    if (sqlite3_open_v2(file.c_str(), &raw, flags, nullptr) != SQLITE_OK) {
      std::string em = raw ? sqlite3_errmsg(raw) : "gagal membuka sqlite";
      if (raw) sqlite3_close(raw);
      DbThrow(isolate, em);
      return;
    }
    sqlite3_busy_timeout(raw, timeout);
    sqlite3_exec(raw, "PRAGMA foreign_keys = ON", nullptr, nullptr, nullptr);
    args.GetReturnValue().Set(DbWrap(isolate, new SqliteConn(raw)));
    return;
  }
  if (driver == "postgres" || driver == "postgresql" || driver == "mysql" || driver == "mariadb") {
    bool pg = driver == "postgres" || driver == "postgresql";
    std::string host = DbOpt(isolate, opt, "host", "127.0.0.1");
    int port = DbOptInt(isolate, opt, "port", pg ? 5432 : 3306);
    std::string user = DbOpt(isolate, opt, "user", pg ? "postgres" : "root");
    std::string password = DbOpt(isolate, opt, "password", "");
    if (password.empty()) password = DbOpt(isolate, opt, "pass", "");
    std::string database = DbOpt(isolate, opt, "database", "");
    if (pg) {
      auto* c = new PgConn();
      c->io.timeout_ms = timeout;
      if (!c->io.Connect(host, port) || !c->Auth(user, password, database.empty() ? user : database)) {
        std::string em = c->io.err.empty() ? "gagal masuk postgres" : c->io.err;
        delete c;
        DbThrow(isolate, em);
        return;
      }
      c->ready = true;
      args.GetReturnValue().Set(DbWrap(isolate, c));
      return;
    }
    auto* c = new MysqlConn();
    c->io.timeout_ms = timeout;
    if (database.empty()) database = user;
    if (!c->io.Connect(host, port) || !c->Auth(user, password, database)) {
      std::string em = c->io.err.empty() ? "gagal masuk mysql" : c->io.err;
      delete c;
      DbThrow(isolate, em);
      return;
    }
    c->ready = true;
    args.GetReturnValue().Set(DbWrap(isolate, c));
    return;
  }
  DbThrow(isolate, "driver harus sqlite, postgres, atau mysql");
}

inline v8::Local<v8::Object> MakeDbModule(v8::Isolate* isolate) {
  v8::EscapableHandleScope hs(isolate);
  v8::Local<v8::Context> ctx = isolate->GetCurrentContext();
  auto obj = v8::Object::New(isolate);
  obj->Set(ctx, v8::String::NewFromUtf8Literal(isolate, "open"),
           v8::Function::New(ctx, DbOpen).ToLocalChecked()).Check();
  return hs.Escape(obj);
}

}}  // namespace sekat8::bindings
