// Sekat8 - Custom JavaScript Runtime (engine internals keep the sekat8:: namespace)
// Entry point: wires together V8, libuv event loop, and all bindings.
//
// Usage:
//   sekat8                  → REPL mode
//   sekat8 init             → project wizard (project.json + server.js + public/)
//   sekat8 <script.js>      → Execute file

#include <libplatform/libplatform.h>
#include <v8.h>
#include <uv.h>
#ifdef _WIN32
#include <windows.h>
#endif

#include <cstdio>
#include <cstdlib>
#include <filesystem>
#include <memory>
#include <string>
#include <vector>

#include "runtime.h"
#include "utils.h"
#include "bindings/console.h"
#include "bindings/process.h"
#include "bindings/timers.h"
#include "bindings/loop.h"
#include "bindings/module.h"
#include "bindings/http.h"
#include "bindings/repl.h"
#include "bindings/init.h"
#include "bindings/dev.h"
#include "bindings/list.h"
#include "bindings/package.h"
#include "bindings/window.h"
#include "bindings/test.h"
#include "bindings/manifest.h"
#include "bindings/logs.h"
#include "bindings/install.h"
#include "bindings/querystring.h"
namespace fs = std::filesystem;

// Global runtime instance (referenced by all bindings via extern)
sekat8::Runtime* sekat8::g_runtime = nullptr;

// ---------------------------------------------------------------------------
// Build the global object template
// ---------------------------------------------------------------------------
static v8::Local<v8::ObjectTemplate> BuildGlobal(v8::Isolate* isolate) {
  v8::EscapableHandleScope hs(isolate);
  auto global = v8::ObjectTemplate::New(isolate);

  sekat8::bindings::RegisterTimers(isolate, global);

  return hs.Escape(global);
}

