#include "ws/session.hpp"
#include <algorithm>
#include <cmath>

namespace ws {
using std::string;

Session::Session(const json& m, const json& w, unsigned seed) : models(json::array()) {
    if (m.is_array()) { if (m.empty() || m.size() != w.size()) throw std::runtime_error("models"); for (size_t i = 0; i < m.size(); ++i) models.push_back({{"mv", m[i]}, {"watch", w[i]}}); }
    else models.push_back({{"mv", m}, {"watch", w}});
    S = {{"version", 3}, {"seed", seed}, {"rng", seed * 2654435761u + 1}, {"cash", 1500}, {"minutes", 9 * 60}, {"rep", 10}, {"xp", 0}, {"equipment", json::array()},
         {"ledger", json::array()}, {"log", json::array()}, {"job", nullptr}, {"history", json::array()}, {"offers", json::array()}, {"rentDay", 0}, {"mode", "learn"}};
    use(models[0]["watch"]["id"]); setupWatch(json::array(), true);
}

/// Puts another model on the bench. The caller then fills in its condition with setupWatch() or a saved state.
void Session::use(const string& id) {
    for (auto& md : models) if (md["watch"]["id"] == id) {
        mv = md["mv"]; watch = md["watch"]; parts = json::object(); order.clear(); S["watch"] = id;
        for (auto* src : {&mv, &watch}) for (auto& p : (*src)["parts"]) parts[p["id"].get<string>()] = p;
        // Assembly order: the movement data lists parts in the manufacturer's order; dial, hands and case follow. Tests check it against every dependency.
        for (auto* src : {&mv, &watch}) for (auto& p : (*src)["parts"]) if (p["side"] == "bridge" || p["side"] == "dial") order.push_back(p["id"]);
        for (const char* c : {"movement_in_case", "crown_gasket", "stem_crown", "caseback_gasket", "caseback", "strap"}) order.push_back(c);
        return;
    }
    throw std::runtime_error("unknown watch");
}

double Session::rnd() { // small LCG so saves replay identically
    uint32_t x = S["rng"].get<uint32_t>(); x ^= x << 13; x ^= x >> 17; x ^= x << 5; S["rng"] = x;
    return x / 4294967296.0;
}
bool Session::has(const string& e) const { for (auto& x : S["equipment"]) if (x == e) return true; return false; }
void Session::log(const string& c, const json& p) {
    S["log"].push_back({{"t", S["minutes"]}, {"code", c}, {"p", p}});
    if (S["log"].size() > 400) S["log"].erase(S["log"].begin());
}
void Session::ledger(const string& cat, double a, const string& note) {
    S["cash"] = S["cash"].get<double>() + a;
    S["ledger"].push_back({{"t", S["minutes"]}, {"cat", cat}, {"amount", a}, {"note", note}, {"job", S["job"].is_null() ? json(nullptr) : S["job"]["id"]}});
}
void Session::spend(double m) {
    S["minutes"] = S["minutes"].get<double>() + m;
    const int day = int(S["minutes"].get<double>() / 1440);
    while (S["rentDay"].get<int>() < day) { S["rentDay"] = S["rentDay"].get<int>() + 1; ledger("rent", -22, "workshop"); }
}

void Session::load(json s) {
    if (s.value("version", 0) == 2) { // before the second watch
        s["version"] = 3; s["watch"] = "tissot_t119"; s["w"].update({{"stemFree", false}, {"aligned", true}, {"timeSet", true}, {"dateSet", true}, {"shown", 0}, {"worn", nullptr}});
        for (auto& o : s["offers"]) o["watch"] = "tissot_t119";
    }
    if (s.value("version", 0) != 3) throw std::runtime_error("unsupported save version");
    const json old = S; S = s; try { use(s.at("watch")); } catch (...) { S = old; use(old["watch"]); throw; }
}

json Session::view() const {
    json v = S; v["maxTurns"] = maxTurns(); v["truth"] = evaluate(); v["hint"] = hint(); v["order"] = order;
    if (!mv["calendar"].empty()) { v["shownHour"] = shownHour(); v["dateDanger"] = dateDanger(); }
    double net = 0; for (auto& l : S["ledger"]) net += l["amount"].get<double>(); v["net"] = net;
    return v;
}

json Session::hint() const {
    const auto& w = S["w"];
    if (S["job"].is_null()) return {{"step", "take_job"}};
    if (S["job"]["kind"] == "repair" && !S["job"].value("approved", false)) return {{"step", w["meas"].empty() ? "diagnose" : "quote"}};
    auto dirty = [&](const string& id) {
        auto& p = w["p"][id]; const auto& d = parts[id];
        if (p["fault"] != "") return true;
        if (d["side"] == "case") return false;
        if (p["dirt"].get<double>() > 0.3 && d["clean"] != "none") return true;
        for (auto& l : d["lube"]) if (w["l"][l["id"]]["oil"] == "old" || w["l"][l["id"]]["oil"] == "mixed") return true;
        return false;
    };
    bool work = false, off = true;
    for (auto& id : order) work |= dirty(id);
    work |= dirty("main_plate");
    for (auto& id : order) if (in(id) && id != "strap" && (id != "crown_gasket" || w["p"][id]["fault"] != "")) off = false;
    auto stemStep = [&]() -> json { if (mv["stem"] == "push") return {{"step", "press_lever"}, {"part", "setting_lever"}}; return {{"step", "release_stem"}, {"part", "setting_lever"}, {"screw", "setting_lever_screw_1"}}; };
    auto needUp = [&](const string& id) { const string s = parts[id]["side"]; return s != "case" && w["up"] != s; };
    if (work && !off) {
        for (auto it = order.rbegin(); it != order.rend(); ++it) {
            const string id = *it; if (!in(id) || (id == "crown_gasket" && w["p"][id]["fault"] == "")) continue;
            if (id == "stem_crown" && stemHeld()) return stemStep();
            if (!in("caseback") && w["wound"].get<double>() > 0.3 && in("click") && in("ratchet_wheel")) return {{"step", "let_down"}};
            if (needUp(id)) return {{"step", "flip"}, {"side", parts[id]["side"]}};
            for (auto& s : parts[id]["screws"]) for (int i = 1; i <= s["n"].get<int>(); ++i) {
                const string k = s["id"].get<string>() + "_" + std::to_string(i); auto& st = w["s"][k]; const bool stem = s.value("stem", false);
                if (!st["sheared"] && st["out"].get<double>() < freeAt(s)) {
                    if (stem && w["up"] != "bridge") return {{"step", "flip"}, {"side", "bridge"}};
                    return {{"step", "unscrew"}, {"part", id}, {"screw", k}, {"left", s["thread"] == "left"}, {"free", freeAt(s)}};
                }
            }
            return {{"step", "remove"}, {"part", id}, {"tool", parts[id]["tool"]}};
        }
    }
    for (auto& id : order) if (w["p"][id]["lost"]) return {{"step", "replace"}, {"part", id}};
    if (work) {
        for (auto& id : order) if (!in(id) && !w["p"][id]["seen"] && !w["p"][id]["known"]) return {{"step", "inspect"}, {"part", id}};
        for (auto& id : order) if (!in(id) && w["p"][id]["fault"] != "") return {{"step", w["p"][id]["known"] ? "replace" : "inspect_fine"}, {"part", id}};
        for (auto& id : order) if (!in(id) && parts[id]["clean"] == "exchange" && w["p"][id]["dirt"].get<double>() > 0.3) return {{"step", "exchange"}, {"part", id}};
        return {{"step", "clean"}};
    }
    if (w["magnet"].get<double>() > 0.05 && !in("caseback")) return {{"step", "demag"}};
    for (auto& id : order) {
        const auto& d = parts[id];
        if (id == "caseback_gasket" && !in(id)) { // movement is cased and open: time it now
            if (w["wound"].get<double>() < maxTurns() * 0.95) return {{"step", "wind"}};
            const json e = evaluate();
            if (e["running"]) {
                if (e["beatError"].get<double>() > 0.5) return {{"step", "beat"}};
                if (std::fabs(e["rate"].get<double>()) > 6) return {{"step", "rate"}};
            }
        }
        if (!in(id)) {
            if (d["side"] != "case" && in("movement_in_case")) return {{"step", "uncase"}};
            if (id == "stem_crown" && mv["stem"] == "screw" && stemHeld()) return stemStep();
            if (needUp(id)) return {{"step", "flip"}, {"side", d["side"]}};
            if (id == "rotor" && !w["aligned"].get<bool>()) return {{"step", "align"}, {"part", "first_reduction"}};
            return {{"step", "install"}, {"part", id}, {"tool", d["tool"]}};
        }
        for (auto& s : d["screws"]) for (int i = 1; i <= s["n"].get<int>(); ++i) {
            const string k = s["id"].get<string>() + "_" + std::to_string(i); auto& st = w["s"][k];
            if (s.value("stem", false) && !in("stem_crown")) continue; // stays loose until the stem is in
            if (st["torque"].get<double>() < 0.5 && !st["sheared"]) {
                if (needUp(id) && !s.value("stem", false)) return {{"step", "flip"}, {"side", d["side"]}};
                return {{"step", "tighten"}, {"part", id}, {"screw", k}, {"left", s["thread"] == "left"}};
            }
        }
        for (auto& l : d["lube"]) if (!l["ok"].empty() && w["l"][l["id"]]["dose"].get<double>() < 0.35) {
            if (needUp(id)) return {{"step", "flip"}, {"side", d["side"]}};
            return {{"step", "oil"}, {"part", id}, {"point", l["id"]}, {"oil", l["ok"][0]}};
        }
        if (id == "stem_crown" && mv["stem"] == "screw" && w["s"]["setting_lever_screw_1"]["torque"].get<double>() < 0.5) return {{"step", "tighten"}, {"part", "setting_lever"}, {"screw", "setting_lever_screw_1"}, {"left", false}};
    }
    if (w["wr"].is_null() || !w["wr"].value("pass", false)) return {{"step", "pressure"}};
    if (!mv["auto"].empty() && w["worn"].is_null()) return {{"step", "wear"}};
    if (!mv["calendar"].empty()) {
        if (!w["dateSet"]) return {{"step", dateDanger() ? "set_safe" : "set_date"}};
        if (!w["timeSet"]) return {{"step", w["wound"].get<double>() < maxTurns() * 0.1 ? "wind" : "set_time"}};
    }
    return {{"step", "deliver"}};
}

json Session::handle(const json& c) {
    const string op = c.value("op", "");
    try {
        if (op == "view") return view();
        if (op == "turn") return turn(c);
        if (op == "remove") return removePart(c);
        if (op == "install") return installPart(c);
        if (op == "clean") return clean(c);
        if (op == "inspect") {
            json r = inspect(c); const string id = c.at("part"); auto& w = S["w"];
            if (!r["ok"]) return r;
            auto ev = [&](const string& k, bool okv) { for (auto& e : w["evidence"]) if (e["k"] == k) return; w["evidence"].push_back({{"k", k}, {"ok", okv}}); };
            const string kind = w["origin"];
            if (id == "caseback") ev("ref_engraving", kind != "counterfeit");
            if (id == "barrel_bridge" && !in("caseback")) ev("calibre_mark", kind != "counterfeit");
            if (id == "dial" && c.value("with", "") == "microscope") ev("dial_print", kind != "counterfeit");
            if (id == "stem_crown") ev("crown_signed", kind == "authentic");
            return r;
        }
        if (op == "replace") return replace(c);
        if (op == "lube") return lube(c);
        if (op == "wind") return wind(c);
        if (op == "letdown") return letDown(c);
        if (op == "demag") return demag(c);
        if (op == "press_lever") return pressLever();
        if (op == "align") return alignRotor();
        if (op == "wear") return wear(c);
        if (op == "set") return setClock(c);
        if (op == "regulate") return regulate(c);
        if (op == "timegrapher") {
            json r = timegrapher(c);
            if (r["running"]) { bool seen = false; for (auto& e : S["w"]["evidence"]) if (e["k"] == "frequency") seen = true;
                if (!seen) S["w"]["evidence"].push_back({{"k", "frequency"}, {"ok", r["vph"] == mv["facts"]["frequency_vph"]["v"]}}); }
            return r;
        }
        if (op == "pressure") return pressure(c);
        if (op == "advance") return advance(c.value("hours", 24.0));
        if (op == "flip") {
            if (in("movement_in_case")) return fail("still_cased");
            S["w"]["up"] = S["w"]["up"] == "dial" ? "bridge" : "dial"; spend(0.3); return good("flipped");
        }
        if (op == "mode") { S["mode"] = c.at("mode"); return good("mode"); }
        if (op == "new_job") return newJob(c);
        if (op == "quote") return quote(c);
        if (op == "deliver") return deliver(c);
        if (op == "buy_equipment") return buyEquipment(c);
        if (op == "dealer") return dealer(c);
        if (op == "verdict") return verdict(c);
        if (op == "save") return save();
        if (op == "load") { load(c.at("state")); return good("loaded"); }
    } catch (const std::exception& e) { return fail("error", {{"what", e.what()}}); }
    return fail("unknown_op", {{"op", op}});
}
} // namespace ws
