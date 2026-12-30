// C ABI for WebAssembly and for native engines. One session, JSON in and out.
#include "ws/session.hpp"
#include <memory>
#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#define WS_API EMSCRIPTEN_KEEPALIVE
#else
#define WS_API
#endif
static std::unique_ptr<ws::Session> session; static std::string out;
extern "C" {
WS_API int ws_init(const char* movement, const char* watch, unsigned seed) {
    try { session = std::make_unique<ws::Session>(ws::json::parse(movement), ws::json::parse(watch), seed); return 1; } catch (...) { return 0; }
}
WS_API const char* ws_command(const char* cmd) {
    if (!session) return "{\"ok\":false,\"code\":\"not_initialised\"}";
    try { out = session->handle(ws::json::parse(cmd)).dump(); } catch (const std::exception& e) { out = ws::fail("error", {{"what", e.what()}}).dump(); }
    return out.c_str();
}
}