// ---------------------------------------------------------------------------
// Set properties that need runtime info (argc/argv, script path).
// ---------------------------------------------------------------------------
static void PopulateGlobal(v8::Isolate* isolate,
                           v8::Local<v8::Context> ctx,
                           int argc, char** argv,
                           const std::string& script_dir) {
  v8::HandleScope hs(isolate);
  auto global = ctx->Global();

  // console
  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "console"),
    sekat8::bindings::MakeConsoleObject(isolate)).Check();

  // process
  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "process"),
    sekat8::bindings::MakeProcessObject(isolate, argc, argv)).Check();

  // require
  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "require"),
    sekat8::bindings::MakeRequire(isolate, script_dir)).Check();

  // fetch (WHATWG-ish, Promise based)
  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "fetch"),
    v8::Function::New(ctx, sekat8::bindings::Sekat8Fetch).ToLocalChecked()).Check();

  // test runner globals
  sekat8::bindings::RegisterTestGlobals(isolate, global);

  // assert (test runner)
  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "assert"),
    sekat8::bindings::MakeAssertObject(isolate)).Check();

  // Buffer (Node-style)
  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "Buffer"),
    sekat8::bindings::MakeBufferModule(isolate)).Check();

  global->Set(ctx,
    v8::String::NewFromUtf8Literal(isolate, "URLSearchParams"),
    sekat8::bindings::MakeURLSearchParams(isolate)).Check();

  // __filename / __dirname (script mode only)
  if (argc >= 2) {
    std::string abs_path = fs::absolute(fs::path(argv[1])).string();
    std::string dir      = fs::path(abs_path).parent_path().string();
    global->Set(ctx,
      v8::String::NewFromUtf8Literal(isolate, "__filename"),
      v8::String::NewFromUtf8(isolate, abs_path.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked()).Check();
    global->Set(ctx,
      v8::String::NewFromUtf8Literal(isolate, "__dirname"),
      v8::String::NewFromUtf8(isolate, dir.c_str(),
                              v8::NewStringType::kNormal).ToLocalChecked()).Check();
  }
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
int main(int argc, char* argv[]) {
  bool test_mode = false;
  bool window_mode = false;
  int  window_w = 1100, window_h = 760;
  bool cli_w = false, cli_h = false, cli_show = false, cli_max = false;
  bool cli_min_w = false, cli_min_h = false, cli_pos = false, cli_center = false;
  bool cli_frame = false, cli_resize = false, cli_single = false;
  std::string window_title = "sekat8";
  std::string window_url;
  int window_listen_port = 0;
  sekat8::bindings::Sekat8WindowOpts window_opts;

  bool packed = false;
#ifdef _WIN32
  {
    int installed = sekat8::bindings::Sekat8RunInstaller(argc, argv);
    if (installed >= 0) return installed;
  }
  packed = sekat8::bindings::Sekat8PreparePackedApp();
#endif

  bool restrict_perm = false;
  bool allow_fs = false;
  bool allow_net = false;
  {
    std::vector<char*> kept;
    kept.push_back(argv[0]);
    for (int i = 1; i < argc; ++i) {
      std::string a = argv[i];
      if (a == "--allow-fs") { restrict_perm = true; allow_fs = true; continue; }
      if (a == "--allow-net") { restrict_perm = true; allow_net = true; continue; }
      if (a == "--fuzz" || a.rfind("--fuzz=", 0) == 0) {
        unsigned long long seed = 1;
        int iters = 20000;
        if (a.size() > 7) {
          std::string spec = a.substr(7);
          auto colon = spec.find(':');
          std::string ss = colon == std::string::npos ? spec : spec.substr(0, colon);
          if (!ss.empty()) seed = std::strtoull(ss.c_str(), nullptr, 10);
          if (colon != std::string::npos) {
            int n = std::atoi(spec.c_str() + colon + 1);
            if (n > 0) iters = n;
          }
        }
        return sekat8::bindings::Sekat8RunParserFuzz(seed, iters);
      }
      kept.push_back(argv[i]);
    }
    for (size_t i = 0; i < kept.size(); ++i) argv[i] = kept[i];
    argc = (int)kept.size();
  }

  // A packaged app is either packed inside the exe, or the runtime exe
  // sitting next to project.json. Double-clicking it opens the desktop window.
  if (argc < 2) {
#ifdef _WIN32
    if (packed) {
      window_mode = true;
    } else {
    wchar_t mod[MAX_PATH];
    DWORD n = GetModuleFileNameW(nullptr, mod, MAX_PATH);
    if (n > 0 && n < MAX_PATH) {
      fs::path exe_dir = fs::path(mod).parent_path();
      std::error_code ec;
      if (fs::exists(exe_dir / "project.json", ec)) {
        SetCurrentDirectoryW(exe_dir.wstring().c_str());
        window_mode = true;
      }
    }
    }
#endif
  }

  // -- CLI subcommands (no V8 needed) --
  if (argc >= 2) {
    std::string arg1 = argv[1];
    if (arg1 == "init") return sekat8::bindings::RunInit();
    if (arg1 == "i" || arg1 == "install") return sekat8::bindings::RunInstall(argc, argv);
    if (arg1 == "u" || arg1 == "update") return sekat8::bindings::RunUpdate(argc, argv);
    if (arg1 == "p" || arg1 == "publish") return sekat8::bindings::RunPublish(argc, argv);
    if (arg1 == "d" || arg1 == "delete") return sekat8::bindings::RunRemove(argc, argv);
    if (arg1 == "r" || arg1 == "repo") return sekat8::bindings::RunRepoRemove(argc, argv);
    if (arg1 == "stop") return sekat8::bindings::RunStop(argc, argv);
    if (arg1 == "list") return sekat8::bindings::RunList(argc, argv);
    if (arg1 == "logs") return sekat8::bindings::RunLogs(argc, argv);
    if (arg1 == "package") return sekat8::bindings::RunPackage(argc, argv);
    if (arg1 == "test") test_mode = true;
    if (arg1 == "window") {
      window_mode = true;
      // Collect --width/--height/--title/--url and drop them from argv,
      // leaving the script path (if any) at argv[1].
      std::vector<char*> kept;
      kept.push_back(argv[0]);
      for (int i = 2; i < argc; ++i) {
        std::string a = argv[i];
        if (a.rfind("--width=", 0) == 0)  { window_w = std::atoi(a.c_str() + 8); cli_w = true; continue; }
        if (a.rfind("--height=", 0) == 0) { window_h = std::atoi(a.c_str() + 9); cli_h = true; continue; }
        if (a == "--maximized") { window_opts.show = 1; cli_show = true; continue; }
        if (a == "--minimized") { window_opts.show = 2; cli_show = true; continue; }
        if (a.rfind("--state=", 0) == 0) {
          window_opts.show = sekat8::bindings::Sekat8WindowShowFromName(a.substr(8));
          cli_show = true;
          continue;
        }
        if (a == "--no-maximize") { window_opts.maximizable = false; cli_max = true; continue; }
        if (a.rfind("--min-width=", 0) == 0)  { window_opts.min_w = std::atoi(a.c_str() + 12); cli_min_w = true; continue; }
        if (a.rfind("--min-height=", 0) == 0) { window_opts.min_h = std::atoi(a.c_str() + 13); cli_min_h = true; continue; }
        if (a.rfind("--x=", 0) == 0) { window_opts.has_pos = true; window_opts.x = std::atoi(a.c_str() + 4); cli_pos = true; continue; }
        if (a.rfind("--y=", 0) == 0) { window_opts.has_pos = true; window_opts.y = std::atoi(a.c_str() + 4); cli_pos = true; continue; }
        if (a == "--center") { window_opts.center = true; cli_center = true; cli_pos = true; continue; }
        if (a == "--frameless") { window_opts.frameless = true; cli_frame = true; continue; }
        if (a == "--no-resize") { window_opts.resizable = false; cli_resize = true; continue; }
        if (a == "--multi-instance") { window_opts.single_instance = false; cli_single = true; continue; }
        if (a.rfind("--icon=", 0) == 0) { window_opts.icon = a.substr(7); continue; }
        if (a.rfind("--title=", 0) == 0)  { window_title = a.substr(8); continue; }
        if (a.rfind("--url=", 0) == 0)    { window_url = a.substr(6); continue; }
        kept.push_back(argv[i]);
      }
      for (size_t i = 0; i < kept.size(); ++i) argv[i] = kept[i];
      argc = (int)kept.size();
    }
    if (arg1 == "run") {
      if (argc < 3) {
        std::puts("Usage: sekat8 run <script.js>");
        return 1;
      }
      // Shift so argv[1] is the script, then fall through to normal execution.
      for (int i = 2; i < argc; ++i) argv[i - 1] = argv[i];
      --argc;
    }
    if (arg1 == "dev") return sekat8::bindings::RunDev(argc, argv);
    if (arg1 == "start") {
      int rc = sekat8::bindings::RunStart(argc, argv);
      if (rc >= 0) return rc;          // handled (error/help)
      // rc == -1 → fall through, argv[1] now points to the project script
    }
    if (arg1 == "--version" || arg1 == "-v") {
      std::puts("sekat8/0.2.2");
      return 0;
    }
    if (arg1 == "--help" || arg1 == "-h") {
      std::puts(
        "sekat8 - JavaScript runtime built on V8 and libuv\n"
        "\n"
        "Usage:\n"
        "  sekat8                  interactive REPL\n"
        "  sekat8 init             project setup wizard\n"
        "  sekat8 i <name>@<version>  install a module from the repository in project.json\n"
        "  sekat8 u <name>@<version>  change the version of an installed module\n"
        "  sekat8 p <name>@<version>  publish modules/<name> to the repository\n"
        "  sekat8 d <name>         remove a module from dependencies\n"
        "  sekat8 r <name>         delete the module release, tag, and folder from the repository\n"
        "  sekat8 dev  [file] [--port=N]   development mode with auto-restart\n"
        "  sekat8 start [file] [--port=N]  run the project (project.json)\n"
        "  sekat8 stop [--port=N]  stop this project's server\n"
        "  sekat8 list             list running sekat8 servers\n"
        "  sekat8 logs [--lines=N] tail this project's sekat8.log\n"
        "  sekat8 test [path]      run tests (*.test.js)\n"
        "  sekat8 package          build the distribution folder (dist/)\n"
        "  sekat8 window [file]    desktop window for the project\n"
        "  sekat8 run <script.js>  run a script (explicit)\n"
        "  sekat8 <script.js>      run a script file\n"
        "  sekat8 --allow-fs       keep file access when a permission flag is set\n"
        "  sekat8 --allow-net      keep network access when a permission flag is set\n"
        "  sekat8 --version        print the version\n"
        "  sekat8 --help           print this help");
      return 0;
    }
  }

#ifdef _WIN32
  if (window_mode) {
    std::error_code ec;
    fs::path manifest = fs::current_path(ec) / "project.json";
    if (fs::exists(manifest, ec)) {
      std::string json = sekat8::bindings::ReadManifestFile(manifest);
      sekat8::bindings::Sekat8ApplyDesktopWindow(
          json, window_w, window_h, window_opts,
          cli_w, cli_h, cli_show, cli_max, cli_min_w, cli_min_h, cli_pos,
          cli_center, cli_frame, cli_resize, cli_single);
    }
    if (argc < 2) window_opts.devtools = false;
    if (window_opts.single_instance) {
      fs::path dir = fs::absolute(fs::current_path(ec), ec).lexically_normal();
      if (!sekat8::bindings::Sekat8TakeWindowInstance(dir.wstring())) {
        std::puts("sekat8 window: the window is already open");
        return 0;
      }
    }
  }
#endif

  // -- libuv event loop --
  uv_loop_t loop;
  uv_loop_init(&loop);

  // -- V8 initialisation --
  v8::V8::InitializeICUDefaultLocation(argv[0]);
  v8::V8::InitializeExternalStartupData(argv[0]);

  std::unique_ptr<v8::Platform> platform = v8::platform::NewDefaultPlatform();
  v8::V8::InitializePlatform(platform.get());
  v8::V8::Initialize();

  // -- Isolate --
  v8::Isolate::CreateParams params;
  params.array_buffer_allocator = v8::ArrayBuffer::Allocator::NewDefaultAllocator();
  v8::Isolate* isolate = v8::Isolate::New(params);

  // -- Runtime --
  sekat8::Runtime runtime_inst;
  runtime_inst.isolate = isolate;
  runtime_inst.argc    = argc;
  runtime_inst.argv    = argv;
  runtime_inst.loop    = &loop;
  runtime_inst.allow_fs  = restrict_perm ? allow_fs : true;
  runtime_inst.allow_net = restrict_perm ? allow_net : true;
  sekat8::g_runtime      = &runtime_inst;

  int exit_code = 0;

  {
    v8::Isolate::Scope iso_scope(isolate);
    v8::HandleScope    handle_scope(isolate);

    auto global_tpl = BuildGlobal(isolate);
    auto ctx        = v8::Context::New(isolate, nullptr, global_tpl);
    v8::Context::Scope ctx_scope(ctx);

    runtime_inst.context.Reset(isolate, ctx);

    // Determine mode and working directory
    bool repl_mode = (argc < 2) && !test_mode && !window_mode;

    // sekat8 window with no script: use project.json "main".
    if (window_mode && argc < 2) {
      std::error_code ec;
      fs::path manifest = fs::current_path(ec) / "project.json";
      if (fs::exists(manifest, ec)) {
        std::string json = sekat8::bindings::ReadManifestFile(manifest);
        std::string main_file;
        if (sekat8::bindings::JsonFindString(json, "main", main_file) &&
            !main_file.empty()) {
          static std::string win_script = main_file;
          static char win_buf[1024];
          std::snprintf(win_buf, sizeof(win_buf), "%s", win_script.c_str());
          argv[1] = win_buf;
          argc = 2;
        }
      }
    }
    std::string script_dir;
    if (!repl_mode) {
      std::error_code ec;
      auto abs   = fs::absolute(fs::path(argv[1]), ec);
      script_dir = ec ? std::string(".") : abs.parent_path().string();
    } else {
      std::error_code ec;
      script_dir = fs::current_path(ec).string();
    }

    if (!test_mode) {
      std::string script_for_env = (argc >= 2) ? argv[1] : "";
      std::string log_path;
      if (window_mode) {
        int want = 0;
        std::error_code wec;
        fs::path manifest = fs::current_path(wec) / "project.json";
        if (fs::exists(manifest, wec)) {
          sekat8::bindings::JsonFindNumber(
              sekat8::bindings::ReadManifestFile(manifest), "port", want);
        }
        int safe = sekat8::bindings::Sekat8SafeListenPort(want);
        if (want > 0 && safe != want) {
          std::printf("port %d is blocked by WebView2 (ERR_UNSAFE_PORT). The window uses %d.\n",
                      want, safe);
        }
        window_listen_port = safe;
        std::string ps = std::to_string(safe);
#ifdef _WIN32
        _putenv_s("SEKAT8_PORT", ps.c_str());
        // Window watches files itself. SEKAT8_DEV must not inject a second poller.
        _putenv_s("SEKAT8_WINDOW", "1");
        _putenv_s("SEKAT8_DEV", "");
        SetEnvironmentVariableA("SEKAT8_WINDOW", "1");
        SetEnvironmentVariableA("SEKAT8_DEV", nullptr);
#else
        setenv("SEKAT8_PORT", ps.c_str(), 1);
        unsetenv("SEKAT8_DEV");
#endif
      }
      sekat8::bindings::ApplyProjectEnv(script_for_env, log_path);
      runtime_inst.log_path = log_path;
    }

    PopulateGlobal(isolate, ctx, argc, argv, script_dir);
    runtime_inst.script_dir = script_dir;

    // Install the V8 microtask pump on the libuv loop
    sekat8::bindings::SetupMicrotaskPump(isolate, &loop);

    if (test_mode) {
      exit_code = sekat8::bindings::RunTest(isolate, argc, argv);
    } else if (repl_mode) {
      sekat8::bindings::RunRepl(isolate);
    } else {
      const char* path   = argv[1];
      std::string source = sekat8::ReadFile(path);

      // Entry script may be an ES module (.mjs or import/export at top level).
      std::string path_str(path);
      bool esm_entry =
          (path_str.size() >= 4 &&
           path_str.compare(path_str.size() - 4, 4, ".mjs") == 0) ||
          sekat8::bindings::EsmLooksLikeModule(source);
      bool esm_ok = true;
      if (esm_entry && !source.empty()) {
        esm_ok = sekat8::bindings::ExecuteModuleEntry(isolate, source, path_str);
      }
      if (source.empty()) {
        exit_code = 1;
      } else if (!esm_ok) {
        exit_code = 1;
      } else if (!esm_entry && !sekat8::ExecuteScript(isolate, source, path)) {
        exit_code = 1;
      } else if (window_mode) {
        // Resolve the URL to open: explicit --url, or the project port.
        std::string url = window_url;
        if (url.empty()) {
          int port = window_listen_port;
          std::error_code ec;
          fs::path manifest = fs::current_path(ec) / "project.json";
          if (fs::exists(manifest, ec)) {
            std::string json = sekat8::bindings::ReadManifestFile(manifest);
            if (port <= 0) sekat8::bindings::JsonFindNumber(json, "port", port);
            sekat8::bindings::Sekat8ApplyDesktopWindow(
                json, window_w, window_h, window_opts,
                cli_w, cli_h, cli_show, cli_max, cli_min_w, cli_min_h, cli_pos,
                cli_center, cli_frame, cli_resize, cli_single);
          }
          if (port <= 0) port = 4000;
          port = sekat8::bindings::Sekat8SafeListenPort(port);
          url = "http://127.0.0.1:" + std::to_string(port) + "/?sekat8=2";
        }
        std::printf("sekat8 window: opening %s\n", url.c_str());
        exit_code = sekat8::bindings::RunWindow(url, window_title, window_w,
                                             window_h, &loop, window_opts);
      } else {
        // Hand control to libuv: runs timers + pumps microtasks
        sekat8::bindings::RunEventLoop(isolate, &loop);
      }
    }

    {
      v8::Local<v8::Value> proc_v;
      if (ctx->Global()
              ->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "process"))
              .ToLocal(&proc_v) &&
          proc_v->IsObject()) {
        v8::Local<v8::Value> ec_v;
        if (proc_v.As<v8::Object>()
                ->Get(ctx, v8::String::NewFromUtf8Literal(isolate, "exitCode"))
                .ToLocal(&ec_v) &&
            ec_v->IsNumber()) {
          exit_code = ec_v->Int32Value(ctx).FromMaybe(exit_code);
        }
      }
    }

    runtime_inst.context.Reset();
    // Release every Global handle while the isolate is still alive.
    // Destroying a v8::Global after Isolate::Dispose() is undefined behaviour.
    runtime_inst.module_cache.clear();
  }

  // -- Teardown --
  sekat8::bindings::TeardownLoop(&loop);
  uv_loop_close(&loop);

  isolate->Dispose();
  v8::V8::Dispose();
  v8::V8::DisposePlatform();
  delete params.array_buffer_allocator;

  return exit_code;
}
